"""Regression checks for fail-closed coverage and exact numeric/date normalization.
Run: python3 -m unittest discover -s docs/verification/tools/r8_4 -p 'test_*.py'
"""
import copy
import json
import os
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch
import datecheck
import ledger_build
import numcheck
from sources import SOURCES

class ToolingTests(unittest.TestCase):
    def setUp(self):
        self.bill = {
            'slug':'fixture', 'prefix':'FIX', 'main':'P',
            'facts':{'fact':('P','p.1','予算50,442千円')},
            'claims':[], 'sentences':{},
        }
        self.contents=[]
        for lv,code in [('easy','E'),('normal','N'),('hard','H')]:
            c=dict(bill_slug='fixture',difficulty_level=lv,title='予算',summary='予算',content='予算50,442千円。')
            self.contents.append(c)
            self.bill['sentences'][lv]={}
            for field,suffix in [('title','T'),('summary','S'),('content','')]:
                claim=c[field]; cid=f'FIX-{code}{suffix}-01'
                self.bill['claims'].append((lv,field,claim,'fact'))
                self.bill['sentences'][lv][field]={s:[cid] for s in ledger_build.sentences(claim)}
        # The fixture key is an actual source key; no external service is mocked.
        self.bill['main']='P81'
        self.bill['facts']['fact']=('P81','p.1','予算50,442千円')
        self.texts={'P81':['予算50,442千円。令和9年6月22日。'], 'SES':['令和8年11月27日から12月11日']}

    def test_valid_coverage(self):
        rows,errors=ledger_build.build(self.contents,[self.bill],self.texts)
        self.assertEqual(errors,[])
        self.assertEqual(len(rows),9)

    def test_added_plain_factual_sentence_is_rejected(self):
        self.contents[0]['content']+='新しい条件がある。'
        self.assertTrue(ledger_build.build(self.contents,[self.bill],self.texts)[1])

    def test_removed_sentence_is_rejected(self):
        self.contents[0]['content']=''
        self.assertTrue(ledger_build.build(self.contents,[self.bill],self.texts)[1])

    def test_duplicate_claim_text_is_rejected(self):
        lv,field,claim,fact=self.bill['claims'][2]
        self.bill['claims'][2]=(lv,field,claim+'\n'+claim,fact)
        errors=ledger_build.build(self.contents,[self.bill],self.texts)[1]
        self.assertTrue(any('final_claim is not a verbatim substring' in e for e in errors),errors)

    def test_claim_whitespace_is_normalized(self):
        lv,field,claim,fact=self.bill['claims'][2]
        self.bill['claims'][2]=(lv,field,'\n  '+claim+'\n',fact)
        self.assertEqual(ledger_build.build(self.contents,[self.bill],self.texts)[1],[])

    def test_claim_characters_are_not_normalized(self):
        lv,field,claim,fact=self.bill['claims'][2]
        self.bill['claims'][2]=(lv,field,claim.replace('50','５０'),fact)
        errors=ledger_build.build(self.contents,[self.bill],self.texts)[1]
        self.assertTrue(any('final_claim is not a verbatim substring' in e for e in errors),errors)

    def test_unknown_fact_is_rejected(self):
        self.bill['claims'][0]=('easy','title','予算','unknown')
        self.assertTrue(ledger_build.build(self.contents,[self.bill],self.texts)[1])

    def test_missing_excerpt_is_rejected(self):
        self.bill['facts']['fact']=('P81','p.1','存在しない引用')
        self.assertTrue(ledger_build.build(self.contents,[self.bill],self.texts)[1])

    def test_decisions_absence_uses_pinned_decisions_source(self):
        claim='議決日と会派ごとの賛否は議決結果ページに記載がない。'
        self.contents[0]['content']+='\n'+claim
        self.bill['claims'].append(('easy','content',claim,'decisions_absence'))
        self.bill['sentences']['easy']['content'][claim[:-1]]=['FIX-E-02']
        rows,errors=ledger_build.build(self.contents,[self.bill],self.texts)
        self.assertEqual(errors,[])
        row=next(row for row in rows if row['claim_id']=='FIX-E-02')
        url,_,sha=SOURCES['DEC']
        self.assertEqual(
            [row[key] for key in ('source_url','source_sha256','page_or_section','evidence_excerpt','verdict')],
            [url,sha,'出典に記載がない事項',ledger_build.NO_SOURCE_NOTE,'needs_source'])

    def test_decisions_archive_override_checks_original_bytes(self):
        with tempfile.TemporaryDirectory() as scratch:
            root=Path(scratch)
            (root/'decisions.html').write_bytes(b'changed decisions snapshot')
            with patch.dict(os.environ, {'DEC_SRC_DIR':scratch, 'SRC_DIR':str(root/'unused')}):
                with patch.dict(SOURCES, {'DEC':SOURCES['DEC']}, clear=True):
                    with self.assertRaisesRegex(ValueError,'DEC: source hash mismatch'):
                        ledger_build.load_sources()

    def test_council_index_archive_override_checks_original_bytes(self):
        with tempfile.TemporaryDirectory() as scratch:
            root=Path(scratch)
            (root/'council_index.html').write_bytes(b'changed council index snapshot')
            with patch.dict(os.environ, {'DEC_SRC_DIR':scratch, 'SRC_DIR':str(root/'unused')}):
                with patch.dict(SOURCES, {'IDX':SOURCES['IDX']}, clear=True):
                    with self.assertRaisesRegex(ValueError,'IDX: source hash mismatch'):
                        ledger_build.load_sources()

    def test_cross_variant_claim_mapping_is_rejected(self):
        self.bill['sentences']['easy']['content']['予算50,442千円']=['FIX-N-01']
        self.assertTrue(ledger_build.build(self.contents,[self.bill],self.texts)[1])

    def test_exact_money_equivalence(self):
        self.assertEqual(numcheck.normalize('50,442千円'),numcheck.normalize('5,044万2千円'))
        self.assertEqual(numcheck.normalize('50,000千円'),numcheck.normalize('5,000万円'))
        self.assertNotEqual(numcheck.normalize('50,442千円'),numcheck.normalize('5,044万円'))

    def test_number_absent_from_mapped_sources_is_rejected(self):
        self.contents[0]['content']='999999千円。'
        self.assertTrue(numcheck.check(self.contents,[self.bill],self.texts))

    def test_manager_overview_cannot_license_another_bills_numbers(self):
        self.bill['main']='P87'
        self.bill['facts']={'own':('P87','p.2','令和12年3月31日'),
                            'overview':('OJ','p.1','令和14年3月31日 住所999番地')}
        texts={'P87':['令和12年3月31日 住所87番地'],
               'OJ':['令和14年3月31日 住所999番地']}
        for wrong in ['令和14年3月31日。', '住所999番地。']:
            self.contents[0]['content']=wrong
            self.assertTrue(numcheck.check(self.contents[:1],[self.bill],texts),wrong)
        self.contents[0]['content']='令和12年3月31日。住所87番地。'
        self.assertEqual(numcheck.check(self.contents[:1],[self.bill],texts),[])

    def test_date_pairing_and_wrong_date(self):
        self.contents[0]['content']='2027年（令和9年）6月22日（火）。'
        self.assertEqual(datecheck.check(self.contents,[self.bill],self.texts),[])
        self.contents[0]['content']='2027年（令和9年）6月23日（水）。'
        self.assertTrue(datecheck.check(self.contents,[self.bill],self.texts))

    def test_wrong_weekday_and_era_pair_are_rejected(self):
        self.contents[0]['content']='2027年（令和9年）6月22日（水）。'
        self.assertTrue(datecheck.check(self.contents,[self.bill],self.texts))
        self.contents[0]['content']='2028年（令和9年）6月22日（火）。'
        self.assertTrue(datecheck.check(self.contents,[self.bill],self.texts))

    def test_unpaired_gregorian_year_is_checked(self):
        self.contents[0]['content']='2028年6月22日。'
        self.assertTrue(datecheck.check(self.contents,[self.bill],self.texts))

    def test_factual_gloss_is_rejected(self):
        self.bill['sentences']['easy']['content']['予算50,442千円']=['GLOSS']
        self.assertTrue(ledger_build.build(self.contents,[self.bill],self.texts)[1])

    def test_hash_drift_is_rejected_before_extraction(self):
        previous=os.environ.get('SRC_DIR')
        try:
            with tempfile.TemporaryDirectory() as scratch:
                os.environ['SRC_DIR']=scratch
                first=next(iter(SOURCES.values()))[1]
                Path(scratch,first+'.pdf').write_bytes(b'changed primary source')
                with self.assertRaisesRegex(ValueError,'source hash mismatch'):
                    ledger_build.load_sources()
        finally:
            if previous is None: os.environ.pop('SRC_DIR',None)
            else: os.environ['SRC_DIR']=previous

class RealSourceNumericTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        import spec_a
        import spec_b
        cls.bills=spec_a.BILLS+spec_b.BILLS
        # Real pinned HTML/PDF bytes, hash validation and pdftotext extraction.
        cls.texts=ledger_build.load_sources()
        root=Path(__file__).resolve().parents[4]
        with tempfile.TemporaryDirectory() as scratch:
            output=Path(scratch,'contents.json')
            subprocess.run(['pnpm','exec','node','--import','tsx',
                            str(Path(__file__).with_name('dump.ts').resolve()),str(output)],
                           cwd=root/'packages/seed',check=True)
            cls.contents=json.loads(output.read_text())

    def test_real_unmodified_contents_pass(self):
        self.assertEqual(numcheck.check(self.contents,self.bills,self.texts),[])

    def test_real_decisions_citation_requires_that_bills_result_and_update(self):
        bill=copy.deepcopy(self.bills[0])
        contents=[c for c in self.contents if c['bill_slug']==bill['slug']]
        rows,errors=ledger_build.build(contents,[bill],self.texts)
        self.assertEqual(errors,[])
        self.assertEqual({row['difficulty'] for row in rows
                          if row['source_url']==SOURCES['DEC'][0]
                          and row['verdict']=='supported' and '原案可決' in row['final_claim']},
                         {'easy','normal','hard'})
        for before,after in [('原案可決','否決'),('2026年12月11日','2026年12月10日')]:
            changed=copy.deepcopy(bill)
            key='decision_dated'
            source,section,excerpt=changed['facts'][key]
            changed['facts'][key]=(source,section,excerpt.replace(before,after))
            _,errors=ledger_build.build(contents,[changed],self.texts)
            self.assertTrue(any('excerpt not found in DEC' in error for error in errors),errors)

    def test_real_source_mutations_are_rejected(self):
        cases=[(90,'hard','令和12','令和14'),
               (90,'normal','若松町12番6号','早稲田町85番地'),
               (97,'easy','2032年（令和14年）','2030年（令和12年）'),
               (84,'easy','53円','54円')]
        for number,level,before,after in cases:
            with self.subTest(bill=number,level=level,mutation=after):
                bill=next(b for b in self.bills if b['main']==f'P{number}')
                content=copy.deepcopy(next(c for c in self.contents
                    if c['bill_slug']==bill['slug'] and c['difficulty_level']==level))
                self.assertIn(before,content['content'])
                content['content']=content['content'].replace(before,after)
                errors=numcheck.check([content],[bill],self.texts)
                self.assertTrue(errors, f'{number} {level}: {before} -> {after} passed')
                self.assertTrue(any('unlicensed numbers' in e for e in errors),errors)

if __name__=='__main__': unittest.main()
