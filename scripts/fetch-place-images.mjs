// 施設の写真を Wikimedia Commons から取得して public/images/places/ に保存し、
// data/places.json の image_url と image_credit(作者・ライセンス・出典)を更新する。
// 作者欄(Artist)が空のときはアップロード者名を入れる。
// 対象は data/place-images.json の { 施設ID: "File:ファイル名" }。
// data/guide-images.json の file(ガイドの料理写真)も同様に public/images/guides/ へ保存する。
// 自由ライセンス(CC BY / CC BY-SA / CC0 / パブリックドメイン)の画像のみ保存する。
//   pnpm fetch-place-images             未取得の施設だけ取得
//   pnpm fetch-place-images --force     取得済みも取り直す
//   pnpm fetch-place-images --id=a,b    施設ID・ガイドのslugを指定
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const placesPath = path.join(root, "data/places.json")
const mapPath = path.join(root, "data/place-images.json")
const guidesPath = path.join(root, "data/guide-images.json")
const imagesDir = path.join(root, "public/images")
const WIDTH = 1200
const USER_AGENT = "shinjuku-live-place-images/1.0 (static site build script)"

const args = process.argv.slice(2)
const force = args.includes("--force")
const onlyIds = args
  .find((arg) => arg.startsWith("--id="))
  ?.slice(5)
  .split(",")

// 商用利用・改変が可能で、クレジット表記で足りるライセンス
export const isFreeLicense = (license) =>
  /^(cc[ -]by(-sa)?[ -][\d.]+|cc0|public domain|pd\b)/i.test(license ?? "")

// extmetadata の Artist は HTML。タグを除いてテキストにする
export const stripHtml = (html) =>
  String(html ?? "")
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim()

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const fetchWithRetry = async (url) => {
  for (let attempt = 0; attempt < 8; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } })
    if (res.ok) return res
    if (res.status !== 429 && res.status < 500) {
      throw new Error(`${res.status} ${url}`)
    }
    // 429 は Retry-After があれば従う。なければ待ち時間を延ばしながら再試行
    const retryAfter = Number(res.headers.get("retry-after"))
    await sleep(retryAfter > 0 ? retryAfter * 1000 : 15000 * (attempt + 1))
  }
  throw new Error(`retry limit ${url}`)
}

const imageInfo = async (file) => {
  const params = new URLSearchParams({
    action: "query",
    titles: file,
    prop: "imageinfo",
    iiprop: "url|extmetadata|mime|user",
    iiurlwidth: String(WIDTH),
    format: "json",
    formatversion: "2",
  })
  const res = await fetchWithRetry(
    `https://commons.wikimedia.org/w/api.php?${params}`
  )
  const page = (await res.json()).query?.pages?.[0]
  return page?.missing ? null : page?.imageinfo?.[0]
}

const extOf = (mime) =>
  ({ "image/png": "png", "image/webp": "webp", "image/gif": "gif" })[mime] ??
  "jpg"

// 画像を public/images/{dir}/{id}.{ext} に保存し、URLとクレジットを返す。使えない画像は null
const saveImage = async (dir, id, file) => {
  const info = await imageInfo(file)
  if (!info) {
    console.warn(`skip ${id}: ${file} が見つからない`)
    return null
  }
  const meta = info.extmetadata ?? {}
  const license = meta.LicenseShortName?.value
  if (!isFreeLicense(license) || meta.NonFree?.value === "true") {
    console.warn(`skip ${id}: ライセンス対象外 (${license})`)
    return null
  }
  // SVG等はサムネイル(PNG)を保存する
  const mime =
    info.thumburl && info.mime === "image/svg+xml" ? "image/png" : info.mime
  const filename = `${id}.${extOf(mime)}`
  const res = await fetchWithRetry(info.thumburl ?? info.url)
  const outDir = path.join(imagesDir, dir)
  fs.mkdirSync(outDir, { recursive: true })
  fs.writeFileSync(
    path.join(outDir, filename),
    Buffer.from(await res.arrayBuffer())
  )
  const author =
    stripHtml(meta.Artist?.value) ||
    info.user?.replace(/~commonswiki$/, "") ||
    "不明"
  console.log(`${id}\t${file}\t${license}\t${author}`)
  await sleep(1500)
  return {
    image_url: `/images/${dir}/${filename}`,
    image_credit: {
      author,
      license,
      license_url: meta.LicenseUrl?.value ?? null,
      source_url: info.descriptionurl,
    },
  }
}

const main = async () => {
  const places = JSON.parse(fs.readFileSync(placesPath, "utf8"))
  const map = JSON.parse(fs.readFileSync(mapPath, "utf8"))
  const guides = JSON.parse(fs.readFileSync(guidesPath, "utf8"))
  let updated = 0
  const update = async (dir, id, file, target) => {
    if (onlyIds && !onlyIds.includes(id)) return
    if (target.image_url && !force) return
    const image = await saveImage(dir, id, file)
    if (!image) return
    Object.assign(target, image)
    updated++
  }
  for (const [id, file] of Object.entries(map)) {
    const place = places.find((p) => p.id === id)
    if (!place) {
      console.warn(`skip ${id}: places.json にない`)
      continue
    }
    await update("places", id, file, place)
  }
  for (const [slug, guide] of Object.entries(guides)) {
    await update("guides", slug, guide.file, guide)
  }
  fs.writeFileSync(guidesPath, `${JSON.stringify(guides, null, 2)}\n`)
  fs.writeFileSync(placesPath, `${JSON.stringify(places, null, 2)}\n`)
  console.log(`\n${updated}件の画像を保存`)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main()
