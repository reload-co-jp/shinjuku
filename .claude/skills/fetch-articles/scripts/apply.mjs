// 取得後クリーンアップ: 記事削除と重複統合を行い、整合性を検査する。
// 使い方: node .claude/skills/fetch-articles/scripts/apply.mjs [--delete 1,2] [--merge from:to,from:to]
//   --delete: 記事を削除し、その記事だけが使う画像も消す
//   --merge from:to: from を to に統合 (出典URLを to の source_urls に集約、to に画像がなければ from の画像を引き継ぐ)
// 引数なしなら整合性検査だけ行う。
import fs from "node:fs"
import path from "node:path"

const args = process.argv.slice(2)
const opt = (name) => {
  const i = args.indexOf(name)
  return i >= 0 ? (args[i + 1] ?? "") : ""
}
const del = opt("--delete").split(",").filter(Boolean).map(Number)
const merges = opt("--merge")
  .split(",")
  .filter(Boolean)
  .map((p) => p.split(":").map(Number))

const file = "data/contents.json"
const contents = JSON.parse(fs.readFileSync(file, "utf8"))
const byId = new Map(contents.map((c) => [c.id, c]))
const remove = new Set()
const orphanCandidates = new Set()

for (const id of del) {
  const c = byId.get(id)
  if (!c) throw new Error(`id ${id} が見つからない`)
  remove.add(id)
  if (c.image_url) orphanCandidates.add(c.image_url)
}

for (const [from, to] of merges) {
  const a = byId.get(from)
  const b = byId.get(to)
  if (!a || !b) throw new Error(`merge ${from}:${to} の id が見つからない`)
  if (remove.has(to)) throw new Error(`merge 先 ${to} は削除対象`)
  const urls = new Set(
    [
      ...(b.source_urls ?? [b.source_url]),
      ...(a.source_urls ?? [a.source_url]),
    ].filter((u) => u && !/^https:\/\/news\.google\.com\/rss\/search/.test(u))
  )
  b.source_urls = [...urls]
  if (!b.image_url && a.image_url) b.image_url = a.image_url
  else if (a.image_url) orphanCandidates.add(a.image_url)
  remove.add(from)
}

const out = contents.filter((c) => !remove.has(c.id))
if (remove.size > 0) {
  fs.writeFileSync(file, JSON.stringify(out, null, 2) + "\n")
  console.log(`${contents.length} -> ${out.length} 件`)
}

// 参照されなくなったローカル画像を削除
const used = new Set(out.map((c) => c.image_url).filter(Boolean))
for (const url of orphanCandidates) {
  if (used.has(url) || !url.startsWith("/images/contents/")) continue
  const f = path.join("public", url)
  if (fs.existsSync(f)) {
    fs.unlinkSync(f)
    console.log(`画像削除: ${f}`)
  }
}

// 整合性検査
let ok = true
const ids = out.map((c) => c.id)
if (new Set(ids).size !== ids.length) {
  ok = false
  console.log("NG: id 重複あり")
}
for (const url of used) {
  if (url.startsWith("/images/") && !fs.existsSync(path.join("public", url))) {
    ok = false
    console.log(`NG: 画像なし ${url}`)
  }
}
const dir = "public/images/contents"
for (const f of fs.readdirSync(dir)) {
  if (!used.has(`/images/contents/${f}`)) {
    ok = false
    console.log(`NG: 未参照画像 ${dir}/${f}`)
  }
}
console.log(ok ? "整合性OK" : "整合性NG")
process.exit(ok ? 0 : 1)
