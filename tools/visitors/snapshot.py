"""Save only validated public aggregates. A failed download leaves the previous file intact."""
from datetime import date, datetime, timezone
from pathlib import Path
from urllib.request import Request, urlopen
import json
import re
import time

ROOT = Path(__file__).resolve().parents[2]
DEST = ROOT / '_data' / 'visitors.json'


def validate(data):
    def number(value):
        return type(value) is int and 0 <= value < 2**53

    if not isinstance(data, dict):
        raise ValueError('Missing aggregate')
    total, counts, day = (data.get(k) for k in ('total', 'counts', 'updated'))
    if not number(total) or not isinstance(counts, dict) or len(counts) > 300:
        raise ValueError('Invalid aggregate')
    if any(not re.fullmatch('[A-Z]{2}', key) or not number(n) or n < 1 for key,n in counts.items()):
        raise ValueError('Invalid regional count')
    if sum(counts.values()) > total:
        raise ValueError('Regional sum exceeds total')
    if total:
        if not isinstance(day,str) or not re.fullmatch(r'\d{4}-\d{2}-\d{2}',day) or date.fromisoformat(day) > datetime.now(timezone.utc).date():
            raise ValueError('Invalid date')
    elif day is not None:
        raise ValueError('Unexpected date on empty aggregate')
    return dict(total=total, updated=day, counts=dict(sorted(counts.items())))


def save(data, target=DEST):
    new = validate(data)
    labels = json.loads((ROOT/'assets/data/region-labels.json').read_bytes())
    places = {k:labels[k] for k in new['counts'] if k in labels}
    if target.exists():
        previous = json.loads(target.read_bytes())
        old = validate(previous)
        if new == old and places == previous.get('labels'):
            return False
        if (new['total'] < old['total'] or (new['updated'] or '') < (old['updated'] or '')
                or any(new['counts'].get(k,0)<n for k,n in old['counts'].items())):
            raise ValueError('Refusing stale or conflicting aggregate')
    new['captured'] = datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%MZ')
    new['labels'] = places
    temp = target.with_suffix('.tmp')
    temp.write_bytes((json.dumps(new,indent=2)+'\n').encode('utf8'))
    temp.replace(target)
    return True


def main():
    config = (ROOT/'_config.yml').read_text(encoding='utf8')
    endpoint = re.search(r'^visitor_endpoint: "(https://[^"]+)"',config,re.M)[1]
    for attempt in range(3):
        try:
            request = Request(endpoint, headers={'Accept':'application/json','User-Agent':'yuquanle-snapshot/1'})
            with urlopen(request,timeout=15) as r:
                if r.status != 200 or r.url != endpoint or r.headers.get_content_type() != 'application/json':
                    raise ValueError('Unexpected response')
                changed = save(json.loads(r.read(32768)))
            print('Updated snapshot' if changed else 'No changes')
            return
        except (ValueError,OSError):
            if attempt == 2:
                raise
            time.sleep(2 ** (attempt+1))


if __name__=='__main__':
    main()
