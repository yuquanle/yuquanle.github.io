"""Offline checks. --archive compares the original migration only."""
import argparse
import html
import json
import re
import zipfile
from datetime import date
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

from preview import ROOT, build

def data(name):
    return json.loads((ROOT / '_data' / (name+'.json')).read_bytes())


class Inventory(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids, self.anchors, self.papers = [], [], []

    def handle_starttag(self, tag, attrs):
        item = dict(attrs)
        if 'id' in item:
            self.ids.append(item['id'])
        if 'data-paper' in item:
            self.papers.append(json.loads(item['data-paper']))
        for key in ('href','src'):
            if key not in item:
                continue
            v = item[key]
            if v.startswith('#'):
                self.anchors.append(v[1:])
            elif not urlsplit(v).scheme:
                local = ROOT / v.lstrip('/') if v.startswith('/') else ROOT / v
                assert local.is_file(), v
            elif tag not in ('a','link'):
                raise ValueError('Remote dependency: '+v)


def migration(archive, papers):
    with zipfile.ZipFile(archive) as z:
        source = next(p for p in z.namelist() if p.endswith('/_pages/includes/pub.md'))
        lines = [line for line in z.read(source).decode('utf-8').splitlines() if line.startswith('- ')]
    assert len(lines)==len(papers)
    for row,p in zip(lines,papers):
        venue, year, title, tail = re.match(
            r'- \x60\x60(.+) (\d{4})\x60\x60 \[(.*?)\]\(.*?\), (.*)',row).groups()
        assert p['title']==html.unescape(title).replace('--','–'), p['id']
        assert year==str(p['year']) and venue==p['venue'], p['id']
        authors = re.sub('</?sup>|\\*\\*','',tail.split('[!')[0]).strip().rstrip('.')
        assert ', '.join(p['authors']) == re.sub(',? and ', ', ', authors), p['id']
    print('Matched all original titles, venues, years, authors and marks:',len(lines))


if __name__=='__main__':
    # Keep generated local reports out of both the repository and Pages.
    assert '/checks/' in (ROOT/'.gitignore').read_text(encoding='utf8').splitlines()
    assert '  - checks' in (ROOT/'_config.yml').read_text(encoding='utf8').splitlines()
    parser=argparse.ArgumentParser()
    parser.add_argument('--archive',type=Path)
    args=parser.parse_args()
    papers=data('publications')
    emails=data('profile')['emails']
    assert emails and len(emails)==len(set(emails))
    assert all(re.fullmatch(r'[^@\s]+@[^@\s]+\.[^@\s]+', address) for address in emails)
    inv=Inventory()
    inv.feed(build().decode('utf8'))
    assert inv.papers==papers
    assert len(inv.ids)==len(set(inv.ids))
    assert not set(inv.anchors)-set(inv.ids)
    assert len({p['id'] for p in papers})==len(papers)
    assert len({p['title'].lower() for p in papers})==len(papers)
    for p in papers:
        assert re.fullmatch('[a-z0-9-]+',p['id']) and p['authors'] and p['venue']
        assert isinstance(p['year'],int)
        if 'date' in p:
            assert str(p['year'])==p['date'][:4]
            date.fromisoformat(p['date']+('-01' if len(p['date'])==7 else ''))
        if p.get('image'):
            assert (ROOT / p['image']).is_file(),p['id']
            assert p.get('image_alt') and p.get('image_source') and p.get('image_credit'),p['id']
        for key,value in p.items():
            if key.endswith('_url') or key=='image_source':
                assert urlsplit(value).scheme in ('https','http') and urlsplit(value).hostname and not re.search('/xxx(/|$)',value,re.I),value
        if 'citation' in p:
            assert bool(p['citation'].get('journal')) != bool(p['citation'].get('booktitle'))
        if 'doi' in p:
            assert re.match(r'10\.\d{4,9}/\S+$',p['doi']),p['id']
        for flag in ['corresponding_author','co_first_author']:
            assert isinstance(p.get(flag,False),bool)
    for news in data('news'):
        assert news['venue'] and news['text']
        date.fromisoformat(news['date']+'-01')
    print('Papers:',len(papers),'News:',len(data('news')))
    print({g['id']:len(g['rows']) for g in data('academic')})
    print({key:sum(bool(p.get(key)) for p in papers)
           for key in ('citation','abstract','doi','image','code_url','project_url')})
    print('All anchors, asset paths, metadata and template output passed.')
    if args.archive:
        migration(args.archive,papers)
