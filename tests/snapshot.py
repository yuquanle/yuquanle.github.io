"""Deterministic offline checks for the scheduled snapshot task."""
from pathlib import Path
from tempfile import TemporaryDirectory
import json
import sys

root = Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'tools/visitors'))
from snapshot import save, validate, DEST

validate(json.loads(DEST.read_bytes()))
with TemporaryDirectory() as folder:
    p = Path(folder)/'saved.json'
    data = dict(total=10, counts={'CN':5,'US':2}, updated='2025-02-28')
    assert save(dict(data,extra='ignored'), p)
    saved = p.read_bytes()
    result = json.loads(saved)
    assert set(result)=={'counts','total','updated','captured','labels'}
    assert set(result['labels'])==set(data['counts'])
    assert not save(data,p)
    for bad in [dict(total=-1),dict(total=9),dict(counts={'US':12}),dict(counts={'US':3}),
                dict(updated='2025-02-30'),dict(updated='2024-01-01'),dict(total=True),
                dict(counts={'us':1}),dict(counts=None),dict(total=5.5)]:
        try:
            save(dict(data,**bad), p)
        except ValueError:
            pass
        else:
            raise AssertionError(bad)
        assert saved == p.read_bytes()
    assert save(dict(data,total=11), p)
print('Snapshot generation, retention, monotonicity and field validation passed')
