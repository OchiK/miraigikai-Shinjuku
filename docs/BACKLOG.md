# Backlog

現在対応中、または対応予定のバックログ一覧です。
完了済みのタスク（受入基準・進捗履歴）は [BACKLOG_ARCHIVE.md](./BACKLOG_ARCHIVE.md) に退避・記録されています。

---

## 完了済みタスク（アーカイブ参照）

完了したタスクの詳細は [BACKLOG_ARCHIVE.md](./BACKLOG_ARCHIVE.md) を参照してください。

| 分類 | 完了済みタスク ID |
| :--- | :--- |
| **初期基盤・会期** | P0-1, P0-2, P0-3, P0-4, P1-1, P1-2 |
| **本番稼働検証** | S5-2（本番DB確認）, S5-5（本番キャッシュ即時無効化） |
| **難易度・多言語** | P2-1, P2-2, P2-4（ヘッダー操作ボタンのコントラスト）, P2-5（Button ホバー）, P2-6（Button フォーカスリング）, P2-7（Organic 取り残し）, P3-2, P3-3, P3-5（英語のみ翻訳・5言語案内ページ） |
| **AIチャット** | P4-1（出典表示・事前フィルタ・多言語追従）, P4-2（コスト上限・Gemini 3.8 Flash 直結） |
| **自動化・制約・会期投入** | P5-0（会期スコープユニーク制約）, P5-1（更新検知・ドラフト生成）, P5-2（R8-3解説・台帳・本番公開）, P5-5（R8-1全48件解説・台帳・会派別賛否バー・本番公開）, P5-7（R8-3区長提出22件の会派賛否・66変種改稿・本番反映、#160）, 本番インポーター1000行上限ページング対応（#161） |
| **議員機能** | P7-1（世田谷モデル議員ページ）, P7-3（公式Xアカウント表示・全38名調査）, 2026-11-09議員名簿・会派再編反映（#156）, 2026-11-26議員・委員会名簿反映（#165） |
| **UI/UX・改善** | P8-1, P8-2, P8-3, P8-4, P8-5, P8-6, P8-7, P8-8, P8-9, P8-10, P8-11, P8-12, P8-13, P8-14, P8-15, P8-16, P8-17, P8-18, P8-19, P8-20, P8-21, P8-22, P8-23, P8-24 |

---

## S5 本番稼働検証（ROADMAP「Step 5」の残作業）

ROADMAP の Step 5 で未完了の項目。Phase の Exit 条件とは別に、本番環境そのものを確かめる作業。
経緯は `docs/verification/20260918_1830_step5_production_verification.md`、`docs/verification/20260923_本番公開確認記録.md`、`docs/verification/20260924_本番公開確認記録.md`。

### S5-1 Admin の本番配備経路と認可
いまの本番 Admin は、ローカルで `pnpm dev:admin:prod-db` を立てて本番DBにつなぐ形でしか使っていない（2026-09-24 の確認記録）。

Acceptance:
- Admin を本番にデプロイするか、ローカル起動のみで運用するかを決めて記録する
- デプロイする場合は URL・配備 SHA・Vercel 環境変数を記録し、未ログインと `admin` ロールなしのユーザーが弾かれることを確かめる
- 本番の Admin アカウントの作り方（Supabase Authentication でユーザーを作り、`raw_app_meta_data` に `{"roles": ["admin"]}` を付ける）を手順書に書く

### S5-3 復旧手順のリハーサル
本番専用インポーターは対象テーブルのバックアップを取るが、そこから戻す手順は試していない。

Acceptance:
- ローカルまたは検証用の Supabase で、バックアップからの復元を最後まで通す
- 手順と所要時間を文書にする

### S5-4 公開画面の総点検（全議案・モバイル・AIチャット）
Acceptance:
- 公開中の全議案（区長提出23件と議員提出議案4件）で、3難易度の本文・一次資料リンク・出典導線を確認する
- スマホ幅での表示を確認し、スクリーンショットを証跡として保存する
- 公開済みの議案で AI チャットが答え、未公開の議案では 403 になることを本番で確認する
- 次の2点はコード上は対応済みなので、本番で確かめてから ROADMAP のチェックを付ける
  - 注目議案は `publish_status = "published"` だけを出す（`findFeaturedBillsWithContents`）。準備中案件の404リンクが出ないこと
  - チャットAPIは `siteConfig.features.aiChat` のサーバー側ゲート、未公開議案の拒否、上限確認失敗時の fail-closed を持つ（`handle-chat-request.ts`）
  - 本番環境での AI チャット稼働を確認（2026-10-03）: Google Gemini 3.8 Flash 直結による高速ストリーミング応答、出典チップ表示、日英追従、事前フィルタ、クォーテーション自動サニタイズ（PR #110, #111, #112）が正常稼働することを確認済み

---

## P2 インクルーシブデザイン・アクセシビリティ

### P2-3 インクルーシブデザイン・アクセシビリティ検証（AccessLint / WCAG 2.2 AA）
AccessLint（@accesslint/cli, @accesslint/mcp, skills）を用いたアクセシビリティおよびインクルーシブデザインの自動スキャン・手動検証・是正。

Acceptance:
- accessibility-scan / accessibility-audit による主要画面（トップ、議案一覧、議案詳細、難易度切替）の WCAG 2.2 AA 検査
- accessibility-inspect によるキーボード操作、フォーカス順序、スクリーンリーダー対応、ズーム・リフロー、タップターゲットサイズの検証
- accessibility-fix による検出された違反箇所の修正・是正
- accessibility-diff による回帰検知（PR差分のアクセシビリティ評価）

Progress (2026-09-25):
`@accesslint/cli scan` の自動検査で出た3件（トップの多言語案内 nav のラベル重複、`/guide/*` の article 内 aside、`/faq` の main ランドマーク欠落）を直した。
トップ（日・英）、`/guide/*`（5言語）、`/faq`、`/terms`、`/privacy`、`/councilors`、`/sessions/r8-2/bills`、議案詳細で違反0件。
ヘッダーのふりがな・言語切替の `aria-pressed` と44pxのタップ領域はコードで確認した。
キーボード操作・フォーカス順序・スクリーンリーダー・リフローの手動検証（accessibility-inspect）と accessibility-diff の回帰検知は未実施で、残作業。

---

## P3 多言語対応・ルビ確認

### P3-1 i18n UI
Acceptance:
language switch works without losing current bill.

Progress (2026-09-25):
ROADMAP の「UI translation」の残りは P8-12 の残作業（定例会の議案一覧・議員一覧・FAQ/規約などの下層ページ、議案詳細の見出し、英語文言のネイティブ確認、`<html lang>`）で扱う。2026-09-26 に FAQ/規約とネイティブ確認以外を済ませた。`<html lang>` は `ja` のままにすると決めた（P8-12 参照）。

### P3-4 翻訳・ルビ手動確認・編集機能（Translation & Ruby Review Tooling）

2026-11-25時点で、R8-3区長提出案件22件の英訳は本番DBに反映済み（2026-11-24、PR #163）、運営者が Admin で対照確認して22件すべて承認し、公開済み。公開ページでは22件の題名・要約・本文が3難易度とも Git の訳文と一致した（[運用手順の本番反映の記録](20261124_1135_英訳の本番同期と確認手順.md#本番反映の記録)）。反映前には、ローカル Supabase で同期・更新列の検証・選択復旧・画面表示を確認し、lint・型チェック・ビルド・単体テスト・統合テストは、再実行を含めすべて成功した。詳細とキャッシュ確認時の注意点は[運用手順の検証記録](20261124_1135_英訳の本番同期と確認手順.md#2026-11-24-のローカル検証記録)を参照。2026-12-01 には、承認済みの行がある状態で本番 import を実行した（dry-run run 46611564219、apply run 46612234022）。英訳は新規0・更新0・変更なし22で、承認済みの22件は上書きされなかった。apply 前のバックアップでは英訳22行がすべて `reviewed` で、`reviewed_by` はすべて `redacted` に置き換わり、メールアドレスは0件だった（[運用手順の本番反映の記録](20261124_1135_英訳の本番同期と確認手順.md#本番反映の記録)）。**本番での承認取消は未実施。**

AI生成翻訳（generated）の対照確認・手動編集・公開承認（reviewed）および、
ルビ（ふりがな）の誤読確認・手動補正を行える管理画面・レビュー手段を整備する。
詳細は `docs/20260923_1650_翻訳およびルビ手動確認編集機能_要件定義.md` を参照。

Acceptance:
- 原文（日本語）と各言語の翻訳文を横並び（side-by-side）で対照確認・手動編集できるAdmin UI
- `source_hash` 照合による stale（原文変更あり）検知と変更差分（diff）の可視化
- 承認操作（`generated` → `reviewed`）および保存時の公開キャッシュ即時無効化（`CACHE_TAGS.BILLS` revalidate）
- ルビ（ふりがな）のリアルタイムプレビューおよび誤読補正・カスタムルビ辞書の管理機能

Progress (2026-09-23):
- Phase A（対照確認・手動編集・公開承認・キャッシュ無効化）は `admin/src/features/bill-translations/`（`/bills/[id]/translations`）で実装済み。
  承認時はレビュアーが見ていた日本語の `source_hash` を送り、保存時の日本語と違えば受け付けない。stale の翻訳の承認には明示の確認が要る。
- 2026-09-24: 原文の変更差分（diff）表示（TR-4）と一括確認の一覧画面（TR-7、`/bills/translations`）を実装した（#41）。
- 未着手: ルビ関連（RB-1〜5）。
- ルビのプレビューは保留。公開画面の議案本文は raw HTML を通さず（`<ruby>` は落ちる）、`【正式名称】［ふりがな］（＝言いかえ）` もそのまま文字として出る。
  利用者に見えるふりがなは外部スクリプト Rubyful V2 が付けるものだけなので、管理画面で独自にルビを描くと公開画面と食い違う。
  先に公開側の描画方針を決めること。

### P3-6 英訳検査の適用範囲と見逃しの改善

2026-11-24: `packages/seed/main/translation-checks.ts` に、正しい英訳を不合格にするケースと、一部の誤訳を検出できないケースが残っている。現在のR8-3区長提出22件には該当する誤りはなく、この22件の英訳には影響しない。正しい英訳を妨げる検査の修正は、R8-3議員提出議案とR8-4の英訳に着手する前に済ませる。誤訳の見逃しを減らす追加対応は任意とし、人によるAdminでの全文対照確認を続ける。

Acceptance:
- 必須: 以下の適用範囲の修正と合わせて、`packages/seed/main/translation-checks.ts` の `checkTranslationNumbers` を金額・一般数値・日付と元号・時刻・表内の順序の検査に分け、`checkTranslationTerminology` を議決結果・会派の検査に分ける。和文の元号名・英文の元号名・西暦換算の基準年は1つの対応表にまとめ、判定結果と既存の検出能力を維持する。
- 必須: 元号の期間表記で、2つ目の年の前にも `fiscal` がある `from fiscal 2027 to fiscal 2032` を許す。`2018 (Heisei 30) through 2020 (Reiwa 2)` など、令和以外や元号をまたぐ期間も、それぞれの元号名と元年に対応させる。
- 必須: `令和8年度から3年間` を2026〜2021年の期間と誤認しない。同じ元号の2つ目の数値は、後ろに「年度」または「年間」ではない「年」がある場合に年として扱う。
- 必須: 17時だけでなく18時・22時などの12時間表記と、17時30分のように分がある時刻に対応する。
- 必須: 認定マンション・認定こども園・要支援認定・認定調査を議決の認定と区別する。`were certified as needing long-term care` や `not certified as…` を一律に不合格にせず、議決結果の検査は「認定されました」「認定した」に対応させる。
- 必須: 否決の訳語を対応表に加え、継続審査の `has not been passed` を可決結果の誤った否定と区別する。
- 必須: 引用符で囲んだ5語以上の資料名を、文中引用と区別して明示的な例外リストに追加する。
- 任意: `wasn't passed`、`failed to be passed`、`was rejected instead of passed as originally proposed (原案可決)`、`has not yet been certified (認定)` の見逃しを減らす。
- 任意: `…whether to certify this settlement, which it already certified (認定)` のように、認定を求める記述に認定済みの主張を混ぜた文を検出する。
- 任意: 2027〜2036年の隣に誤って `Reiwa 8–18` と書くケースを検出する。同じフィールドの別の箇所にある年度への誤置換や、「分からないこと」の項目の脱落も検査の限界として残っている。
- 任意: 本文の算式（第72号の葬祭補償）や要約の `¥85,490→¥90,790` など、表以外での矢印の逆転を検出する。
- 任意: `from 453 to 310` の順序逆転、`5 p.m. to 7 p.m.` の午前・午後の誤り、表の行ラベルの入れ替えを検出する。
- 任意対応の候補: 議決結果に `was passed as…` / `was certified (認定)` を要求し、表以外にも矢印の順序検査を広げる。

Progress (2026-11-24):
- 後続作業として登録。検査コード・訳文・テストは未変更。

Progress (2026-12-01):
- 必須7項目を実装済み。数値・用語検査の分割と元号表の一本化、元号をまたぐ期間・元年・再度の fiscal、年間と年度範囲の区別、13〜23時と分の12時間表記、行政上の認定と議決の区別、否決と継続審査の否定表現、引用例外のメタデータと完全一致を回帰テストで確認した。追加決定の平文「可決」ラベルにも対応した（#168）。
- 議員提出議案の英訳PRに着手する際は、新しい資料名の英訳を決めて引用例外に登録し、未対応のH2見出し（「どういう仕組みの話か」「何が追加されるのか」「意見書が指摘していること」「国に求めていること」「東京都に求めていること」等）の対応表を追加する。今回の修正だけでは同議案の全文検査は通らない。
- 上記の任意6項目（否定・言い換えの見逃し、認定要求文への認定済み主張の混入、元号範囲の誤記、表外の矢印逆転、数値順序・午前午後・行ラベル、議決の動詞表現と表外の順序検査）はすべて未対応として残す。Adminでの全文対照確認を続ける。

### P3-7 英訳同期・復旧処理のテストと保守性の改善（任意）

2026-11-24: 英訳同期とバックアップ復旧の追加検証・保守性改善の候補。すべて任意の後続作業とし、P3-6の必須対応とは分けて扱う。

Acceptance:
- `packages/seed/production/translation-sync.test.ts`: `reconcileTranslationWrites` で、新規予定だった行が反映されず保護に回る分岐と、RPCの確定結果にあるキーを `unchanged`・`protected` から除く分岐を個別に検証する。
- `packages/seed/production/translation-sync.test.ts`: 入力不正の9ケースにある引数なしの `.toThrow()` を、各ケースの理由に対応するエラーメッセージの検証にする。
- `tests/supabase/db-function/import-production-inventory.test.ts`: 翻訳payloadが配列でない場合・nullの場合、DBには存在するが `p_bills` に含まれない議案、文字列でない本文・nullの本文、nullの `source_hash` を15引数版RPCの統合テストに加える。
- `packages/seed/production/importer.ts`: RPCが翻訳の確定結果を返さない場合のエラーと、`translationPayloads` による投入データの組み立てを単体テストで検証する。
- `packages/seed/production/redact-backup.test.ts`: CLIの引数不足、入出力が同じパス、出力ファイルが既にある場合に失敗することを検証する。
- `tests/supabase/seed/production-importer-translations.test.ts` などのDBテストは、各テストの終了後に `afterEach` でテストデータを片付ける形を検討する。追加したテストの題名を日本語にそろえ、`tests/supabase/seed/production-importer-paging.test.ts` のサービスキー未設定時の空文字フォールバックを明示的なエラーにする。
- `packages/seed/main/bill-translations-data.ts`: `imported_snapshot` を付けるかどうかを、配列の `includes(seed)` によるオブジェクトの参照一致で決める実装を見直す。
- `packages/seed/production/importer.ts`: RPC結果の `as unknown as` による型変換を見直し、受け取った値の構造を確認して型を絞る。
- `packages/seed/production/importer.ts` と `packages/seed/production/translation-sync.ts`: 重複する日本語原文の検索を整理し、slugを `bill_id` に入れて受け渡す箇所の識別子を明確にする。
- `packages/seed/production/diff.ts`: `TableDiff.protected` を他の差分項目と同じ順序・形式で配置し、保護対象と理由を説明するJSDocを付ける。
- `packages/seed/main/translation-checks.ts`、`packages/seed/main/translation-terms.ts`、`packages/seed/production/translation-sync.ts` などに追加したコメントの日本語・英語の混在を整理する。
- `packages/seed/production/redact-backup.ts`: 列数が不正な場合のエラーに行番号・期待列数・実際の列数を加え、reviewerや本文などの値は出力しない。
- `supabase/migrations/20261124090000_import_bill_content_translations.sql` の `returning (xmax = 0)` が挿入と更新を判別する意図を説明する。既存migrationは書き換えず、新しいmigrationで関数を変更する機会に合わせて行う。
- `packages/seed/main/translation-checks.ts` の `TextFields` と `packages/seed/production/translation-sync.ts` の `TranslationText` が持つ同じ本文3項目の型定義を整理する。
- `docs/DATA_PIPELINE.md` と `docs/20261124_1135_英訳の本番同期と確認手順.md` に重複する検証記録は、内容を一方にまとめてリンクで参照し、更新時の食い違いを防ぐ。

Progress (2026-11-24):
- 後続作業として登録。上記のテスト追加・実装変更は未着手。

---

## P5 自動化・会期更新

### P5-2 令和8年第3回定例会の投入（ROADMAP Phase 5）
更新検知の下書きPR（#80、ブランチ `automation/shinjuku-council-update`）に第63〜80号議案・認定第1〜4号の22件が出ている。

Acceptance:
- 下書きを確認してインベントリ（`shinjuku-r8-3-inventory.ts` 相当）を作り、`monitor/targets.ts` の `KNOWN_SESSIONS` に `r8-3` を足す
- 議決前の案件は結果なし（未確定）として表示し、可決・否決と取り違えない
- 議決結果が公式に出たら、レビュー済みの本文を上書きせずに結果だけを更新する
- 解説（やさしい／ふつう／くわしく）は第2回定例会と同じ基準（claim ledger・公開レビュー）で整備する
- Exit: 会期の更新を1人で運用できる

Progress（2026-09-26）:
- インベントリ `packages/seed/main/shinjuku-r8-3-inventory.ts` を作り、`KNOWN_SESSIONS` に `r8-3` を足した。22件の識別名・件名・全文PDF・概要PDFは公式ページと実物のPDFで確認済み（全件 `decision: null`・非公開・未レビュー）。更新検知の実行結果は「未反映の変更なし」。
- 第76号議案の件名は一覧ページの表記「第2)期」をそのまま採用した（PDF本文は「第Ⅱ期」）。表示用に直すときは出典を併記する。
- 更新検知は、議決結果が未掲載のまま登録した会期（`decisionsUrl: null`）について、議決結果の一覧からその会期のページを毎回探す。掲載されると、各案件の議決結果が「未議決との食い違い」としてレポートに出る。そのとき結果だけをインベントリへ転記する。

Progress（2026-09-27）:
- ローカルシードと本番インポーターを複数会期対応にし、R8-3 の22件を `submitted`・`coming_soon`・未レビューとして正しい会期へ紐づける実装を追加した（PR #100 マージ済み）。
- 議決結果だけを後日更新した場合も、既存の `bill_contents` を削除・上書きしないことをローカル Supabase の統合テストで確認した。
- 本番DBへの適用を実施した（GitHub Actions `import_production.yml` run 36296467965 / 36296518540）。一次資料層のバックアップ artifact 取得、dry-run 差分確認、本番 apply、キャッシュ無効化（`bills`, `council-sessions`, `councilors`）、Vercel 再デプロイまで正常完了。
- R8-3 の解説作成・公開までは、トップページの表示チグハグ（ヘッダーは第3回だが公開議案が無く第2回の内容が表示される問題）を防ぐため、アクティブ会期（`is_active: true`）を解説が揃っている R8-2 に維持し、R8-3 は `is_active: false` とする修正（PR #101）を適用・本番同期完了（run 36297211700）。R8-3 はアーカイブ一覧から閲覧可能。
- 残り: R8-3 議案の解説（やさしい／ふつう／くわしく）と claim ledger の整備（→ 2026-09-30 に PR #103 で手作業により実施済み。P5-3 半自動化は見送り）。

Progress（2026-09-30）:
- R8-3 の22件すべてに、やさしい／ふつう／くわしくの解説（66変種）を作成した（`packages/seed/main/bill-contents-r8-3-data.ts`）。記録は `docs/20260930_0910_令和8年第3回定例会_22件_解説作成記録.md`。
- 主張台帳 `docs/verification/20260930_0910_claim-ledger-r8-3.csv`（1,183行: supported 1,050、needs_source 133、contradicted・unsupported 0）で一次資料と突合し、66変種の内容ハッシュを `bill-contents-revision.test.ts` で固定した（全147変種）。台帳の引用・数値・日付は機械照合し、生成ツールを `docs/verification/tools/r8_3/` に置いた。
- 独立検証（Codex）を経て全22件の公開レビューを完了とし（`reviewCompleted: true`）、R8-3 をアクティブ会期（`is_active: true`、R8-2 は `false`）へ切り替えた（PR #103 マージ済み）。
- 本番DBへの適用を実施した（GitHub Actions `import_production.yml` run 36654101586）。一次資料バックアップ、22件の `published` / `is_review_completed: true`、66件の `bill_contents` 追加、会期切り替え、キャッシュ無効化、Vercel 再デプロイまで正常完了。
- 残り（→ 2026-10-16 に下記の Progress で実施）: 閉会（10月15日）後の議決結果の転記、および66変種の審議状況の節（「まだ 決まって いません」「審議中です」「までです」）の更新と台帳再突合。

Progress（2026-10-16）:
- 閉会（10月15日）後に公開された公式の議決結果ページ（最終更新日 2026年10月15日）に合わせ、区長提出22件（議案18件: 原案可決、決算4件: 認定）の `decision` をインベントリへ転記した。`decision_source_url` と `KNOWN_SESSIONS` の `r8-3` の `decisionsUrl` にも同ページを設定した。
- 提出議案一覧ページに載らず、議決結果ページにだけ載る同意第1号（同意）・諮問第1〜3号（決定）の4件を `coming_soon`・未レビューで登録した（インベントリは計28件）。更新検知には `decisionsOnly` を足し、4件がドラフトにも食い違いにも出ないようにした。
- 66変種の審議状況の節を議決結果で書き直し、やさしい版の見出しを `どうなりましたか` にした。議決日と会派ごとの賛否は議決結果ページに無いため書いていない。主張台帳は再生成し、審議状況の行を議決結果ページを出典とする supported にした（ツール: `docs/verification/tools/r8_3/`）。記録は `docs/20261016_1540_R8-3_議決結果反映記録.md`。
- 独立監査後の修正: 諮問の粗い完了状態は `reported`、公式用語は `status_note: 本会議で決定` とする裁定に従い、共有ラベルでこの組を「決定」と表示する。議決結果ページの不記載を開示する台帳66行の出典URL・ハッシュも同ページへ修正した。詳細は `docs/20261016_2100_R8-3_独立監査指摘修正記録.md`。
- 残り:
  - 本番DBへの反映（`import_production.yml` の dry-run 差分で、66件の `bill_contents` の上書き挙動を確認してから apply）。
  - 会議録での議決日・会派ごとの賛否の確認と反映（会議録の公開後に別PR）。
  - 議員提出議案第11〜14号の解説と議決結果は P5-4（2026-10-21 実装）。区長提出22件の会派賛否は P5-7。

### P5-4 令和8年第3回定例会 議員提出議案（第11〜14号）の追跡と投入（Councilor Bills 11-14 for R8-3）
新宿区議会公式の会期ページ（`gikai01_00123620210909_00008.html`）にて、令和8年第3回定例会の議員提出議案として条例案2件の提出が確認された。
- 議員提出議案第11号　新宿区シルバーパス購入費助成金交付条例
- 議員提出議案第12号　新宿区安心居住支援家賃の助成に関する条例

区長提出議案一覧ページ（`kuseijoho01_001109_03.html`）には載らないため、第2回定例会の議員提出議案（第7〜10号）と同様に議会公式記録から追跡・投入を行う。外部の政治家ブログ等の非公式・政党発信情報は中立性・検証性の観点から解説の根拠には含めず、議会公式の一次資料（会議録・審議結果PDF）のみを出典とする。

Acceptance:
- **先行対応（タイトル登録）**:
  - `packages/seed/main/shinjuku-r8-3-inventory.ts` に `itemType: "giin"` を追加し、第11号・第12号を公式件名・`publish_status: "coming_soon"`（解説未作成）として登録
  - 出典URLは議会会期ページ（`https://www.city.shinjuku.lg.jp/kusei/gikai01_00123620210909_00008.html`）を指定
  - 会期議案一覧画面（`/sessions/r8-3/bills`）の「これから掲載される議案」セクションに件名・議案番号が表示されることを確認
  - `shinjuku-r8-3-inventory.test.ts` および関連シードテストを更新（全22件→24件）
- **本番解説作成（審議・閉会後）**:
  - 常任委員会（10月7〜8日）および閉会本会議（10月15日）の会議録、または閉会後に発行される「議案の概要と審議結果」PDFから提案内容・各会派の賛否結果を取得
  - 意見書等の追加提出があれば合わせて確認・インベントリ反映
  - やさしい／ふつう／くわしく解説と主張台帳（claim ledger）を作成し、一次資料突合・公開レビュー完了後に本番DBへ反映

Progress（2026-10-01）:
- 先行対応（タイトル登録）を実装した。会期ページ（2026-10-01 取得）の記載どおりの識別名・件名で、`itemType: "giin"` の2件を `fullTextPdfUrl: null`・`overviewPdfUrl: null`・`decision: null`・`coming_soon`・`is_review_completed: false`・出典 `R8_3_COUNCIL_SESSION_URL` としてインベントリに追加した（slug: `shinjuku-2026-r3-giin-11` / `-12`）。
- P5-1 監視（`packages/seed/monitor/targets.ts`）の R8-3 比較からは、R8-2 と同様に議員提出議案を外した（区長提出議案ページに載らないため）。
- シードテストを24件（区長提出22件 + 議員提出2件）前提に更新した。解説・主張台帳・やさしい日本語の検証は解説のある22件のまま。
- 2026-10-02: 先行対応（第11号・第12号のタイトル登録）を PR #107 でマージし、GitHub Actions（`import_production.yml` run 36839819837）により本番DBへ反映完了。本番の会期議案一覧（`/sessions/r8-3/bills`）の「これから掲載される議案」セクションに正常表示されていることを確認済み。
- 残り: 閉会（10月15日）後の議決結果・討論・会議録の反映および3難易度の解説・主張台帳の作成（P5-4 本番解説作成）。

Progress（2026-10-21）:
- 閉会後に公開された「議案の概要と審議結果」PDF（`content/000468947.pdf`）と意見書全文PDF（`000468813`・`000468814`）で、議員提出議案を4件に更新した。第11・12号（条例案）は否決、第13・14号（意見書）は可決（`原案可決` に写す。R8-2 第9・10号と同じ）。議決結果の出典は同PDF（`decisionSourceUrl`）。
- 4件×3難易度＝12変種の解説を作成した（`packages/seed/main/bill-contents-r8-3-giin-data.ts`）。`hasPublishableContent: true`・`reviewCompleted: false`（公開レビューは別途）。主張台帳は `docs/verification/20261021_1241_claim-ledger-r8-3-giin.csv`（307行、うち用語説明30行。全行 supported、ツール: `docs/verification/tools/r8_3/{fetch_sources_giin.sh,glossary_sources_giin.py,spec_giin.py,ledger_build_giin.py,dump_giin.ts,rebuild_giin.sh}`）。
- R8-3 本会議の会議録は 2026-10-21 時点で未公開のため、提出者・議案ごとの議決日・委員会審査・討論は「わからないこと」に置いた。第11・12号は全文PDFも無く、会期ページ（「条例（2件）」）と審議結果PDF（「条例の改正（2件）」）で区分が違うため、新規制定か改正かも書いていない。
- 会派別の賛否は議員提出議案4件だけを投入した（`r8_3BillVotes`、9会派。`FACTION_STANCE_SOURCES["r8-3"]`）。区長提出22件は下の P5-7 に回した。`extract-faction-stances.py` を結合セルと「決定」に対応させ、`verify:faction-stances` で r8-1・r8-2・r8-3 の不一致なしを確認した。
- P5-1 監視に審議結果PDFを加え、`state.json` を自動 PR #147 と同じ状態に進めた（#147 はこの PR のマージ後にクローズする）。
- 残り: 公開レビュー（`reviewCompleted: true` への切り替え）、`import_production.yml` の dry-run 差分確認と apply、P5-6・P5-7。

Progress（2026-11-16）:
- 審議結果PDF（`000468947.pdf`）の差し替え対応（PR #152 `95a46ce` および2回目差し替え `b6030ed2...` を反映した PR #154 `ab39bef`）について、`import_production.yml`（run `43814288383`）で本番DBへの反映を完了した（`shinjuku-2026-r3-giin-11`〜`14` の解説6変種を更新、キャッシュ無効化・Vercel再デプロイ済み）。
- 残り: 公開レビュー（`reviewCompleted: true` への切り替え）、P5-6・P5-7。

### 令和8年第4回定例会（R8-4）の投入と閉会後の作業

- 2026-12-01: PR #166 で区長提出の第81〜99号議案19件をインベントリに登録し、シード・本番インポーターのデータと監視対象に追加。会期は非アクティブ、全件 `coming_soon`・未レビュー・未議決とし、アクティブ会期は R8-3 を維持する。
- 2026-12-01: `import_production.yml` で本番DBに反映した（dry-run run 46611564219、apply run 46612234022。差分は両者で同一）。会期 r8-4 を新規1件、議案 `shinjuku-2026-r4-gian-81`〜`99` を新規19件追加し、解説・タグ紐付・会派の賛否・英訳は変更なし。会期の更新は0件で、アクティブ会期は R8-3 のまま。同じ apply で PR #165 の名簿変更（かなくぼ なな子の `website_url`、議会運営委員会の高月 まな追加・古畑 まさのり削除）も反映した。キャッシュ無効化（`revalidated: true`）と Vercel 再ビルドの起動も成功した。
- 2026-12-02: PR #169 で第81〜99号議案19件の解説57変種（会期中の表記）と主張台帳 `docs/verification/20261202_1500_claim-ledger-r8-4.csv`（994行）、再生成ツール `docs/verification/tools/r8_4/` を追加し、19件を published・レビュー済み・タグ付きにして、アクティブ会期を R8-4 に切り替えた（R8-3 は非アクティブ）。一次資料（PDF21件・HTML2件）はリポジトリ外の `miraikaigi-shinjuku-backups/20261202-r8-4-sources/` に保存し、sha256 を台帳ツールとテストで固定している。`is_featured` は変更していない（既存議案の `is_featured` はインポーターが同期しない）。英訳は対象外。
- 2026-12-02: `import_production.yml` で本番DBに反映した（dry-run run 46792114450、apply run 46792333421。差分は両者で同一）。会期2件更新（r8-4 アクティブ化、r8-3 非アクティブ化）、議案19件更新、解説57件・タグ紐付19件を新規追加。英訳22件・会派の賛否834件は変更なし。キャッシュ無効化も成功し、本番のトップ（第4回定例会・開会中）と `/sessions/r8-4/bills`（19件）を確認した。

#### 採決後の書き直し（12/11 本会議の後、必須）

12/11 以降、R8-4 の解説57変種は「12月2日の時点で議決結果は公表されていません」という会期中の表記のままで古くなる。日付によって自動で落ちるテストは置いていないため、この項目が見落としの歯止めになる。

Acceptance:
- 議決結果ページと「議案の概要と審議結果」PDF（会派別賛否）が公開されたら取得・保存し、sha256 を記録する。`R8_4` の `decisionsUrl`・`decisionSourceUrl` と、監視の `KNOWN_SESSIONS` の r8-4 を更新する
- 19件の `decision` をインベントリに転記し、57変種の審議状況（easy「この議案は どうなりましたか」、normal「この議案のゆくえ」、hard 第81・82号「4. 審議結果と会派態度」、第83〜99号「1. 議案の基本情報」）を議決結果と会派別賛否で書き直す（R8-3 の PR #146・#160 と同じ手順）
- `bill-contents-revision.test.ts` の会期中用テスト（議決済み表現の禁止・12月2日の非公表文言の要求）を、議決済みの内容を求めるテストに置き換える。`easy-japanese-validation.test.ts` の会期行テストの R8-4 分岐（「…までです。」）を「…まででした。」に戻す
- 会派別賛否を `shinjuku-faction-stances.ts` に追加し、台帳を `docs/verification/tools/r8_4/rebuild.sh` で再生成して `cmp` 一致・Tier B/C・`pnpm test:integration` を通す
- `import_production.yml` の dry-run 差分を確認・承認してから apply する
- 会期中の内容は 12/11 以降に本番へ再投入しない

- 残り: 上記の採決後の書き直し。議員提出議案も公式発表を追跡する（12/2 時点で会期ページに議員提出議案はない）。
- 提出議案ページ `kuseijoho01_001109.html` は毎年再利用される。R8-4 の出典URLが令和9年第4回定例会の内容に差し替わるリスクがあり、保存資料と照合する必要がある。
- R8-4 の英訳着手前に、P3-6 の必須対応（正しい英訳を妨げる検査の修正）を済ませる。

### P5-6 R8-3 議員提出議案第11〜14号の会議録反映
R8-3 本会議・委員会の会議録が会議録検索システム（tenant 211）に公開されたら、議員提出議案4件の解説を改稿する。

Acceptance:
- 会議録で提出者・提案説明・委員会付託（または省略）・討論・議案ごとの議決日を確認し、テンプレート定義 §4（議員提出議案の討論）に沿って3難易度を改稿する
- 「わからないこと」から、会議録で確認できた事項を外す（確認できない事項は残す）
- `spec_giin.py` に会議録の発言を出典として加え、`rebuild_giin.sh` で台帳を再生成し、`bill-contents-revision.test.ts` の出典表を更新する

### P5-3 半自動化の残り（ROADMAP Phase 6） — 見送り（Won't Do）
会期ページの解析・変化の検知・定期実行・下書きPRは P5-1 で実装済み。

Acceptance:
- 全文PDFからのテキスト抽出
- 抽出したテキストから解説の下書き（`generated`）を作る
- Admin に、下書きを確認して公開に回すレビュー待ち一覧を置く
- Exit: 「更新を見つける」「下書きを作る」まで自動

方針決定（2026-10-04）:
- **見送り（Won't Do / Deferred）**:
  - R8-1・R8-2・R8-3 の運用を通じて、会期ごとの専用CLIスクリプト（`docs/verification/tools/`）＋ Claude Code（計画書ベース実行）＋ 主張台帳突合・Vitest（機械検証）＋ GitHub Actions（`import_production.yml` 非破壊反映）による運用フローが確立・実証された。
  - 新宿区議会の定例会は年4回（2月・6月・9月・11月）の開催頻度であり、行政手続きの例外（初日即日可決、議員ごとの反対注記等）への対応力、およびハッシュ完全突合による立証性（Provenance）担保の観点からも、現在の「人間 ＋ AIエージェント pair programming」運用が最も堅牢かつ高品質を維持できると判断。
  - Web Admin 連携や完全自動ドラフト生成パイプラインの実装は見送りとし、必要が生じた場合は現在のCLIスクリプト群を洗練させる方針とする。

---

## P7 議員・議会機能の拡張候補

### P7-2 任意機能の候補（ROADMAP Phase 7 の未着手分）
着手するときに要件を書き起こす。いまは候補の記録だけ。

- 会議録（minutes）と発言（speeches）の取り込み。7-B の会議録検索API（tenant 211）が使える。質問と議案の紐づけ（`council_member_questions.bill_id`）もここで入れる
- 委員会（committees）のページ
- 予算エクスプローラー（budget explorer）
- AI インタビュー。いまは設定で無効
- 更新通知（notifications）
- zh-Hant は 2026-09-24 の方針（議案の翻訳は英語のみ）で見送り。やるなら案内ページの追加として扱う
- 議員名簿・会派構成・委員会名簿ページ（gikai01_000112.html / file08_00003.html / file08_01_00013.html）の更新監視（packages/seed/monitor/targets.ts）への追加（完了: PR #159）
- Admin AI収集（admin/src/features/ai-collection/server/utils/faction-matching.ts）における「立憲」部分一致の曖昧性解消（「立憲民主党・無所属クラブ」と「新宿区議会立憲フォーラム」の2会派が併存するため）（完了: PR #159）

---

## P8 UI/UX・改善

### P8-25 分野別の議案一覧・アーカイブページのカードと背景の視認性コントラスト改善
トップページの「注目の議案」（`bg-mirai-surface-sunken`）や「前回の定例会（アーカイブ）」（`bg-neutral-200`）のように、カードと背景の色にメリハリをつけて視認性（コントラスト）を改善する。

Acceptance:
- 分野別の議案一覧（トップページの `BillsByTagSection` やタグ一覧/詳細画面）およびアーカイブ一覧画面（`/sessions` / 過去会期詳細など）において、カードの背景色とページの地色（コンテナ背景）の階調差を整理し、カードと背景が同化しないようにする
- Organic デザインシステムのトークン（`bg-mirai-surface-sunken` / `bg-card` / `--color-neutral-*`）に基づき、白や直角を使わずに柔らかい面構成と影でコントラストを確保する
- モバイル・デスクトップの両方で視認性が向上していることを確認する

Progress (2026-10-21):
- 原因は `(main)` レイアウトの `<main>` が `bg-mirai-surface`（#ebddc5、`bg-card` と同値）で塗られていたこと。`bg-background`（#f5ead8）に替え、地の上の `bg-card` カードとの比を 1.00 から 1.125 にした。
- 「もっと見る」と「これから掲載される議案」の枠線カードを `border-0 bg-card shadow-(--shadow-mirai-sm)` に揃えた。ガイドページの言語リンクは `bg-card` の面で包んだ。
- 残り: 帯（#eee7db）と地の比は 1.09 から 1.03 に下がる。フィルタチップ・免責事項・`LegalParagraph` なども同じ。レポート系3画面と意見一覧（`/bills/[id]/opinions`）は自前の `bg-mirai-surface` のまま。デスクトップでは700pxの本文カラムが外側の地と同色になり、境界は `sm:shadow-lg` だけで示される。
