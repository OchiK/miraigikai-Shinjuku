# Repository Guidelines

> **Note**: `CLAUDE.md` は `AGENTS.md` へのシンボリックリンクです。ルールの追加・編集は必ず `AGENTS.md` を直接編集してください。

## 必須ルール

### Worktree必須
変更作業は、**必ず git worktree を作成してから開始すること**。メインのリポジトリディレクトリでは直接変更を行わない。

```bash
# 1. worktreeを作成（必ずmainから分岐すること）
git worktree add ../miraikaigi-shinjuku-worktree/<branch-name> -b <branch-name> main

# 2. settings.local.jsonをコピー（存在する場合のみ。現在メインチェックアウトには無い）
mkdir -p ../miraikaigi-shinjuku-worktree/<branch-name>/.claude
[ -f .claude/settings.local.json ] && cp .claude/settings.local.json ../miraikaigi-shinjuku-worktree/<branch-name>/.claude/

# 3. .envをコピー（環境変数の引き継ぎ）
cp .env ../miraikaigi-shinjuku-worktree/<branch-name>/

# 4. 依存パッケージをインストール
cd ../miraikaigi-shinjuku-worktree/<branch-name> && pnpm install --frozen-lockfile
```

- **必ず `main` から分岐する**: `git worktree add` の末尾に `main` を指定すること。省略すると現在のブランチ（HEADが別ブランチを指している場合）から分岐し、無関係なコミットがPRに混入する原因になる。
- **目的**: mainブランチを常にクリーンに保ち、作業の分離と並列作業を容易にする
- **重要**: worktreeは必ずプロジェクト外（`../miraikaigi-shinjuku-worktree/`）に作成すること。プロジェクト内（`.claude/worktrees/` 等）に作成するとBiomeが「nested root configuration」エラーを起こす。
- **mainに変更が残っている場合のリカバリ**: 追跡ファイルの変更をmainに残したままworktreeで作業しない。自分がこの作業で加えた変更だけを、パスを指定して移す。見覚えのない変更は動かさず、ユーザーに確認する。
  - 未追跡の状態ファイル（`_handoff.md`、`knowledge/`、`implementation_plan*.md`、`.codex/` 等）はメインチェックアウトに置いておくものなので、退避も移動もしない。`git stash --include-untracked` は使わない。
  ```bash
  # 自分が変更した追跡ファイルだけをパッチにして移す
  git diff HEAD --binary -- <path> > <scratch>/wip.patch
  git worktree add ../miraikaigi-shinjuku-worktree/<branch-name> -b <branch-name> main
  git -C ../miraikaigi-shinjuku-worktree/<branch-name> apply <scratch>/wip.patch
  # worktree側で適用できたことを確認してから、main側の同じファイルを戻す
  git restore --staged --worktree -- <path>
  ```

### Worktreeクリーンアップ（必須）
PR作成・マージ完了後は、不要になったworktreeを速やかに削除すること。放置するとディスクを圧迫し、Biome等のツールがエラーを起こす原因になる。

```bash
# 1. worktreeを削除
git worktree remove ../miraikaigi-shinjuku-worktree/<branch-name>

# 2. マージ済みブランチを削除
git branch -d <branch-name>

# 3. 孤立したworktree参照を整理（任意）
git worktree prune
```

### 実装完了後は即PR作成
実装完了後は「コミットしますか？」等の確認を挟まず、コミット → push → PR作成まで一気に進めること。ユーザーへの確認は不要。

**ベースブランチは必ず `main`**。
```bash
gh pr create --base main ...
```

### セルフレビュー必須
実装完了後（コミット前）に、必ず `/review` スキルを実行してセルフレビューを受けること。`/review` はCodexレビュー・`test-guidelines-checker` によるテストガイドラインチェック・`code-quality-checker` によるコード品質チェックを同時に実行する。指摘があれば修正してからコミットする。
レビューを通過したら、ユーザーに確認せずそのままPR作成まで一気に進めること（push → `gh pr create`）。

### UI変更時のスクリーンショット必須
PR作成後、変更差分にUI関連ファイル（`web/src/`, `admin/src/` 配下の `.tsx`, `.css` 等）が含まれる場合は、必ず `/pr-screenshot` スキルを実行すること。スキルが自動でdevサーバー起動→スクリーンショット撮影→R2アップロード→PR本文更新まで行う。

### 並列PR作成
複数の独立したPRを作成する場合は `/parallel-pr` スキルを使用すること。

### Linearタスクのステータス管理
Linear issue ID（例: `MIR-123`）を含むタスクを依頼された場合、以下のタイミングで `/linear` スキルを実行すること：
- **作業着手時**: `/linear start <issue-id>` でステータスを `In Progress` に更新
- **PR作成後**: `/linear review <issue-id>` でステータスを `In Review` に更新し、PR URLをissueにリンク

## Project Structure & Module Organization
- `web/` は公開用 Next.js アプリ。共通 UI は `src/components`、Vitest のテストは `src/**/*.test.ts` に配置します。
- `admin/` はポート 3001 で動く管理用 Next.js。審議フローやダッシュボードはここに集約します。
- `packages/supabase/` は共有 Supabase クライアントと型定義を提供し、生成結果は `types/` に保存します。
- `packages/shared/` は `web` と `admin` の両方で使う共通ロジック（AI モデル定義、ストリーム処理等）を提供します。
- `packages/seed/` はローカルデータ投入用の TypeScript スクリプト (`run.ts`, `data.ts`) を管理します。
- `supabase/` はマイグレーションと設定ファイルを保持します。
- 設計ドキュメントは `docs/` に格納し、ルートの設定ファイル（`biome.json`, `pnpm-workspace.yaml` など）は全体ポリシーとして扱います。
- **web と admin でのコード共有**: 同一ロジックを `web/` と `admin/` の両方で使う場合は、`packages/` 配下の workspace パッケージに切り出すこと。同じコードを両アプリに重複配置するのは禁止。既存の `@mirai-gikai/shared` パッケージに追加するか、用途に応じて新しいパッケージを作成する。

## Next.js アーキテクチャ指針
- Bulletproof React の feature ベース構成を採用します。
- `app/` 配下の `page.tsx` は、URL パラメータ（`params` や `searchParams`）の取得と Feature コンポーネントへの受け渡しのみを担当する薄いラッパーとし、ビューやロジックは `features/` 配下に実装します。
- export 用の `index.ts` は作成せず、必要なファイルから直接 import します。
- Server Components を標準とし、状態管理・イベント処理が必要な場合のみ `"use client"` を付与した Client Component を追加します。
- ファイル名はケバブケース、コンポーネントはパスカルケース、関数はキャメルケースで統一します。

### Feature ディレクトリ構造
複雑な feature では server/client/shared の3層構造を採用します：

```
src/features/{feature}/
├── server/
│   ├── repositories/  # データアクセス層（Supabase呼び出しを集約）
│   ├── components/    # Server Components
│   ├── loaders/       # Server Components用データ取得関数
│   ├── actions/       # Server Actions ("use server")
│   ├── services/      # ビジネスロジック層
│   └── utils/         # Server専用ユーティリティ
├── client/
│   ├── components/    # Client Components（Server/Client両方で使えるものも含む）
│   ├── hooks/         # カスタムフック
│   └── utils/         # Client専用ユーティリティ
└── shared/
    ├── types/         # 共通型定義
    └── utils/         # 共通ユーティリティ
```

`web/` と `admin/` の両方で同じ server/client/shared 構成を採用します。ただし `admin/` では Server Components が中心のため `client/` ディレクトリを省略している feature もあります。

- Server側ファイルには `"server-only"` を、Client Componentsには `"use client"` を付与
- 型定義やServer/Client両方で使う関数は `shared/` に配置
- **純粋関数の切り出し**: 新規実装時、外部依存（DB・API・認証等）を持たない計算・変換・判定ロジックは純粋関数として `utils/` に切り出すこと。配置先は用途に応じて `shared/utils/`、`server/utils/`、`client/utils/` を選択する。
- シンプルな feature は従来の `components|actions|api|types` 構成でも可

Repository レイヤーの詳細は [docs/repository-layer.md](docs/repository-layer.md) を参照。

## Build, Test, and Development Commands
- 依存導入は `pnpm install`、全てのスクリプトは pnpm 経由で実行します。
- `pnpm dev` は `.env` を共有しつつ `web`・`admin`・各パッケージの dev サーバーを並列起動します。
- `pnpm test` でワークスペース横断の Vitest を実行。局所実行は `pnpm --filter web test` や `test:watch` を利用します。
- 品質ゲートとして `pnpm lint`（Biome format+lint）と `pnpm typecheck` を PR 前に通過させます。
- DB 関連は `pnpm db:reset`、`pnpm db:migrate`、`pnpm db:types:gen`、`pnpm seed` を用途に応じて組み合わせます。

## Coding Style & Naming Conventions
- Biome が 2 スペースインデント、LF、ダブルクォート、セミコロン、80 文字幅を強制します。
- React コンポーネントと公開型は PascalCase、フックやユーティリティは camelCase を維持します。
- ファイル名は `bill-contents-data.ts` のようにローワーハイフンで表記し、スタイルは Tailwind ユーティリティを先に検討します。
- **アイコン**: インラインSVGは禁止です。必ず `lucide-react` からアイコンコンポーネントをインポートして使用してください。
- **ボタン**: `<button>` タグの使用は禁止です。必ず `@/components/ui/button` の `Button` コンポーネントを使用してください。
- **色**: インラインカラーコード（`text-[#xxx]`, `bg-[#xxx]`, `border-[#xxx]` 等の arbitrary value や style 属性での直接指定）は**禁止**です。必ず `globals.css` の `@theme inline` で定義済みのカラートークン（`text-mirai-text`, `bg-primary`, `border-primary-accent` 等）を使用してください。新しい色が必要な場合は、まず `globals.css` にトークンを追加してから使用すること。既存トークン一覧は `web/src/app/globals.css` の `@theme inline` ブロックを参照。
- **Figma実装**: FigmaのURLからUIを実装する際、スクリーンショットだけで色やサイズを推測しないこと。必ず `get_variable_defs` や `get_design_context` でカラーコード・フォントサイズ・スペーシング等の正確な値を取得し、既存のデザイントークンとの対応を確認してから実装する。

### admin 内部ルート定義
- admin アプリの内部リンク（Link href, router.push, redirect）には `@/lib/routes` の関数を使用すること。文字列リテラルでのルート直書きは禁止。
- 新しいページ（page.tsx）を追加したら `admin/src/lib/routes.ts` にもルート関数を追加すること。テスト（routes.test.ts）が page.tsx との同期を検証する。

### web 内部ルート定義
- web アプリの内部リンク（Link href, router.push, redirect, revalidatePath）には `@/lib/routes` の関数を使用すること。文字列リテラルでのルート直書きは禁止。
- 新しいページ（page.tsx）を追加したら `web/src/lib/routes.ts` にもルート関数を追加すること。テスト（routes.test.ts）が page.tsx との同期を検証する。
- preview 付きリンク生成は `interview-links.ts` のラッパー関数を使用すること。

## デザインシステム（Organic）

このプロジェクトの見た目は **Organic** に統一する。温かいクリーム地・テラコッタ・セージ、丸い角、広い余白。行政色の青は使わない。

**全文は [docs/20260917_1800_デザインシステム定義.md](docs/20260917_1800_デザインシステム定義.md)。UIを触る前に必ず読むこと。**

### 守ること

- **色は必ずトークン経由。** `globals.css` の `@theme inline` に定義済みのトークンのみを使う（`bg-mirai-surface`, `text-mirai-text-muted`, `bg-status-passed-bg` 等）。`text-[#xxx]` 等の arbitrary value と `style` 属性での直接指定は禁止。新しい色が必要なら、まず階調（`--color-neutral-*` / `--color-terracotta-*` / `--color-sage-*`）から取れないか確認し、取れない場合のみ `globals.css` にトークンを追加してから使う。
- **白は使わない。** ページ地は `bg-background`（#f5ead8）、面は `bg-card`（#ebddc5）。`bg-white` は禁止。
- **直角と細い枠線を作らない。** コンテナは `rounded-xl`（32px）、ボタン・タグ・入力は `rounded-full`。要素の区切りは枠線ではなく面の色と影（`shadow-mirai-sm/md/lg`）で行う。
- **テラコッタ（`--color-mirai-accent`）は本文に使わない。** 地とのコントラストが約3:1しかない。本文サイズの文字は `text-mirai-accent-text`（terracotta-700, 約7:1）。
- **議決ステータスは色とラベルの両方で示す。** `--color-status-*` を使い、色だけで可決／否決を区別しない。
- **賛否の内訳に赤を使わない。** 議決結果のバーは `--color-mirai-vote-for` / `--color-mirai-vote-against`。`--color-status-rejected` の赤は「議案が否決された」ステータス表示にのみ使う。
- **AIチャットは常に1つの議案に紐づける。** 全議案を横断する質問窓とトップのチャットは作らない。出典が出せない答えは返さない。
- **本文は16px / 行間1.9。** ルビ表示時は行間2.0。難易度を切り替えても行の高さは変えない。
- **表示体（Caprasimo）は日本語に使わない。** 和文見出しは Zen Maru Gothic、和文本文は Zen Kaku Gothic New。`font-display` は英数字ラベル・会期年号のみ。
- **タップ領域は最低44px。** 主要導線はスマートフォン片手操作を前提にする。
- **絵文字をステータスや強調に使わない。** 「注目🔥」は `bg-mirai-featured` のタグに置き換える。
- **AI生成文は一次資料と同じ見た目にしない。** 出典表示を必ず伴わせ、視覚的に区別する。
- 既存ルールは継続：インラインSVG禁止（`lucide-react` を使う、stroke-width 2.75）、`<button>` 直書き禁止（`@/components/ui/button` の `Button`）。

### 禁止トークン

`--color-mirai-*` の旧定義（`#3559a0` 系の青、`--color-mirai-gradient-*`、`--color-stance-*`、`--color-mirai-highlight` #f4ff5f 等）は廃止済み。参照が残っていたら、対応表（設計書の §11）に従って置き換える。

## 議案解説・コンテンツ作成ルール（全会期共通標準）

全会期（R8-1, R8-2, R8-3 および今後の新規会期すべて）において、議案解説（やさしい／ふつう／くわしく）の見出し構成・包含情報・中立性・不記載事項の開示基準を統一します。**令和8年第2回定例会（R8-2）の構成を正本テンプレート**とし、会期ごとの独自セクション導入や品質のブレを禁止します。

詳細仕様および具体例は [docs/20261004_1515_議案解説テンプレート定義.md](docs/20261004_1515_議案解説テンプレート定義.md) を参照。

### 必須遵守事項

- **難易度ごとの固定見出し構成（条例案等）**:
  - `easy`: `## この議案は 何ですか` → `## 何を 変えますか（何を 足しますか）` → `## いつから 始まりますか` → `## この議案は どうなりましたか` → `## わからない こと`
  - `normal`: `## どういう仕組みの話か` → `## 何が変わるのか（主な変更点）` → `## いつから始まるのか` → `## この議案のゆくえ` → `## 分からないこと`
  - `hard`: `## 1. 議案の基本情報` → `## 2. 改め文・条文の内容` → `## 3. 概要資料が示す改正の位置づけ` → `## 4. 施行期日と経過措置` → `## 5. 資料から読み取れない事項` → `## 6. 一次資料一覧`
- **「わからないこと / 資料から読み取れない事項」の必須明記**:
  - 一次資料に記載がない細目・規則委任事項・実務手続きについて、AIによる推測や補完を固く禁止し、必ず「わからないこと」として読者に開示すること。
- **主張台帳（Claim Ledger）とハッシュ突合**:
  - すべての事実主張は一次資料（全文PDF、概要PDF、審議結果PDF、公式会議録）と1対1で突合し、UTF-8 BOM付きCSVとして保存する。全件 `status: supported` とし、`reviewed_content_sha256` の完全一致をテストで検証すること。
- **やさしい日本語の制約**:
  - 1文40文字以内、アンカー保持プロトコル（`【正式名称】［ふりがな］（＝言いかえ）`）、元号・西暦併記を厳守すること（`easy-japanese-validation.test.ts` で機械検証）。文字数は `【正式名称】` を本文として数え、読みを助ける注記 `［ふりがな］（＝言いかえ）` とアンカー記号 `【】` は数えない。

## Testing Guidelines
- Vitest の単体テストを `*.test.ts` として実装と同階層に配置し、AI コスト計算や Markdown 処理などデータ変換の変更時は必ず回帰テストを追加します。
- **純粋関数にはテスト必須**: `utils/` に切り出した純粋関数は、新規作成時に必ず `*.test.ts` を同階層に作成してテストを書いてください。
- **mock は極力使わない**: `vi.mock("server-only")` 等のモックに頼らず、テスト対象のロジックを純粋関数として `shared/` に切り出してからテストしてください。`server-only` や外部依存を含むファイルからは re-export で参照を維持します。
- **ローカルサービスは real で動かす**: Supabase などローカルで起動できるサービスはモックせず、実際のローカルインスタンスに接続してテストします。
- **DB function（RPC）には統合テスト必須**: `supabase/migrations/` でDB function を追加・変更した場合、`tests/supabase/db-function/` に統合テストを作成すること。テストファイル名は `{function-name}.test.ts` とし、`tests/supabase/utils.ts` のヘルパーを利用する。ソート・フィルタ・集計ロジックがDB側にある場合、アプリ層のユニットテストでは検出できないバグ（例: フルテーブルスキャン、不正なソート順）を防止できます。
- **外部 API は DI でモックする**: OpenAI などの外部 API クライアントはインターフェースを定義し、テストでは Fake/Mock 実装に差し替えます。
- PR 前に `pnpm --filter web test:watch` で失敗を早期検知し、必要に応じて `vitest run --coverage` でカバレッジ低下を確認します。
- テストの書き方・構造化・コード例などの詳細は [docs/テストガイドライン.md](docs/20260219_1000_テストガイドライン.md) を参照。

## Commit & Pull Request Guidelines
- **push前のローカル検証（必須）**: `git push` の前に、変更ファイルの種別に応じた検証をローカルで実行して通過を確認すること。CIで落ちてから直すのではなく、手元で事前に検知する。複数のTierに該当する場合は該当するTierのコマンドをすべて実行する（Eに該当すればEだけで足りる）。下表のどれにも当たらない変更はEとして扱う。PR本文の「検証」欄に適用したTierを書く。

  | Tier | 変更範囲 | 実行するもの |
  |---|---|---|
  | A | `docs/**`（`docs/verification/` を除く）、ルート直下の `*.md` のみ | なし（CIもスキップされる） |
  | B | `docs/verification/**`（主張台帳CSV・確認記録・tools 等） | `pnpm --filter @mirai-gikai/seed test` |
  | C | `packages/seed/**` のみ | `pnpm --filter @mirai-gikai/seed test` + `pnpm --filter @mirai-gikai/seed typecheck`。`packages/seed/main/**`・importer・DB投入処理を触った場合は `pnpm test:integration` も（`tests/supabase/seed/` が seed のデータを直接 import するため）。ローカルの Supabase が起動できない場合はその旨をPR本文に書き、CIの Integration Tests で確認する |
  | D | `web/**` または `admin/**` | `pnpm lint` + 該当アプリの `test` / `typecheck` / `build`（例: `pnpm --filter web test`, `pnpm --filter web typecheck`, `pnpm --filter web build`）。DBアクセス経路（repository 等）を変えた場合は `pnpm --filter web test:integration` も |
  | E | `packages/shared/**`, `packages/supabase/**`, `supabase/**`, `tests/**`, 依存・設定ファイル（`package.json`, `pnpm-lock.yaml`, `tsconfig*.json`, `biome.json`, `next.config.*`, `.github/**`）、その他上記に当たらないもの | 下記の全コマンド。migration を含む場合は `pnpm test:integration` も |

  ```bash
  pnpm lint        # Biome format + lint チェック
  pnpm typecheck   # TypeScript 型チェック
  pnpm build       # Next.js ビルドチェック
  pnpm test        # 全ワークスペースのテスト実行
  ```

  - web・admin は `@mirai-gikai/seed` に依存しないため、Tier B・C で Next.js の build は不要。
  - Biome の対象は `web/src`・`admin/src`・`tests` だけ（`biome.json` の `files.includes`）。`packages/seed` と `docs/verification/tools` は `pnpm lint` で検査されないので、Tier B・C では lint を検証として数えない。
  - 作業中のループでは `pnpm --filter "...[origin/main]" test` で影響パッケージだけを回してよい。ただし `docs/verification/` の台帳CSVは `packages/seed` のテストが読むにもかかわらず、どのパッケージにも属さないためこの選択に乗らない。台帳を変えたら Tier B を手で回すこと。
  - CI（Code Check / Integration Tests / Deploy）は Tier A の変更だけのとき起動しない（各ワークフローの `paths` 参照）。それ以外では従来どおりフルで走り、ローカルで省いた検証の最後の網になる。GitHub の `paths` 判定は変更ファイルの先頭300件しか見ないため、大量の docs と一緒にコードや migration をマージした場合は、CI と Deploy が起動したことを確認し、起動していなければ `workflow_dispatch` で Deploy を手動実行する。
- **push / PR作成前のGitHub状態確認（必須）**: `git push` やPR作成を行う前に、必ず `gh pr list` や `gh pr view <番号>` でGitHub上のPR状態（open/merged/closed）を確認すること。マージ済みブランチへの追加pushや、既にクローズされたPRとの重複を防ぐ。
- **PRのスコープを厳守**: PRには現在のタスクに関係する変更のみを含めること。レビューやセルフレビューで無関係な変更（別タスクの修正、ついでのリファクタ等）が混入していた場合は、コミット前に取り除く。
- コミットメッセージは既存履歴同様、短い命令形主体（日本語可）とし、課題連携は `(#id)` を付与します。
- PR ではスコープ概要、実行テスト記録（例: `pnpm dev`, `pnpm --filter web test`）、UI 変更時のスクリーンショットや GIF を添付します。
- スキーマ・シード・環境変数の変更は本文で明示し、レビューフィードバックへの対応状況を追跡コメントで共有して Ready for Review に切り替えます。
- **イシュー連携**: 特定のイシューに対応する PR を作成する場合、PR 本文に `Resolves #123` の形式で記載してください。これにより PR マージ時にイシューが自動クローズされます。複数のイシューを閉じる場合は `Resolves #123, Resolves #456` のように列挙します。
- **PR作成後の状態確認（必須）**: PR作成後、以下の4点を確認すること：
  1. **Conflict確認**: `gh pr view <番号> --json mergeable,mergeStateStatus` でマージ可能か確認。conflictがあれば解消してpushする。
  2. **CI確認**: `gh pr checks <番号>` でCIの状態を確認。失敗があれば原因を調査し修正してpushする。CIが実行中の場合は完了まで待つ。
  3. **CodeRabbitレビュー確認**: CodeRabbit がこのリポジトリに導入されている場合のみ行う。`.coderabbit.yml` は upstream から引き継いだもので、導入の根拠にならない。PR作成から5分たっても coderabbitai のチェックやコメントが付かなければ未導入とみなし、待たずに次へ進む。CodeRabbitのレビューが届くまで待ってからコメントを確認する。レビューは通常2〜3分で届く。`gh api repos/{owner}/{repo}/pulls/{number}/comments` でコメントを取得し、空なら少し待って再取得する。**Minor以上（Minor/Major/Critical）の指摘はすべて対応が必須。** 対応とは「修正してpush」または「スキップ理由を該当コメントに返信」のいずれか。Nitpickのみスキップ可。
  4. **対応済みコメントのresolve（必須）**: 修正をpushした後、対応済みのレビューコメントをGraphQL APIでresolveする。まず `gh api graphql` でスレッド一覧を取得し、`resolveReviewThread` mutationで対応済みスレッドをresolveする。
     ```bash
     # スレッド一覧取得（isResolved=falseのものが未resolve）
     gh api graphql -f query='{ repository(owner: "{owner}", name: "{repo}") { pullRequest(number: <番号>) { reviewThreads(first: 50) { nodes { id isResolved comments(first: 1) { nodes { body path } } } } } } }'
     # 対応済みスレッドをresolve
     gh api graphql -f query='mutation { resolveReviewThread(input: {threadId: "<スレッドID>"}) { thread { isResolved } } }'
     ```

## Supabase & Environment Notes
- ローカル開発前に `npx supabase start` を実行し、`.env.example` を `.env` にコピーして値を整えます。
- スキーマ変更時は `supabase/migrations` のマイグレーションと `packages/supabase/types/supabase.types.ts` の再生成ファイルをセットでコミットします。
- `pnpm seed` は `admin@example.com / admin123456` を含む検証データを投入するため、開発用途に限定してください。
- **RLSとアクセスパターン**: マイグレーションでは必ず `alter table <テーブル名> enable row level security;` を記述してRLSを有効化すること。ただし **ポリシーは定義しない**（デフォルト全拒否）。データアクセスはすべて `createAdminClient()`（Service Role Key）経由で行い、認可ロジックはアプリケーション層（Server Actions / Loaders）で実装する。

## ドキュメント作成ルール
- 要件定義や実装計画をまとめる際は論点を先に洗い出し、不明点を確認してから Markdown で整理します。
- 設計文書は `docs/` 配下に `YYYYMMDD_HHMM_作業内容.md` で保存してください（例: `docs/20250815_1430_ユーザー認証システム設計.md`）。
- 既存資料に大きな変更を加える場合は新しいファイルとして残し、更新履歴をたどれるようにします。

## GitHub Issue作成ルール
GitHub Issueを作成する際は、以下のルールに従うこと：

- プラン内容を簡略化せず、そのままissueに記載する
- コード例、SQL、型定義などの詳細な実装内容を含める
- 検証方法を具体的に記載する

## モデル別ルーティング（Claude Code）

Claude Code のセッションでは、下表を担当の目安にする。サブエージェントは起動のたびに文脈を読み直すので、数回のツール呼び出しで終わる作業はメインセッションでそのまま行い、まとまった独立作業を渡す。auditor による最終監査は、規模にかかわらず新しいコンテキストで行う。メインセッション（Opus）は、下表の作業について `.claude/agents/` の mirai-gikai-checker / mirai-gikai-builder / mirai-gikai-auditor をユーザーへの確認なしに起動してよい。

| 担当 | 作業 |
|---|---|
| Opus（メインセッション） | 次の作業の計画、一次資料どうしの食い違いの裁定（会議録と審議結果PDF、起立／異議なし、列ずれ注記）、「わからないこと」に何を書くかの判断、`reviewCompleted`・アクティブ会期の切替判断、`import_production` dry-run 差分の承認判断、デザインシステム上の判断 |
| mirai-gikai-builder（Sonnet） | 承認済み計画の実装。固定テンプレートでの解説執筆、`spec_*.py`・`@@fact`、seed の TS データ、fetch/rebuild スクリプト、承認済みUI修正、監査指摘の反映、BACKLOG/ARCHIVE・handoff 更新、PR本文 |
| mirai-gikai-checker（Haiku） | コマンド・期待出力・合否基準が決まっている確認。`rebuild*.sh` と `cmp`、Tier B/C テストの件数、`pdftotext` 抽出、禁止トークンの grep、台帳CSVのBOM/CRLF、変種数・台帳行数、`gh pr checks`、バックアップ、メインチェックアウトの `knowledge/log.md` への追記 |
| mirai-gikai-auditor（Opus、新規コンテキスト） | 完成した作業の最終監査（計画・一次資料・拘束規則との照合）。「独立検証」の担当で、Codex レビューを実行できないときはその代わりもする |

### 単純な振り分けが当てはまらないもの

- **計画の事実は拘束しない。** 拘束するのは裁定だけ。builder は数値・日付・議案内容を一次資料で確認し、食い違えば止まって報告する。
- **見た目は機械的でも判断を含むもの**（重複か、意図に合うか、台帳行が supported か、bbox による会派列の対応、`audit.py` の DATE-* 指摘）は、checker が証拠を集めて NEEDS JUDGMENT で返し、Opus が決める。
- **公開を左右する検証は checker に任せない。** 監査で実際に誤りが見つかっている（#130）。checker の PASS は「テストが通った」以上の意味を持たない。
- **本番と取り返しのつかないもの**（本番DB、`import_production.yml` の apply、`seed_production.yml`、`.env*`、git 管理外の `_handoff.md`・`implementation_plan.md`・`knowledge/`、コミットしていないPDFスクラッチ）では、checker は読み取りとバックアップだけを行う。唯一の例外は `/Users/ken/antigravity/Mirai_gikai/knowledge/log.md` への追記で、追記前にバックアップを取る。
- バックアップ先は `../miraikaigi-shinjuku-backups/<YYYYMMDD-HHMMSS>/`（リポジトリ外、上書きしない）。

### 定例会コンテンツ更新の手順（例: R8-3 閉会後の議決反映）

1. checker: 一次資料（審議結果PDF、会議録）を取得し `pdftotext`／`-bbox` で抽出。ファイルの存在とハッシュ記録で PASS。
2. Opus: 議案ごとの結果・日付・会派賛否と資料間の食い違いを裁定し、変更する節・台帳行を計画にまとめる。
3. builder: `main` から分岐した worktree で、バックアップを取ってから解説データ・`spec_*`・会派賛否データを編集する。
4. checker: `rebuild*.sh` と台帳の `cmp`、Tier B/C テスト、BOM 確認、`audit.py`（DATE-* は NEEDS JUDGMENT）。
5. auditor（新規コンテキスト）: 計画・一次資料・テンプレート定義・本ファイルと照合。指摘は builder が反映し、4〜5 を繰り返す。
6. builder: commit・push・PR作成。checker: `gh pr checks` とマージ可否の確認。
7. Opus またはユーザー: `import_production.yml` の dry-run 差分を承認して apply。checker: 本番ページの読み取り GET で反映を確認。
8. builder: worktree で BACKLOG/ARCHIVE を更新。git 管理外の `/Users/ken/antigravity/Mirai_gikai/knowledge/log.md` と `/Users/ken/antigravity/Mirai_gikai/_handoff.md` はメインチェックアウト側を絶対パスで、バックアップを取ってから更新する（worktree には存在しない）。

## Codex routing (project-local)

## Codex model routing

These rules apply to Codex only. Preserve CLAUDE.md and .claude/agents; their model names and Checker write exceptions do not apply to Codex.

Main Strategist: gpt-6.1-sol, medium. Planning, source conflicts, ambiguous intent, domain judgments, scope and approval gates stay here.
Builder: gpt-6.1-sol, medium. Execute a settled, user-authorized plan or named audit repairs.
Checker: gpt-5.6-luna, low, read-only. Exact mechanical evidence only; return NEEDS JUDGMENT for meaning, intent, source support, privacy, or visual decisions.
Auditor: gpt-6.1-sol, medium, read-only, fresh context. Independent final judgment; never audit its own implementation.

Use only low or medium reasoning for the main thread, custom agents, built-in and ad hoc agents. Never exceed medium. Verify model availability before spawning; stop instead of silently substituting. Set both model and effort for ad hoc spawns. No nested delegation. Keep tiny tasks in the main thread.

For substantive authorized implementation, use the project agents when useful: Strategist freezes scope, source authority, baseline and acceptance criteria; Checker gathers bounded evidence; Builder preserves affected files and implements; Checker checks stable results; fresh Auditor compares every criterion and Changes from Plan; Strategist presents acceptance evidence. Pass original sources, baseline, plan, artifacts and limitations to the Auditor without inherited Builder conversation (fork_turns="none" where supported). Approved fixes require another Builder pass and fresh audit.

Only the Builder writes authorized backups, scratch outputs, reports, logs or project files. Checker and Auditor return findings in their responses: no installs, builds, renders, preparation scripts, backups or log edits that write files. The parent or authorized Builder generates disposable evidence. Check actual inherited child permissions before delegation; stop if read-only boundaries cannot be maintained.

Shared writes, builds and dependent audits stay sequential. Parallelize only independent bounded reads against stable inputs; at most three subagents. Preserve all dirty/untracked work and synced content. Use rtk for shell commands and apply_patch for edits. Missing runtime, native rendering, source, database, CI or deployed evidence must remain explicit; a test exit does not prove those states. No global-setting changes, external messages, publication, commits or pushes without explicit authorization for that action. This routing setup alone authorizes no substantive project work.

### Mirai Gikai safeguards

Read the approved plan, binding rulings and original primary sources before substantive work. Plans do not override primary-source facts; stop on conflicts instead of forcing facts to the plan. Use semantic claim-to-sentence alignment, not merely excerpt or substring presence. Unknown details stay explicit; never mark unsupported claims supported. Preserve claim-ledger hashes and required BOM/CRLF and regenerate via the established tools.
All application/content changes still require a worktree branched from main outside the repository. Preserve dirty and untracked main-checkout work; do not automatically stash or move it. The 2026-10-08 exception authorized only this initial local Codex routing setup, not future main-checkout edits.
Preserve Organic design, source disclosure, fixed explanation templates and relevant testing tiers. Production DB operations, import apply, publication, active-session changes and destructive seed/reset operations require explicit action-specific authorization. A configuration request never invokes the repository's automatic commit/push/PR workflow.
Only an authorized Builder creates backups or updates logs, including ignored main-checkout knowledge/log.md and _handoff.md at their exact paths. Checker and Auditor never use the Claude backup/log-write exceptions. Current source/API/model or pricing claims require independent verification. Keep source, local tests, browser, database, CI and production evidence distinct. A passing test or import log alone is not publication proof.

Use mirai_gikai_builder, mirai_gikai_checker and mirai_gikai_auditor.

## Codex model ceiling

GPT-6.1 Sol is the highest permitted Codex model for this project. Use gpt-6.1-sol at medium for the main Strategist, Builder and fresh independent Auditor; use gpt-5.6-luna at low for mechanical checking. Do not select Astra or escalate to another model automatically, including built-in/ad hoc agents; obtain explicit user approval for any exception. Keep the reasoning ceiling at medium.
