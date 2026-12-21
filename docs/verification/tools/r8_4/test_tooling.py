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

    def test_new_pdf_directory_override_and_hash_mismatch(self):
        import shutil
        with tempfile.TemporaryDirectory() as scratch:
            name = SOURCES['P100'][1] + '.pdf'
            path = Path(scratch, name)
            shutil.copyfile(Path(ledger_build.DEFAULT_DEC_PDF, name), path)
            with patch.dict(os.environ, {'DEC_PDF_DIR':scratch, 'SRC_DIR':str(Path(scratch,'unused'))}):
                with patch.dict(SOURCES, {'P100':SOURCES['P100']}, clear=True):
                    self.assertIn('第100号議案', ledger_build.norm(ledger_build.load_sources()['P100'][0]))
                    path.write_bytes(b'changed new PDF')
                    with self.assertRaisesRegex(ValueError, 'P100: source hash mismatch'):
                        ledger_build.load_sources()

    def test_rebuild_defines_four_modules_once_for_all_checks(self):
        script = Path(__file__).with_name('rebuild.sh').read_text()
        self.assertEqual(script.count('SPECS="spec_a spec_b spec_c spec_d"'), 1)
        self.assertEqual(script.count('$SPECS'), 3)

    def test_shared_overview_cross_bill_amount_is_rejected(self):
        self.bill['main'] = 'P104'
        self.bill['facts'] = {'own':('P104','p.1','第104号議案'),
                              'overview':('OJ2','第104号議案','1,050,000円')}
        texts = {'P104':['第104号議案'], 'OJ2':['第104号議案 1,050,000円 第105号議案 1,299,000円']}
        self.contents[0]['content'] = '1,050,000円。'
        self.assertEqual(numcheck.check(self.contents[:1], [self.bill], texts), [])
        self.contents[0]['content'] = '1,299,000円。'
        self.assertTrue(numcheck.check(self.contents[:1], [self.bill], texts))

    def test_bonus_fiscal_year_swap_and_wrong_decimal_are_rejected(self):
        self.bill['main'] = 'P104'
        self.bill['facts'] = {'own':('P104','p.1','第104号議案')}
        texts = {'P104':['第104号議案 令和8年度 令和9年度'],
                 'OJ2':['第104号議案 12月 1.675月 1.725月（1.775月） 第105号議案']}
        for valid in ('令和8年度は1.775月。', '令和9年度は1.725月。'):
            self.contents[0]['content'] = valid
            self.assertEqual(numcheck.check(self.contents[:1], [self.bill], texts), [])
        for invalid in ('令和8年度は1.725月。', '令和9年度は1.775月。', '令和8年度は1.757月。'):
            self.contents[0]['content'] = invalid
            self.assertTrue(numcheck.check(self.contents[:1], [self.bill], texts), invalid)

    def test_easy_two_sentence_bonus_fiscal_year_swap_is_rejected(self):
        self.bill['main'] = 'P104'
        self.bill['facts'] = {'own':('P104','p.1','第104号議案')}
        texts = {'P104':['第104号議案 令和8年度 令和9年度'],
                 'OJ2':['第104号議案 6月 1.675月 1.725月（1.675月） '
                        '12月 1.675月 1.725月（1.775月） 第105号議案']}
        for year, valid, invalid in ((9, '1.725', '1.775'), (8, '1.775', '1.725')):
            with self.subTest(year=year):
                lead = f'202{year - 2}年度（令和{year}年度）の 手当です。\n'
                months = '6月と 12月に それぞれ' if year == 9 else '12月に '
                self.contents[0]['content'] = lead + f'{months}{valid}月分です。'
                self.assertEqual(numcheck.check(self.contents[:1], [self.bill], texts), [])
                self.contents[0]['content'] = lead + f'{months}{invalid}月分です。'
                errors = numcheck.check(self.contents[:1], [self.bill], texts)
                self.assertTrue(any('wrong fiscal-year bonus cells' in e for e in errors), errors)
        # A heading or intervening sentence ends the preceding-sentence context.
        for boundary in ('## 次の節\n', '手当の 説明です。\n'):
            self.contents[0]['content'] = '令和9年度の 手当です。\n' + boundary + '1.775月分です。'
            self.assertEqual(numcheck.check(self.contents[:1], [self.bill], texts), [])

    def test_new_bill_cannot_cite_old_submission_snapshot(self):
        self.bill['main'] = 'P104'
        self.bill['facts']['fact'] = ('SUB', '提出案件', '予算50,442千円')
        texts = {'SUB':['予算50,442千円']}
        errors = ledger_build.build(self.contents, [self.bill], texts)[1]
        self.assertTrue(any('stale SUB/SES' in e for e in errors), errors)

    def test_new_html_cannot_license_unrelated_numbers(self):
        self.bill['main'] = 'P104'
        self.bill['facts'] = {'session':('SES2', '会期', '令和8年11月27日から12月11日')}
        texts = {'P104':['第104号議案'], 'OJ2':['第104号議案'],
                 'SES2':['令和8年11月27日から12月11日 その他の議案999999円']}
        self.contents[0]['content'] = '999999円。'
        self.assertTrue(numcheck.check(self.contents[:1], [self.bill], texts))

class RealSourceNumericTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        import spec_a
        import spec_b
        import spec_c
        import spec_d
        cls.bills=spec_a.BILLS+spec_b.BILLS+spec_c.BILLS+spec_d.BILLS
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

    def test_real_claim_mappings_cover_all_authored_sentences(self):
        _, errors = ledger_build.build(self.contents, self.bills, self.texts)
        self.assertEqual(errors, [])

    def test_all_53_easy_decision_rows_quote_heading_and_own_bill(self):
        rows, errors = ledger_build.build(self.contents, self.bills, self.texts)
        self.assertEqual(errors, [])
        decisions=[r for r in rows if r['difficulty']=='easy' and '第4回定例会で 決まりました。' in r['final_claim']]
        self.assertEqual(len(decisions),53)
        for row in decisions:
            self.assertIn('令和8年第4回区議会定例会議決結果',row['evidence_excerpt'])
            number=row['item_key'].rsplit('-',1)[1]
            self.assertIn(f'第{number}号議案',row['evidence_excerpt'])

    def test_budget_funding_excerpts_include_the_claimed_amounts(self):
        bill = next(b for b in self.bills if b['main'] == 'P100')
        for fact, amount in (('fact19', '1,998千円'),
                             ('fact20', '173,909千円'),
                             ('fact21', '775,196千円')):
            with self.subTest(fact=fact):
                self.assertLessEqual(numcheck.numbers(amount),
                                     numcheck.numbers(bill['facts'][fact][2]))

    def test_real_new_overview_boundaries_and_fiscal_columns(self):
        section = numcheck.overview_section(self.texts['OJ2'][-1], 104)
        self.assertIn('1,050,000', section)
        self.assertNotIn('1,299,000', section)
        self.assertEqual(numcheck.fiscal_decimal_errors('令和8年度は1.775月', section), set())
        self.assertEqual(numcheck.fiscal_decimal_errors('令和8年度は1.725月', section), {'1.725'})
        self.assertEqual(numcheck.fiscal_decimal_errors('令和9年度は1.775月', section), {'1.775'})
        continuation = numcheck.overview_section(self.texts['OJ2'][-1], 110)
        self.assertIn('公布の日', continuation)
        self.assertIn('令和 9 年 4 月 1 日', continuation)
        self.assertNotIn('第 111', continuation)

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

class NewExcerptCapTests(unittest.TestCase):
    def test_cap_is_enforced_only_for_new_bill_range(self):
        fixture = ToolingTests()
        fixture.setUp()
        bill, contents = fixture.bill, fixture.contents
        excerpt = '予算50,442千円' + '。' * 191
        self.assertEqual(len(excerpt), 201)
        for number in (99, 100, 116):
            with self.subTest(number=number):
                key = f'P{number}'
                bill['main'] = key
                bill['facts']['fact'] = (key, 'p.1', excerpt)
                errors = ledger_build.build(contents, [bill], {key: [excerpt]})[1]
                self.assertEqual(any('exceeds 200 characters' in e for e in errors), number >= 100)

    def test_new_excerpt_must_be_one_contiguous_source_span(self):
        fixture = ToolingTests()
        fixture.setUp()
        bill = fixture.bill
        bill['main'] = 'P100'
        bill['facts']['fact'] = ('P100', 'p.1', '予算…50,442千円')
        errors = ledger_build.build(fixture.contents, [bill], {'P100': ['予算の金額は50,442千円']})[1]
        self.assertTrue(any('excerpt not found' in e for e in errors), errors)

class GiinCoverageTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        import spec_giin
        cls.bills=spec_giin.BILLS
        cls.matrix=spec_giin.COVERAGE_MATRIX
        cls.texts=ledger_build.load_sources()
        root=Path(__file__).resolve().parents[4]
        with tempfile.TemporaryDirectory() as scratch:
            output=Path(scratch,'giin.json')
            subprocess.run(['pnpm','exec','node','--import','tsx',
                            str(Path(__file__).with_name('dump_giin.ts').resolve()),str(output)],
                           cwd=root/'packages/seed',check=True)
            cls.contents=json.loads(output.read_text())

    def test_all_18_variants_have_exact_frozen_sentence_mappings(self):
        self.assertEqual(len(self.contents),18)
        self.assertEqual(ledger_build.build(self.contents,self.bills,self.texts)[1],[])

    def test_all_giin_variants_have_no_double_blank_lines(self):
        for c in self.contents:
            with self.subTest(bill=c['bill_slug'], level=c['difficulty_level']):
                self.assertNotRegex(c['content'], r'\n[ \t]*\n[ \t]*\n')

    def test_hard_opinion_overviews_are_exact_source_blockquotes(self):
        for n in (18,19,20):
            c=next(c for c in self.contents if c['bill_slug'].endswith(f'-{n}') and c['difficulty_level']=='hard')
            section=c['content'].split('## 3. 概要資料が示す改正の位置づけ\n\n',1)[1].split('\n\n## ',1)[0]
            overview=self.matrix[str(n)]['overview']
            self.assertEqual(section, '「議案の概要と審議結果」は、次のように記載している。\n\n> '+overview)
            self.assertEqual(ledger_build.sentences('> '+overview),ledger_build.sentences(overview))

    def test_request_counts_and_every_level_cover_all_numbered_requests(self):
        for number,count in ((18,3),(19,8),(20,9)):
            matrix=self.matrix[str(number)]
            self.assertEqual(len(matrix['requests']),count)
            self.assertEqual(sorted(i for group in matrix['easy_groups'] for i in group),list(range(1,count+1)))
            bill=next(b for b in self.bills if b['slug'].endswith(f'-{number}'))
            for lv in ('easy','normal','hard'):
                mapped={fact for level,_,_,fact in bill['claims'] if level==lv}
                self.assertLessEqual({f'request{i}' for i in range(1,count+1)},mapped)
                for i,request in enumerate(matrix['requests'],1):
                    self.assertEqual(bill['facts'][f'request{i}'][2],request)
                    claim=next(claim for level,_,claim,fact in bill['claims'] if level==lv and fact==f'request{i}')
                    if lv=='easy': self.assertIn(f'原文の 第{i}項',claim)
                    else:
                        # Ignore the authored heading's ordinal; retain all original request words.
                        heading,body=claim.split('\n\n',1)
                        self.assertTrue(ledger_build.norm(request).endswith(ledger_build.norm(body)))
                        self.assertIn(ledger_build.norm(request)[:-len(ledger_build.norm(body))],ledger_build.norm(heading))

    def test_ordinance_purpose_and_measure_are_frozen_at_each_level(self):
        easy_clauses={
            15:['保護者が 払う お金の 負担を 減らす','子どもが 等しく 教育を 受ける','区立学校の 教育活動に 必要','【学用品】'],
            16:['保護者が 払う お金の 負担を 減らす','教育活動を より 充実','区立の 中学校','【修学旅行費】','この お金を 無料にする'],
            17:['個人情報の保護に関する法律等の一部を改正する法律','その 一部が 始まり','個人情報の 法律が 変わりました','区議会が 持つ 個人情報を 不正に 渡すことなど','【罰則】','厳しくします'],
        }
        for n,clauses in easy_clauses.items():
            for lv in ('easy','normal','hard'):
                c=next(c for c in self.contents if c['bill_slug'].endswith(f'-{n}') and c['difficulty_level']==lv)
                if lv=='easy':
                    for clause in clauses:self.assertIn(clause,c['content'])
                else:self.assertIn(self.matrix[str(n)]['overview'],c['content'])

    def test_dropping_any_opinion_request_fails_coverage(self):
        for c in self.contents:
            number=int(c['bill_slug'].rsplit('-',1)[1])
            if number<18:continue
            bill=next(b for b in self.bills if b['slug']==c['bill_slug'])
            fragment=next(claim for lv,field,claim,fact in bill['claims'] if lv==c['difficulty_level'] and fact=='request1')
            changed=[{**item,'content':item['content'].replace(fragment,'')} if item is c else item for item in self.contents]
            self.assertTrue(ledger_build.build(changed,self.bills,self.texts)[1])

    def test_vote_counts_do_not_license_new_budget_quantities(self):
        import spec_c
        bill=next(b for b in spec_c.BILLS if b['main']=='P101')
        c={'bill_slug':bill['slug'],'difficulty_level':'easy','title':'','summary':'','content':'987654321円を使います。'}
        self.assertTrue(numcheck.check([c],[bill],self.texts))

    def test_giin_numeric_and_date_checks_reject_unsupported_values(self):
        for bill in self.bills:
            c=next(c for c in self.contents if c['bill_slug']==bill['slug'] and c['difficulty_level']=='easy')
            self.assertEqual(numcheck.check([c],[bill],self.texts),[])
            self.assertEqual(datecheck.check([c],[bill],self.texts),[])
            changed={**c,'content':c['content']+'\n987654321円を使います。'}
            self.assertTrue(numcheck.check([changed],[bill],self.texts))
            changed={**c,'content':c['content']+'\n令和8年12月30日に決まりました。'}
            self.assertTrue(datecheck.check([changed],[bill],self.texts))

    def test_giin_sections_identify_full_text_overview_and_unknowns(self):
        for c in self.contents:
            n=int(c['bill_slug'].rsplit('-',1)[1]);lv=c['difficulty_level']
            unknown_heading={'easy':'## わからない こと','normal':'## 分からないこと','hard':'## 5. 資料から読み取れない事項'}[lv]
            unknown=c['content'].split(unknown_heading,1)[1].split('\n## ',1)[0]
            self.assertIn('投票',unknown)
            self.assertIn('決まった 日' if lv=='easy' else '議決日',unknown)
            if lv=='normal':
                self.assertNotIn('https://',unknown)
                self.assertIn('## 一次資料',c['content'])
            if lv=='hard':
                s2=c['content'].split('## 2. 改め文・条文の内容',1)[1].split('\n## ',1)[0]
                s3=c['content'].split('## 3. 概要資料が示す改正の位置づけ',1)[1].split('\n## ',1)[0]
                self.assertIn(self.matrix[str(n)]['overview'],s3)
                if n<=17:self.assertIn('条例全文は公表されていない',s2)
                else:
                    self.assertNotIn('### 第1項',s3)
                    for i in range(1,len(self.matrix[str(n)]['requests'])+1):self.assertIn(f'### 第{i}項 ',s2)

    def test_abstainer_absence_rows_cite_results_pdf_and_keep_needs_source(self):
        import spec_c,spec_d
        bills=[*spec_c.BILLS,*spec_d.BILLS]
        # Actual mayor contents are not needed to inspect the frozen absence source routing.
        claims=[claim for b in bills for claim in b['claims'] if claim[3]=='vote_absence']
        self.assertEqual(len(claims),42)
        fixture=ToolingTests()
        fixture.setUp()
        lv,field,claim,fact=fixture.bill['claims'][2]
        fixture.bill['claims'][2]=(lv,field,claim,'vote_absence')
        rows,errors=ledger_build.build(fixture.contents,[fixture.bill],fixture.texts)
        self.assertEqual(errors,[])
        row=next(row for row in rows if row['claim_id']=='FIX-E-01')
        self.assertEqual(row['source_url'],'https://www.city.shinjuku.lg.jp/content/000473494.pdf')
        self.assertEqual(row['verdict'],'needs_source')

if __name__=='__main__': unittest.main()
