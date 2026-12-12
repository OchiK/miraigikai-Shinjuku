"""Exact date-token check against mapped sources. No current-clock dependency.
Normalization: paired Western/era year -> era, NFKC, whitespace, weekday suffixes.
The pinned SES range gives 令和8年11月27日から12月11日: carry the explicit
range year to its year-omitted endpoint. Month/day-only dates match month/day; complete era dates must
match a complete source date. needs_source authoring disclosures remain explicit.
"""
import datetime
import importlib
import json
from pathlib import Path
import re
import sys
from ledger_build import load_sources, sentences
from numcheck import normalize, scoped_texts
DATE=re.compile(r'(?:令和\d+年)?\d+月\d+日')

def check(contents,bills,texts):
    errors=[]
    for b in bills:
        keys={v[0] for v in b['facts'].values()}
        new_bill = re.fullmatch(r'P1(?:0[0-9]|1[0-6])', b['main']) is not None
        source=' '.join(normalize(t) for t in scoped_texts(b, texts)) if new_bill else ' '.join(normalize(t) for k in keys for t in texts[k])
        # Expand only the explicit year-omitted range in the pinned session source.
        ses=normalize(texts['SES2' if new_bill else 'SES'][0])
        for year, month, day in re.findall(r'令和(\d+)年\d+月\d+日から(\d+)月(\d+)日', ses):
            source+=f' 令和{year}年{month}月{day}日'
        for c in contents:
            if c['bill_slug']!=b['slug']: continue
            body='\n'.join(c[f] for f in ('title','summary','content'))
            # Verify Gregorian/era equivalence before normalization discards the Gregorian year.
            for western,era in re.findall(r'(20\d{2})年度?（令和(\d+)年度?）',body):
                if int(western)!=2018+int(era): errors.append(f"{b['slug']}: mismatched Gregorian/era year")
            for western,era,month,day,weekday in re.findall(r'(20\d{2})年(?:（令和(\d+)年）)?(\d+)月(\d+)日（([日月火水木金土])）',body):
                try:
                    actual='月火水木金土日'[datetime.date(int(western),int(month),int(day)).weekday()]
                    if actual!=weekday: errors.append(f"{b['slug']}: wrong weekday {western}-{month}-{day} {weekday}")
                except ValueError: errors.append(f"{b['slug']}: invalid date")
            for era,month,day,weekday in re.findall(r'令和(\d+)年(\d+)月(\d+)日（([日月火水木金土])）',body):
                actual='月火水木金土日'[datetime.date(2018+int(era),int(month),int(day)).weekday()]
                if actual!=weekday: errors.append(f"{b['slug']}: wrong era-date weekday")
            for year,month,day,weekday in re.findall(r'(20\d{2})年[^\n]*?から (\d+)月(\d+)日（([日月火水木金土])）',body):
                actual='月火水木金土日'[datetime.date(int(year),int(month),int(day)).weekday()]
                if actual!=weekday: errors.append(f"{b['slug']}: wrong range-end weekday")
            exempt={s for lv,field,claim,f in b['claims'] if lv==c['difficulty_level'] and f is None for s in sentences(claim)}
            for field in ('title','summary','content'):
                for s in sentences(c[field]):
                    if s in exempt: continue
                    dated = re.sub(r'(20\d{2})年(?=\d+月)', lambda m: f'令和{int(m[1])-2018}年', normalize(s))
                    for d in DATE.findall(dated):
                        if d not in source: errors.append(f"{b['slug']}:{c['difficulty_level']}: date absent from sources: {d}")
    return errors

if __name__=='__main__':
    contents=json.loads(Path(sys.argv[1]).read_text())
    bills=[b for m in sys.argv[2:] for b in importlib.import_module(m).BILLS]
    errors=check(contents,bills,load_sources())
    if errors: sys.exit('\n'.join(errors))
    print('datecheck: passed')
