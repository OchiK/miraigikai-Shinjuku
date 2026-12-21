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
from decimal import Decimal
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
    return {str(Decimal(n).normalize()) for n in re.findall(r'\d+(?:\.\d+)?', text)} | set(re.findall(r'令和\d+年', text))

def overview_section(text, number):
    """Select one bill, including continuation pages, never a neighbouring bill."""
    # In ordinance tables the adjacent title column is interleaved between
    # 「第104」 and the next-line 「号議案」 by both Poppler extraction modes.
    text = unicodedata.normalize('NFKC', text)
    header = r'第\s*(\d+)\s*(?:号議案|[^\n]*\n\s*号議案)'
    headers = list(re.finditer(header, text))
    start = next((m for m in headers if int(m[1]) == number), None)
    if start is None:
        raise ValueError(f'overview lacks 第{number}号議案')
    def boundary(match):
        line_start = text.rfind('\n', 0, match.start()) + 1
        # The table's multi-line header starts in the title/overview columns
        # one line above the number column. Include that line, and exclude the
        # corresponding first line of the following bill's row.
        if '号議案' not in match[0].split('\n')[0]:
            previous = text.rfind('\n', 0, max(0, line_start - 1)) + 1
            return previous
        return match.start()
    end = next((boundary(m) for m in headers if m.start() > start.start()), len(text))
    return text[boundary(start):end]

def scoped_texts(b, texts):
    """New bills license quantities only from their full text and overview section.

    HTML facts license their exact pinned excerpts, not the rest of the page.
    """
    number = int(b['main'][1:])
    overview = 'OB2' if number <= 103 else 'OJ2'
    selected = list(texts[b['main']])
    # Layout preserves row order across columns; plain extraction may place a
    # whole overview paragraph before its number column.
    selected.append(overview_section(texts[overview][-1], number))
    for name, (key, _, excerpt) in b['facts'].items():
        if key in ('SUB2', 'SES2') and name not in ('session', 'session_dates', 'vote', 'refSUB2', 'refSES2'):
            continue
        if key in ('SUB2', 'SES2', 'DEC', 'IDX'):
            fragments = [norm(x) for x in excerpt.split('…') if norm(x)]
            if fragments and all(any(f in norm(t) for t in texts[key]) for f in fragments):
                selected.append(excerpt)
    return selected

def fiscal_decimal_errors(sentence, section, previous_sentence=""):
    """Check bonus table columns separately: current, FY9 onward, (FY8).

    Totals shared by both years remain valid; the differing December cells must
    never be licensed by the other fiscal year's column.
    """
    phase = re.search(r'令和([89])年度', normalize(sentence))
    if phase is None:
        phase = re.search(r'令和([89])年度', normalize(previous_sentence))
    if phase is None:
        return set()
    rows = re.findall(r'(?:6|12)月\d+\.\d+月(\d+\.\d+)月\((\d+\.\d+)月\)', normalize(section))
    allowed = {str(Decimal(row[0 if phase[1] == '9' else 1]).normalize()) for row in rows}
    all_cells = {str(Decimal(n).normalize()) for row in rows for n in row}
    observed = {str(Decimal(n).normalize()) for n in re.findall(r'\d+\.\d+', normalize(sentence))}
    return (observed & all_cells) - allowed

def check(contents, bills, texts):
    errors=[]
    for b in bills:
        new_bill = re.fullmatch(r'P1(?:0[0-9]|1[0-6])', b['main']) is not None
        # Sources mapped to this bill only; other bills cannot license a number.
        keys={v[0] for v in b['facts'].values()}
        # Shared HTML pages contain unrelated bill numbers, sizes and navigation.
        # Only the pinned session-date excerpts may license SES/SUB numbers.
        # The manager overview also contains other bills' addresses and terms.
        if re.fullmatch(r'P(?:8[6-9]|9[0-9])', b['main']):
            keys={b['main']}
        allowed_texts=[t for k in keys - {'SES', 'SUB', 'SES2', 'SUB2'} for t in texts[k]]
        for name in ('session', 'session_dates', 'vote'):
            fact=b['facts'].get(name)
            if fact is None or fact[0] not in ('SES', 'SUB', 'SES2', 'SUB2'):
                continue
            key,_,excerpt=fact
            fragments=[norm(x) for x in excerpt.split('…') if norm(x)]
            if not fragments or not all(any(fr in norm(t) for t in texts[key]) for fr in fragments):
                errors.append(f"{b['slug']}: session excerpt not found in {key}: {excerpt}")
                continue
            allowed_texts.append(excerpt)
        if new_bill:
            if keys & {'SUB', 'SES'}:
                errors.append(f"{b['slug']}: stale SUB/SES snapshot")
            allowed_texts = scoped_texts(b, texts)
        allowed=numbers(' '.join(allowed_texts))
        for c in contents:
            if c['bill_slug']!=b['slug']: continue
            exempt={s for lv,field,claim,f in b['claims'] if lv==c['difficulty_level'] and f is None for s in sentences(claim)}
            vote_sentences={s for lv,field,claim,f in b['claims'] if lv==c['difficulty_level'] and f == 'vote_table' for s in sentences(claim)}
            # Only generated vote sentences may use counts derived from the pinned row.
            vote_excerpt=b['facts'].get('vote_table', ('', '', ''))[2]
            marks=re.search(r'[○×]{9}', vote_excerpt)
            derived={str(len(marks[0])), str(marks[0].count('○')), str(marks[0].count('×'))} if marks else set()
            for field in ('title','summary','content'):
                # Headings delimit fiscal context. In easy Japanese the year
                # and its bonus amount may be split across consecutive sentences.
                for content_section in re.split(r'(?m)^## .*$', c[field]):
                    previous_sentence = ''
                    for s in sentences(content_section):
                        preceding = previous_sentence
                        previous_sentence = s
                        if s in exempt: continue
                        # Era years are present in the sources; Gregorian paired years normalize above.
                        missing=numbers(s)-(allowed | derived if s in vote_sentences else allowed)
                        if missing: errors.append(f"{b['slug']}:{c['difficulty_level']}: unlicensed numbers {missing}: {s}")
                        if new_bill and int(b['main'][1:]) >= 104:
                            section = overview_section(texts['OJ2'][-1], int(b['main'][1:]))
                            wrong = fiscal_decimal_errors(s, section, preceding)
                            if wrong:
                                errors.append(f"{b['slug']}: wrong fiscal-year bonus cells {wrong}: {s}")
    return errors

if __name__=='__main__':
    contents=json.loads(Path(sys.argv[1]).read_text())
    bills=[b for m in sys.argv[2:] for b in importlib.import_module(m).BILLS]
    errors=check(contents,bills,load_sources())
    if errors: sys.exit('\n'.join(errors))
    print('numcheck: passed')
