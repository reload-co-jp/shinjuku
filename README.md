# 新宿ライブ

新宿地域メディア(SHINJUKU JOURNAL)

URL: https://shinjuku.reload.co.jp

浅草ライブ(asakusa)・Akiba Live(akiba)と同じ構成の静的サイト。Next.js 16 App Router + React 19 + TypeScript で、`output: "export"` により GitHub Pages へ静的デプロイする。

## 1. 目的

新宿エリアのイベント・新店舗・閉店・セール・キャンペーン・POP UP・公演・展示・イルミネーション・祭り・地域ニュースなどをWebから収集し、施設・イベント・ニュースを構造化して記事を掲載する。

## 2. 対象エリア

記事の `area` は次のいずれか(`lib/types.ts` の `AREAS`)。

- `shinjuku` 新宿駅周辺(東口・西口・南口・新南口)
- `nishishinjuku` 西新宿(都庁・高層ビル街)
- `kabukicho` 歌舞伎町(大久保公園・東急歌舞伎町タワー)
- `sanchome` 新宿三丁目(伊勢丹・マルイ・紀伊國屋・花園神社・ゴールデン街)
- `gyoen` 新宿御苑(新宿御苑前・四谷四丁目)
- `shinokubo` 新大久保(大久保・東新宿)
- `takadanobaba` 高田馬場(早稲田)
- `yotsuya` 四谷
- `kagurazaka` 神楽坂(飯田橋・牛込)

## 3. 情報源

`data/sources.json` に一覧(`source_type` と優先度 `priority` 付き)。主なもの:

### 公的・地域情報

- 新宿区: https://www.city.shinjuku.lg.jp/
- 新宿区 新着情報: https://www.city.shinjuku.lg.jp/backnumber.html
- 新宿観光振興協会 イベント: https://www.kanko-shinjuku.jp/event/-/index.html
- 新宿観光振興協会 新着情報: https://www.kanko-shinjuku.jp/topics/-/index.html
- 新宿中央公園 イベント: https://shinjukuchuo-park.jp/events/
- TOKYO Night & Light(都庁プロジェクションマッピング): https://tokyoprojectionmappingproject.jp/
- GO TOKYO: https://www.gotokyo.org/jp/

### 寺社・季節行事

- 十二社 熊野神社: https://www.12so-kumanojinja.or.jp/
- 赤城神社(神楽坂): https://www.akagi-jinja.jp/

### 公演・ライブ・映画

- 紀伊國屋ホール・紀伊國屋寄席: https://store.kinokuniya.co.jp/event/
- 新宿末廣亭: https://www.suehirotei.com/
- THEATER MILANO-Za: https://www.milano-za.jp/
- Zepp Shinjuku: https://www.zepp.co.jp/hall/shinjuku/schedule/
- 新宿LOFT: https://www.loft-prj.co.jp/schedule/loft
- 新宿文化センター 主催公演: https://www.regasu-shinjuku.or.jp/bunka-center/shusai/
- テアトル新宿: https://ttcg.jp/theatre_shinjuku/

### 美術館・展示

- SOMPO美術館: https://www.sompo-museum.org/exhibitions/schedule/
- 東京オペラシティ アートギャラリー: https://www.operacity.jp/ag/
- 草間彌生美術館: https://yayoikusamamuseum.jp/exhibition/current/
- 早稲田大学演劇博物館: https://enpaku.w.waseda.jp/
- 新宿区立漱石山房記念館: https://soseki-museum.jp/
- 新宿未来創造財団(レガス新宿) イベント情報(新宿歴史博物館・林芙美子記念館ほか): https://www.regasu-shinjuku.or.jp/?page_id=189596

### 商業施設・広場

- 東急歌舞伎町タワー: https://www.tokyu-kabukicho-tower.jp/
- 歌舞伎町タウン・マネージメント: https://www.d-kabukicho.com/events/
- 新宿住友ビル三角広場: https://www.sumitomo-sankakuhiroba.jp/event/
- 新宿パークタワー: https://www.shinjukuparktower.com/
- 新宿高島屋 / 小田急百貨店 / 京王百貨店
- ルミネ新宿 / ルミネエスト新宿 / NEWoMan新宿

### プレスリリース・ニュース(エリア別検索)

- PR TIMES: 新宿・西新宿・歌舞伎町・新宿三丁目・新大久保・高田馬場・神楽坂・四谷
- Google ニュース RSS: 同上(四谷は同名地名と区別するため「四谷 新宿区」)
- @Press
- Daily Shinjuku: https://daily-shinjuku.tokyo/

### 新規オープン

- Google ニュース RSS: 新宿・歌舞伎町・新大久保・高田馬場・神楽坂・四谷 × オープン・開業・新店・出店・1号店(直近7日)
- 開店閉店.com「新宿」検索: https://kaiten-heiten.com/?s=%E6%96%B0%E5%AE%BF

### イベントプラットフォーム・グルメ

- 新宿イベント情報: https://www.shinjukuevent.com/
- ウォーカープラス 新宿区: https://www.walkerplus.com/event_list/ar0313104/shinjuku/
- レッツエンジョイ東京 新宿駅周辺: https://www.enjoytokyo.jp/event/list/sta200211/
- ジョルダン イルミネーション特集: https://sp.jorudan.co.jp/illumi/

### 情報源の優先順位

1. 行政・公的機関
2. 寺社・施設・店舗の公式サイト
3. 公式プレスリリース
4. イベントプラットフォーム・地域Webメディア・ニュース検索
5. 食べログ等

### 情報源の扱い

- 公式サイト・行政を一次情報として優先する
- イベントプラットフォーム・まとめサイトは候補の発見に使い、日程・料金・会場は公式情報で再確認する
- 画像はプレスリリース・公式の告知画像のみ `public/images/contents/` に保存し、出典URLを `source_url` に残す
- 確認できない項目(時間・料金など)は推測で書かず「公式サイトで確認を」と記す

## 4. 記事の自動取得

`scripts/fetch-contents.mjs` が `data/sources.json` の情報源(`crawl: false` を除く)を巡回し、Claude Code CLI(headless)で記事候補を抽出して `data/contents.json` に追加する。浅草ライブの同名スクリプトを新宿向けに移植したもの。

```bash
pnpm fetch-contents                          # 全情報源
pnpm fetch-contents --source=kanko-shinjuku  # 情報源を指定(カンマ区切りで複数可)
pnpm fetch-contents --dry-run                # 書き込まずに結果だけ表示
pnpm fetch-contents --limit=5                # 巡回する情報源の数を制限
```

- 認証: `CLAUDE_CODE_OAUTH_TOKEN` または `ANTHROPIC_API_KEY`(claude CLI が解決)。モデルは `ANTHROPIC_MODEL`(既定 `sonnet`)
- 一覧ページから候補を抽出し、個別ページがあれば開いて出典を個別URLにする。Google ニュースのリンクは元記事URLに変換する
- 既存記事との重複はタイトル類似度・開催日で判定(`scripts/lib/dedup.mjs`)。重複時は破棄せず出典URL・本文・タグを補強する
- 終了済みイベント・日付の不正な候補は捨てる。画像は `public/images/contents/{id}.{ext}` に保存
- 分類(カテゴリ・エリア・テーマ)は `scripts/lib/taxonomy.mjs`。`lib/types.ts` と一致することをテストで確認している
- GitHub Actions の `Fetch contents` ワークフローが毎日 JST 5:23 に実行し、テスト・ビルドが通れば commit してデプロイを起動する(手動実行で情報源の指定も可)。リポジトリの Secrets に `CLAUDE_CODE_OAUTH_TOKEN` が必要

## 5. データ

JSON を静的に読み込む(`lib/data.ts`)。

- `data/contents.json` 記事(イベント・ニュース)
- `data/places.json` 施設・スポット
- `data/sources.json` 情報源

### Content

```text
id, type(event|news), title, summary, body(Markdown), category, area, tags?,
published_at, start_at, end_at, place_id, source_id, source_url, source_urls?, image_url
```

- `type: "event"` は `start_at`/`end_at` で今日・今週末・今月などの日付ページに載る
- 新規オープンは `type: "news"` + `category: "new_opening"`、`start_at` にオープン日
- `tags` はテーマページ(`/theme/free|kids|workshop|night/`)用

### カテゴリ

`event` `festival` `performance` `theater` `concert` `new_opening` `closing` `renewal` `sale` `campaign` `popup` `collab` `new_product` `exhibition` `illumination` `facility_news` `local_news` `guide`

### Place

```text
id, name, aliases?, within?, excludes?, tags?, type, description, address, latitude, longitude,
opening_hours, phone, url, image_url, image_credit?, area, source_id, source_url, updated_at
```

- 記事の `place_id` は会場名(取得時の `place_name`、なければ本文の「会場:」行)と施設の `name`・`aliases` の部分一致で決める(`scripts/lib/places.mjs`)
- `within` は施設内の会場の親施設ID(例: THEATER MILANO-Za → 東急歌舞伎町タワー)。両方に一致したら内側の会場を優先する
- `excludes` を含む会場名には一致させない(例: 新宿LOFT と LOFT/PLUS ONE)
- `tags` は種別や説明文では判別できない分類(`gachi-chuka`: 日本向けにアレンジしない中国各地の料理を出す店、`nepal`: ネパール料理、`malatang`: 麻辣湯、`tonkatsu`: とんかつ、`kissa`: 純喫茶・レトロ喫茶、`seafood`: 寿司・刺身・牡蠣などの魚介を看板にする店)。付けた店は同名のガイド(`/guide/gachi-chuka/` など)に載る
- 施設を追加・別名を増やしたら `pnpm link-places` で未紐付けの既存記事を紐付ける(`--dry-run` で確認のみ)。施設に紐付いたイベントは記事ページで Event 構造化データになり、施設ページ(「〇〇のイベント情報」)に一覧表示される
- 施設写真は Wikimedia Commons の自由ライセンス画像(CC BY / CC BY-SA / CC0 / パブリックドメイン)のみ使う。`data/place-images.json` に `{ 施設ID: "File:ファイル名" }` を書き、`pnpm fetch-place-images` で `public/images/places/{id}.{ext}` に保存する(`--force` で取り直し、`--id=a,b` で施設指定)。作者・ライセンス・出典は `image_credit` に入り、施設ページの写真の下と `/credits/` に表示される
- ガイドの料理写真は `data/guide-images.json` に `file`(Commons のファイル名)と `subject`(料理名)を書き、同じ `pnpm fetch-place-images` で `public/images/guides/{slug}.{ext}` に保存する。特定の店の写真と誤解されないよう「〇〇のイメージ」と明記し、施設ページには使わない
- 写真のない施設は `within` の親施設(横丁・ビルなど)の写真を「写真(親施設名)」と明記して表示する(`getPlaceImage`)

## 6. サイト構成

- `/` トップ(今日・今週末・今週・新店舗・最新情報・カテゴリー・エリア・スポット)
- `/credits/` 施設写真のクレジット一覧
- `/events/` 開催中・開催予定のイベントと開催スケジュール
- `/today/` `/this-week/` `/weekend/` `/next-week/` `/this-month/` 日付ページ(毎日0:05 JSTに再ビルド)
- `/events/[year]/[month]/` 月別アーカイブ(10件以上の月のみ)
- `/category/[category]/` `/area/[area]/` `/theme/[theme]/`
- `/area/[area]/new-opening/` エリア別の新店舗(記事5件以上のエリアのみ)
- `/area/[area]/gourmet/` エリア別のグルメ(飲食店10件以上のエリアのみ)。定義は `lib/area-gourmet.ts`
- `/feature/` `/feature/[feature]/` 季節・テーマ別の特集(お正月・初詣・福袋・いちご・バレンタイン・ビュッフェ・落語・クリスマス)。定義は `lib/features.ts`。記事はタイトルの語で自動的に集まる。毎年同じURLを使うため、slug やタイトルに年を入れない
- `/guide/` `/guide/[guide]/` 目的別ガイド(思い出横丁・ゴールデン街の店、昼飲み、深夜営業、朝食、個室、食べ放題、日本酒、海鮮・寿司、焼き鳥・もつ焼き、焼肉、ステーキ・肉料理、韓国料理、サムギョプサル、ガチ中華、ネパール料理、アジア料理、世界の料理、イタリアン、カレー、お好み焼き・もんじゃ、麻辣湯、とんかつ、高田馬場・早稲田のラーメン、純喫茶、老舗、雨の日)。定義は `lib/guides.ts`。`data/places.json` の種別・営業時間・説明文・タグから自動で構成
- `/station/[station]/` 駅別ページ(徒歩約10分圏のスポット・飲食店・イベント)。定義は `lib/station-pages.ts`
- `/place/` `/place/type/[type]/` `/place/[id]/` 施設
- `/content/[id]/` 記事
- `/search/` サイト内検索(スポット・施設と記事。名称・別名・住所・説明文を空白区切りAND・全角半角同一視で照合)
- `/sitemap.xml` `/news-sitemap.xml` `/robots.txt`

## 7. コマンド

```bash
pnpm install
pnpm dev
pnpm lint
pnpm typecheck
pnpm test
pnpm build   # out/ に静的出力
```

OGP画像は `scripts/og-image.svg` を元に `public/opengraph-image.png` として書き出している。

## 8. 環境変数

- `NEXT_PUBLIC_GA_ID` GA4 の測定ID。未設定なら `G-7MCDDY9EBF` を使う
- `CLAUDE_CODE_OAUTH_TOKEN` / `ANTHROPIC_API_KEY` 記事の自動取得用
- `ANTHROPIC_MODEL` 記事の自動取得に使うモデル(既定 `sonnet`)

## 9. デプロイ

`main` への push と毎日 JST 0:05 のスケジュールで GitHub Actions がビルドし GitHub Pages に公開する。カスタムドメイン(shinjuku.reload.co.jp)はリポジトリの Pages 設定で指定する。
