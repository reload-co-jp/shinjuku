// place_id が未設定の記事を、本文の「会場」行から data/places.json の施設に紐付ける。
// 施設を追加・別名を増やしたあとに実行する。
//   pnpm link-places            書き込む
//   pnpm link-places --dry-run  紐付け結果だけ表示
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { extractVenue, matchPlaceId } from "./lib/places.mjs"

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const contentsPath = path.join(root, "data/contents.json")
const places = JSON.parse(
  fs.readFileSync(path.join(root, "data/places.json"), "utf8")
)
const contents = JSON.parse(fs.readFileSync(contentsPath, "utf8"))
const dryRun = process.argv.includes("--dry-run")

const counts = {}
for (const content of contents) {
  if (content.place_id) continue
  const venue = extractVenue(content.body)
  const placeId = matchPlaceId(places, venue)
  if (!placeId) continue
  content.place_id = placeId
  counts[placeId] = (counts[placeId] ?? 0) + 1
  console.log(`${placeId}\t${content.id}\t${venue}`)
}

const total = Object.values(counts).reduce((sum, n) => sum + n, 0)
console.log(`\n${total}件を紐付け`, counts)
if (!dryRun && total > 0) {
  fs.writeFileSync(contentsPath, `${JSON.stringify(contents, null, 2)}\n`)
}
