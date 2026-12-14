# -*- coding: utf-8 -*-
import json, os, sys

REQUIRED = ['file', 'topic', 'title', 'simple_explanation',
            'clean_notes', 'fixed_typos', 'lecturer_traps']

raw = json.load(open('raw_notes.json', encoding='utf-8'))

enriched = {}
for i in range(1, 7):
    path = f'chunks/enriched_{i}.json'
    part = json.load(open(path, encoding='utf-8'))
    for e in part:
        missing = [k for k in REQUIRED if k not in e]
        assert not missing, f'{path}: {e.get("file")} missing {missing}'
        assert e['file'] not in enriched, f'duplicate {e["file"]}'
        enriched[e['file']] = e

tickets = []
for r in raw:
    e = enriched.get(r['file'])
    assert e is not None, f'no enrichment for {r["file"]}'
    t = {k: e[k] for k in REQUIRED}
    t['text'] = r['text']
    assert isinstance(t['lecturer_traps'], list) and 1 <= len(t['lecturer_traps']) <= 2
    assert t['fixed_typos'] is None or isinstance(t['fixed_typos'], str)
    tickets.append(t)

assert len(tickets) == len(raw) == 106

with open('tickets.json', 'w', encoding='utf-8') as f:
    json.dump(tickets, f, ensure_ascii=False, indent=2)

os.makedirs('dist', exist_ok=True)
with open('dist/data.js', 'w', encoding='utf-8') as f:
    f.write('window.TICKETS_DATA = ')
    json.dump(tickets, f, ensure_ascii=False, indent=1)
    f.write(';\n')

web = 'dist/photos_web'
web_files = set(os.listdir(web))
missing = [t['file'] for t in tickets if t['file'] not in web_files]
extra = web_files - {t['file'] for t in tickets}
total = sum(os.path.getsize(os.path.join(web, n)) for n in web_files)

print('tickets.json cards:', len(tickets))
print('data.js size: %.1f KB' % (os.path.getsize('dist/data.js') / 1024))
print('images referenced:', len(tickets), '| in photos_web:', len(web_files))
print('missing images:', missing if missing else 'none')
print('unused images:', sorted(extra) if extra else 'none')
print('photos_web total: %.1f MB (%.0f KB avg)' % (total / 1048576, total / len(web_files) / 1024))
topics = {}
for t in tickets:
    topics[t['topic']] = topics.get(t['topic'], 0) + 1
print('topics:', json.dumps(topics, ensure_ascii=False))