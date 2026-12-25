// 取得後レビュー: 新規記事(id >= minId)のうち要確認のものを一覧する。
// 使い方: node .claude/skills/fetch-articles/scripts/review.mjs <minId>
import fs from "node:fs"

const minId = Number(process.argv[2])
if (!Number.isFinite(minId)) {
  console.error("usage: review.mjs <minId>  (取得前の最大ID + 1)")
  process.exit(1)
}

const contents = JSON.parse(fs.readFileSync("data/contents.json", "utf8"))
const fresh = contents.filter((c) => c.id >= minId)
const isSearchUrl = (u) =>
  /^https:\/\/news\.google\.com\/rss\/search/.test(u ?? "")
const urlsOf = (c) =>
  new Set([c.source_url, ...(c.source_urls ?? [])].filter(Boolean))

console.log(`全${contents.length}件 / 新規${fresh.length}件 (id >= ${minId})\n`)

console.log("## Google ニュース検索URLのみの新規記事 (削除候補)")
for (const c of fresh) {
  const urls = [...urlsOf(c)]
  if (urls.length > 0 && urls.every(isSearchUrl))
    console.log(`${c.id}\t${c.title}`)
}

// タイトルの文字bigram Jaccard 類似度
// 日付・定型語・記号を落としてから比較する(「2027年1月22日に新宿LOFTで開催」のような共通部分で似てしまうのを防ぐ)
const norm = (s) =>
  (s ?? "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[0-9]+|年|月|日|開催|開業|オープン|新宿|東京|[にでがをのと]/g, "")
    .replace(/[\s「」『』【】()!?、。・:〜~\-—,.'"’]/g, "")
const grams = (s) => {
  const t = norm(s)
  const g = new Set()
  for (let i = 0; i < t.length - 1; i++) g.add(t.slice(i, i + 2))
  return g
}
const jaccard = (a, b) => {
  let n = 0
  for (const x of a) if (b.has(x)) n++
  return n / (a.size + b.size - n || 1)
}

console.log("\n## 重複候補 (新規 × 全記事)")
const gramMap = new Map(contents.map((c) => [c.id, grams(c.title)]))
const seen = new Set()
for (const a of fresh) {
  for (const b of contents) {
    if (a.id === b.id) continue
    const key = [a.id, b.id].sort((x, y) => x - y).join("-")
    if (seen.has(key)) continue
    const sameUrl = [...urlsOf(a)].some(
      (u) => !isSearchUrl(u) && urlsOf(b).has(u)
    )
    const sim = jaccard(gramMap.get(a.id), gramMap.get(b.id))
    const sameDay = a.start_at && a.start_at === b.start_at
    if (sim >= 0.4 || ((sameUrl || sameDay) && sim >= 0.2)) {
      seen.add(key)
      const [older, newer] = a.id < b.id ? [a, b] : [b, a]
      console.log(
        `${newer.id} -> ${older.id}\tsim=${sim.toFixed(2)}${sameUrl ? " sameURL" : ""}${sameDay ? " sameDay" : ""}`
      )
      console.log(
        `  ${newer.id}: ${newer.title} [${newer.start_at ?? newer.published_at ?? ""}]`
      )
      console.log(
        `  ${older.id}: ${older.title} [${older.start_at ?? older.published_at ?? ""}]`
      )
    }
  }
}
console.log(
  "\n(重複候補は機械的な抽出。タイトル・日付・場所を見て本当に同じ話題か判断すること)"
)
