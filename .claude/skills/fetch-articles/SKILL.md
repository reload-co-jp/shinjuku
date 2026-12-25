---
name: fetch-articles
description: 新宿エリアの新規記事を取得して data/contents.json に追加し、Google ニュース検索URLだけの記事の削除と重複統合を行い、テスト・typecheck・build を通して main に commit・push する。「新規記事取得」「新記事取得」「記事取得」と言われたときに使う。
---

# 新規記事取得

`main` ブランチで直接作業する（PR は作らない）。チャットへの報告以外はすべてこの手順どおりに進める。

## 1. 準備

```bash
git checkout main && git pull --ff-only origin main
git status --short   # クリーンであること
node -e 'const c=require("./data/contents.json");console.log(c.length, Math.max(...c.map(x=>x.id)))'
```

取得前の件数と最大IDを控える。ログはセッションのスクラッチパッドに置く（以下 `$SCRATCH`）。以降、**最大ID + 1** を `MIN_ID` と呼ぶ。

## 2. 取得

```bash
pnpm fetch-contents > "$SCRATCH/fetch.log" 2>&1
```

- 時間がかかる（30分を超えることがある）。Bash の `run_in_background: true` に `timeout: 7200000`（2時間）を付けて実行し、終了通知を待つ。既定の30分では途中で止められる。
- 途中で止まった場合は `data/contents.json` は未更新で画像だけ残るので、`git clean -f public/images/contents/` で消してからやり直す。
- ログ末尾から「成功/失敗した情報源の数」「抽出候補数」「既存統合数」「新規数」を拾う。
- `HTTP 429`（Google ニュースURL解決失敗）、`HTTP 403/404` の件数と対象も拾う。

## 3. レビュー

```bash
node .claude/skills/fetch-articles/scripts/review.mjs $MIN_ID
```

出力される2種類の候補を判断する。

- **Google ニュース検索URLのみの記事**: 元記事URLを解決できず、見出しだけから作られた記事。すべて削除する。
- **重複候補**: 機械的に抽出しただけなので誤検出が多い。タイトル・日付・会場・本文を見て、**同じ催し・同じニュース**のものだけを統合する。
  - 同じ会場の別公演、同じホテルの別ブッフェ、同じ一覧ページ（`sameURL`）から取れた別展示は重複ではない。
  - 統合先は原則として古いID（既存記事）。新規同士なら情報の多い方を残す。
  - 必要なら `node -e` で該当記事の `body` や `source_urls` を確認する。
  - 新規記事と関係しない既存記事同士の重複に気づいたら、それも統合してよい。

## 4. クリーンアップ

```bash
node .claude/skills/fetch-articles/scripts/apply.mjs --delete 1259,1282 --merge 1233:282,1276:1167
pnpm exec prettier --log-level warn --write data/contents.json
```

- `--merge from:to` は `from` の出典URLを `to` の `source_urls` に集め、`from` を削除する。`to` に画像がなければ `from` の画像を引き継ぎ、そうでなければ `from` の画像を消す。
- 最後に整合性検査（ID重複・画像欠落・未参照画像）が走る。`整合性NG` なら原因を直す。
- 引数なしで実行すると検査だけ行う。

## 5. 検証

```bash
pnpm test
pnpm typecheck
pnpm build > "$SCRATCH/build.log" 2>&1; echo "exit $?"
git status --short   # data/contents.json と public/images/contents/ 以外の変更がないこと
```

`next dev` が AGENTS.md を書き換えることがあるが、取得作業の commit には含めない。

## 6. commit・push

```bash
git add data/contents.json public/images/contents/
git commit -m "Add content $(date -u +%F)"   # 末尾にセッションの attribution 行を付ける
git fetch origin main && git log --oneline HEAD..origin/main   # 先行コミットがないか
git push origin main
```

push が拒否されたら `git pull --rebase origin main` してから再 push する（force push はしない）。

## 7. 報告

次の内容を短く報告する。

- 新規追加件数（取得スクリプト上の新規数との差）、既存への統合件数、合計件数、commit ハッシュ
- 情報源の成功数/総数と、失敗した情報源とその理由
- 削除した記事（タイトル）と理由
- 統合した重複（話題名）
- 追加・削除した画像の枚数
- テスト・typecheck・build の結果

## 補足

- 2026-12 以前に入った Google ニュース検索URLだけの古い記事が十数件残っている。ユーザーの指示なしには消さない。
- 取得元の追加・削除は `data/sources.json` を編集する別作業。この手順では触らない。
