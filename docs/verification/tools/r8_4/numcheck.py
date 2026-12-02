"""Check numeric tokens against each bill's mapped sources (pre-vote R8-3 pattern).
Allowed normalizations: NFKC, whitespace/comma removal, 千円/万円/億円 to yen,
Western year paired with an era -> era, and weekday suffix removal.
Authoring-date absence disclosures (needs_source) are checked by the fixed coverage
map and status tests, not treated as primary-source facts. URLs/hashes/heading
numbers are metadata, never budget quantities. No fuzzy rounding is allowed.
"""
import importlib
import json
from pathlib import Path
import re
import sys
import unicodedata
from ledger_build import load_sources, norm, sentences

def normalize(text):
    text = unicodedata.normalize('NFKC', text)
    text = re.sub(r'SHA-256: `[a-f0-9]{64}`', '', text)
    text = re.sub(r'https?://[^\s|)]+|`[a-f0-9]{64}`', '', text)
    text = re.sub(r'20\d{2}年度?\((令和\d+年度?)\)', r'\1', text)
    text = re.sub(r'\([日月火水木金土](?:曜日)?\)', '', text)
    text = re.sub(r'\s+', '', text).replace(',', '')
    def money(m):
        t=m[0][:-1]; value=0
        for num,unit in re.findall(r'(\d+)(億|万|千|$)', t):
            value+=int(num)*{'億':100000000,'万':10000,'千':1000,'':1}[unit]
        return str(value)+'円'
    return re.sub(r'(?:\d+億)?(?:\d+万)?(?:\d+千)?\d*円', money, text)

def numbers(text):
    text=normalize(text)
    # A session month (12月) must not license a different term year (令和12年).
    return set(re.findall(r'\d+', text)) | set(re.findall(r'令和\d+年', text))

def check(contents, bills, texts):
    errors=[]
    for b in bills:
        # Sources mapped to this bill only; other bills cannot license a number.
        keys={v[0] for v in b['facts'].values()}
        # Shared HTML pages contain unrelated bill numbers, sizes and navigation.
        # Only the pinned session-date excerpts may license SES/SUB numbers.
        # The manager overview also contains other bills' addresses and terms.
        if re.fullmatch(r'P(?:8[6-9]|9[0-9])', b['main']):
            keys={b['main']}
        allowed_texts=[t for k in keys - {'SES', 'SUB'} for t in texts[k]]
        for name in ('session', 'session_dates', 'vote'):
            fact=b['facts'].get(name)
            if fact is None or fact[0] not in ('SES', 'SUB'):
                continue
            key,_,excerpt=fact
            fragments=[norm(x) for x in excerpt.split('…') if norm(x)]
            if not fragments or not all(any(fr in norm(t) for t in texts[key]) for fr in fragments):
                errors.append(f"{b['slug']}: session excerpt not found in {key}: {excerpt}")
                continue
            allowed_texts.append(excerpt)
        allowed=numbers(' '.join(allowed_texts))
        for c in contents:
            if c['bill_slug']!=b['slug']: continue
            exempt={s for lv,field,claim,f in b['claims'] if lv==c['difficulty_level'] and f is None for s in sentences(claim)}
            for field in ('title','summary','content'):
                for s in sentences(c[field]):
                    if s in exempt: continue
                    # Era years are present in the sources; Gregorian paired years normalize above.
                    missing=numbers(s)-allowed
                    if missing: errors.append(f"{b['slug']}:{c['difficulty_level']}: unlicensed numbers {missing}: {s}")
    return errors

if __name__=='__main__':
    contents=json.loads(Path(sys.argv[1]).read_text())
    bills=[b for m in sys.argv[2:] for b in importlib.import_module(m).BILLS]
    errors=check(contents,bills,load_sources())
    if errors: sys.exit('\n'.join(errors))
    print('numcheck: passed')
