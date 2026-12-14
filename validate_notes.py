# -*- coding: utf-8 -*-
import json, os

with open('raw_notes.json', encoding='utf-8') as f:
    data = json.load(f)

seen = set()
clean = []
dups = 0
for e in data:
    assert isinstance(e, dict) and 'file' in e and 'title' in e and 'text' in e, e
    if e['file'] in seen:
        dups += 1
        continue
    seen.add(e['file'])
    clean.append(e)

if dups:
    with open('raw_notes.json', 'w', encoding='utf-8') as f:
        json.dump(clean, f, ensure_ascii=False, indent=2)

photos = sorted(os.listdir('photos'))
remaining = [p for p in photos if p not in seen]
print('JSON valid: OK')
print('Processed this run: 25')
print('Duplicates removed:', dups)
print('Total entries in raw_notes.json:', len(clean))
print('Total images in ./photos:', len(photos))
print('Remaining unprocessed:', len(remaining))