"""Offline excerpt/hash/coverage checks, based on pre-vote R8-3 (ec7e5e1).
Every non-heading, non-separator sentence is mapped, including unknowns.
The frozen specs must be re-reviewed, never regenerated from changed bodies.
These checks do not establish factual correctness; independent review does that.
"""
import csv
import hashlib
import importlib
import io
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import unicodedata
from sources import SOURCES

NO_SOURCE_NOTE = '（本件は解説本文が「一次資料に記載がない」と明示している箇所であり、事実主張ではない）'
DEFAULT_SRC = '/Users/ken/antigravity/miraikaigi-shinjuku-backups/20261202-r8-4-sources/pdf'
DEFAULT_DEC_SRC = '/Users/ken/antigravity/miraikaigi-shinjuku-backups/20261212-r8-4-decisions/html'
HEADER = ['item_key', 'difficulty', 'content_field', 'claim_id', 'final_claim', 'source_url', 'source_sha256', 'page_or_section', 'evidence_excerpt', 'verdict', 'reviewed_content_sha256']

def norm(text):
    return re.sub(r'\s+', '', unicodedata.normalize('NFKC', text))

def sentences(text):
    return [s.strip() for line in text.splitlines() if line.strip() and not line.startswith('## ')
            for s in re.split('[。！？]', re.sub(r'^(?:[-*>]|#{1,6}) +', '', line)) if s.strip()]

def load_sources():
    """Hash original bytes; independently extract pinned PDFs, never trust saved txt."""
    src = Path(os.environ.get('SRC_DIR', DEFAULT_SRC))
    dec_src = Path(os.environ.get('DEC_SRC_DIR', DEFAULT_DEC_SRC))
    texts = {}
    for key, (_, name, expected) in SOURCES.items():
        ext = '.html' if key in ('SUB', 'SES', 'DEC', 'IDX') else '.pdf'
        path = (dec_src if key in ('DEC', 'IDX') else src) / (name + ext)
        actual = hashlib.sha256(path.read_bytes()).hexdigest()
        if actual != expected:
            raise ValueError(f'{key}: source hash mismatch: {actual}')
        if ext == '.pdf':
            texts[key] = [subprocess.check_output(['pdftotext', *opts, str(path), '-']).decode()
                          for opts in ([], ['-layout'])]
        else:
            # HTML hash fixes the snapshot. Strip markup rather than trusting saved extracts.
            from html import unescape
            html = path.read_text()
            texts[key] = [unescape(re.sub('<[^>]+>', ' ', html))]
    return texts

def build(contents, bills, texts):
    errors, rows = [], []
    actual = {(c['bill_slug'], c['difficulty_level']): c for c in contents}
    expected = {(b['slug'], lv) for b in bills for lv in ('easy', 'normal', 'hard')}
    if set(actual) != expected or len(actual) != len(contents):
        errors.append('content/spec variant set mismatch or duplicate variant')
    for b in bills:
        for lv in ('easy', 'normal', 'hard'):
            c = actual.get((b['slug'], lv))
            if c is None:
                continue
            counters, claims = {}, {}
            digest = hashlib.sha256(f"{c['title']}\n{c['summary']}\n{c['content']}".encode()).hexdigest()
            for level, field, claim, fact in b['claims']:
                if level != lv:
                    continue
                code = {'easy':'E','normal':'N','hard':'H'}[lv] + {'title':'T','summary':'S','content':''}[field]
                counters[code] = counters.get(code, 0) + 1
                cid = f"{b['prefix']}-{code}-{counters[code]:02d}"
                # Preserve the authored text; only whitespace/line breaks may differ.
                if re.sub(r'\s+', '', claim) not in re.sub(r'\s+', '', c[field]):
                    errors.append(f'{cid}: final_claim is not a verbatim substring of {field}')
                if fact is None:
                    key, section, excerpt, verdict = b['main'], '出典に記載がない事項', NO_SOURCE_NOTE, 'needs_source'
                elif fact == 'decisions_absence':
                    key, section, excerpt, verdict = 'DEC', '出典に記載がない事項', NO_SOURCE_NOTE, 'needs_source'
                elif fact not in b['facts']:
                    errors.append(f'{cid}: unknown fact {fact}')
                    continue
                else:
                    key, section, excerpt = b['facts'][fact]
                    verdict = 'supported'
                    fragments = [norm(x) for x in excerpt.split('…') if norm(x)]
                    if not fragments or not all(any(fr in norm(t) for t in texts[key]) for fr in fragments):
                        errors.append(f'{cid}: excerpt not found in {key}: {excerpt}')
                url, _, sha = SOURCES[key]
                row = dict(zip(HEADER, [b['slug'], lv, field, cid, claim, url, sha, section, excerpt, verdict, digest]))
                rows.append(row)
                claims[cid] = (row, key)
            for field in ('title', 'summary', 'content'):
                mapping = b['sentences'][lv].get(field, {})
                observed = set(sentences(c[field]))
                if observed != set(mapping):
                    errors.append(f"{b['slug']}:{lv}:{field}: unmapped or stale sentences: {observed ^ set(mapping)}")
                for sentence, ids in mapping.items():
                    if not ids:
                        errors.append(f'{sentence}: empty coverage')
                    for cid in ids:
                        if cid == 'GLOSS':
                            # GLOSS is reserved for non-factual connective text only.
                            if sentence not in b.get('glosses', []):
                                errors.append(f'{sentence}: factual GLOSS')
                            continue
                        if cid not in claims or claims[cid][0]['content_field'] != field or sentence not in sentences(claims[cid][0]['final_claim']):
                            errors.append(f'{sentence}: invalid claim mapping {cid}')
                if not any(r['content_field'] == field for r, _ in claims.values()):
                    errors.append(f"{b['slug']}:{lv}: missing field {field}")
            urls = {r['source_url'] for r, _ in claims.values()}
            for url in re.findall(r'https?://[^\s|)]+', c['content']):
                if url not in urls:
                    errors.append(f"{b['slug']}:{lv}: unledgered URL {url}")
    if len({r['claim_id'] for r in rows}) != len(rows):
        errors.append('duplicate claim ids')
    return rows, errors

if __name__ == '__main__':
    contents = json.loads(Path(sys.argv[1]).read_text())
    bills = [b for mod in sys.argv[3:] for b in importlib.import_module(mod).BILLS]
    rows, errors = build(contents, bills, load_sources())
    if errors:
        sys.exit('\n'.join(errors))
    buf = io.StringIO()
    writer = csv.DictWriter(buf, HEADER, lineterminator='\r\n')
    writer.writeheader()
    writer.writerows(rows)
    Path(sys.argv[2]).write_bytes(b'\xef\xbb\xbf' + buf.getvalue().replace('\r\n', '\n').replace('\n', '\r\n').encode())
    print(f'{len(rows)} rows; {len(contents)} variants; excerpt/hash/coverage checks passed (not independent factual verification)')
