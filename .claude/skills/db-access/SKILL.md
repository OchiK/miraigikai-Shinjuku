---
name: db-access
description: 本番DB・ローカルDB接続の規約。DBデータを参照・更新する前に必ず確認すること。
---

# DB接続規約

## 既定はローカルDB

開発・テスト・スクリーンショット用のデータ確認と更新は、ローカルの Supabase（`npx supabase start`）に対して行う。

```bash
npx supabase db query --local "SELECT id, name FROM council_sessions LIMIT 5;"
```

`pnpm dev:admin:prod-db` で起動した Admin は `.env.production` を使い、**本番DBに接続する**。画面での編集はそのまま公開サイトのデータを変えるので、通常の開発では `pnpm dev` を使う。

## 本番DB

- **読み取り**: 公開ページで確認できない本番データが作業に必要なときだけ行う。GET に限る。
- **更新**: 正規の経路は `import_production.yml`（dry-run の差分を承認してから apply）。REST API などでの直接更新・削除は取り消せないため、対象のテーブル・行・変更内容を示し、その操作についてユーザーの承認を得てから行う。別の操作への承認は流用しない。
- **エージェント**: mirai-gikai-checker は `.env.production` を読まず、本番DBに接続しない。

本番の読み取りは REST API を使う。`SUPABASE_URL` と `SUPABASE_SERVICE_ROLE_KEY` は `.env.production`（`.gitignore` 対象）から環境変数として読み込み、値を出力・ログ・コミットに残さない。

```bash
# council_sessions 一覧取得（読み取り）
curl -s "$SUPABASE_URL/rest/v1/council_sessions?select=*" \
  -H "apikey: $SUPABASE_SERVICE_ROLE_KEY" \
  -H "Authorization: Bearer $SUPABASE_SERVICE_ROLE_KEY"
```
