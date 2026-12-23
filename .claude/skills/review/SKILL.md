---
name: review
description: コードレビュー・テストガイドラインチェック・コード品質チェックを同時実行する
---

# Review

コードレビュー・テストガイドラインチェック・コード品質チェックを**同時に実行**するセルフレビュースキル。

## 使い方

引数なしで実行すると、main ブランチとの差分をレビューする。

```
/review
/review "セキュリティ面を重点的にチェックして"
```

## ワークフロー

### Step 1: 差分の確認

まず現在のブランチと変更内容を確認する:

```bash
git branch --show-current
git diff --stat main...HEAD
```

変更がない場合（かつ未コミット変更もない場合）はユーザーに通知して終了。
`main...HEAD` にはコミット済みの変更しか出ない。未コミット変更がある場合（コミット前のセルフレビューでは通常こちら）は `git status --short` と `git diff --stat HEAD` でも確認し、2b・2c のエージェントには未コミット分も対象だと伝える。

### Step 2: 3つのチェックを同時実行

以下の3つを **並列に** 起動する（同一メッセージ内で3つの Tool call を発行）:

#### 2a. Codex Review（Bashで実行）

ユーザーから追加の指示（引数）があればそれを PROMPT として渡す。

```bash
# 未コミット変更がある場合（コミット前のセルフレビュー）
codex -m gpt-6.2-sol -c review_model=gpt-6.2-sol review --uncommitted

# コミット済みの変更をレビューする場合
codex -m gpt-6.2-sol -c review_model=gpt-6.2-sol review --base main

# 引数ありの場合（例: "セキュリティ面を重点的にチェック"）
codex -m gpt-6.2-sol -c review_model=gpt-6.2-sol review --base main "{ユーザーの指示}"
```

レビューのモデルは必ず上記のとおり `-m` と `review_model` の両方で明示する（`review_model` が設定されていると `-m` だけでは効かない）。省略すると `~/.codex/config.toml` の既定モデルで実行される。

コマンドのタイムアウトは5分（300000ms）に設定する。

#### 2b. テストガイドラインチェック（Agent ツールで実行）

`subagent_type: "test-guidelines-checker"` のエージェントを起動してテストガイドラインの遵守状況をチェックする。

#### 2c. コード品質チェック（Agent ツールで実行）

`subagent_type: "code-quality-checker"` のエージェントを起動して可読性・保守性・コード品質をチェックする。

**重要**: 2a, 2b, 2c は必ず並列（同一メッセージ内で3つの Tool call）で実行すること。

### Step 3: 結果の報告

3つの結果をまとめてユーザーに表示する:

1. **Codex Review 結果**: Codex の出力をそのまま表示
2. **テストガイドラインチェック結果**: エージェントの出力をそのまま表示
3. **コード品質チェック結果**: エージェントの出力をそのまま表示

## 注意事項

- `codex` CLI がインストール済みであること（`command -v codex` で確認）。未導入の場合は 2a の代わりに `mirai-gikai-auditor` エージェントで差分を監査し、結果報告では Codex Review を「未実行（codex 未導入）」と明記する
- レビュー対象はデフォルトで `main` ブランチとの差分（`develop` は存在しない）
- `--base` オプションで比較対象を変更可能
- エージェントファイルが存在しない場合は、該当チェックをスキップして残りを実行する
