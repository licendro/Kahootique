#!/usr/bin/env python3
"""Construit les quiz du programme (un par fiche de cours) pour le mode carrière.
   python3 scripts/programme/build.py  →  seeds/prog-<fiche>.json
   Les questions sont écrites dans acf.py, apja.py, intervention.py, institution.py, sic.py."""
import json, os, random, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import acf, apja, intervention, institution, sic  # noqa: E402

# titres des fiches, lus dans public/cours/contenu.js
js = "global.window={};require(%r);console.log(JSON.stringify(window.FICHES_CONTENU.map(f=>[f.code,f.titre,f.matiere])))" % os.path.join(ROOT, 'public/cours/contenu.js')
FICHES = json.loads(subprocess.check_output(['node', '-e', js]))

BANK = {}
for mod in (acf, apja, intervention, institution, sic):
    for code, qs in mod.FICHES.items():
        assert code not in BANK, code
        BANK[code] = qs

errors, total = [], 0
codes = [c for c, *_ in FICHES]
for c in codes:
    if c not in BANK: errors.append('fiche sans questions : ' + c)
for c in BANK:
    if c not in codes: errors.append('questions pour une fiche inconnue : ' + c)

os.makedirs(os.path.join(ROOT, 'seeds'), exist_ok=True)
for code, titre, matiere in FICHES:
    qs = BANK.get(code, [])
    rnd = random.Random(code)
    out = []
    for k, x in enumerate(qs):
        text = x['text']
        if len(text) > 160: errors.append(f'{code} q{k} : question trop longue ({len(text)})')
        expl = (x['e'] + ' ' if x['e'] else '') + f'📘 Fiche {code} · {titre}'
        if x['type'] == 'vf':
            item = {'type': 'vf', 'text': text, 'time': 20, 'answers': [{'text': 'Vrai', 'correct': x['truth']}, {'text': 'Faux', 'correct': not x['truth']}]}
        else:
            ans = [{'text': x['good'], 'correct': True}] + [{'text': b} for b in x['bad']]
            for a in ans:
                if len(a['text']) > 75: errors.append(f'{code} q{k} : réponse trop longue ({len(a["text"])}) : {a["text"]}')
            if len({a['text'] for a in ans}) != len(ans): errors.append(f'{code} q{k} : réponses en double')
            rnd.shuffle(ans)
            item = {'type': 'qcm', 'text': text, 'time': 30 if len(text) > 70 else 20, 'answers': ans}
        item['explanation'] = expl[:400]
        out.append(item)
    total += len(out)
    quiz = {'id': 'prog-' + code.lower(), 'title': f'Programme · {code} – {titre}'[:80], 'author': 'Le Sanglier du P3',
            'description': f'Mode carrière · questions de la fiche {code} ({matiere})', 'questions': out}
    with open(os.path.join(ROOT, 'seeds', quiz['id'] + '.json'), 'w', encoding='utf-8') as f:
        json.dump(quiz, f, ensure_ascii=False, indent=1)

if errors:
    print('\n'.join(errors)); sys.exit(1)
print(f'{len(FICHES)} fiches, {total} questions')
