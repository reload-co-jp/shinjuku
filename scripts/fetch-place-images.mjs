// 施設の写真を Wikimedia Commons から取得して public/images/places/ に保存し、
// data/places.json の image_url と image_credit(作者・ライセンス・出典)を更新する。
// 作者欄(Artist)が空のときはアップロード者名を入れる。
// 対象は data/place-images.json の { 施設ID: "File:ファイル名" }。
// 自由ライセンス(CC BY / CC BY-SA / CC0 / パブリックドメイン)の画像のみ保存する。
//   pnpm fetch-place-images             未取得の施設だけ取得
//   pnpm fetch-place-images --force     取得済みも取り直す
//   pnpm fetch-place-images --id=a,b    施設を指定
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const placesPath = path.join(root, "data/places.json")
const mapPath = path.join(root, "data/place-images.json")
const outDir = path.join(root, "public/images/places")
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

const main = async () => {
  const places = JSON.parse(fs.readFileSync(placesPath, "utf8"))
  const map = JSON.parse(fs.readFileSync(mapPath, "utf8"))
  fs.mkdirSync(outDir, { recursive: true })
  let updated = 0
  for (const [id, file] of Object.entries(map)) {
    if (onlyIds && !onlyIds.includes(id)) continue
    const place = places.find((p) => p.id === id)
    if (!place) {
      console.warn(`skip ${id}: places.json にない`)
      continue
    }
    if (place.image_url && !force) continue
    const info = await imageInfo(file)
    if (!info) {
      console.warn(`skip ${id}: ${file} が見つからない`)
      continue
    }
    const meta = info.extmetadata ?? {}
    const license = meta.LicenseShortName?.value
    if (!isFreeLicense(license) || meta.NonFree?.value === "true") {
      console.warn(`skip ${id}: ライセンス対象外 (${license})`)
      continue
    }
    // SVG等はサムネイル(PNG)を保存する
    const url = info.thumburl ?? info.url
    const mime = info.thumburl
      ? info.mime === "image/svg+xml"
        ? "image/png"
        : info.mime
      : info.mime
    const filename = `${id}.${extOf(mime)}`
    const res = await fetchWithRetry(url)
    fs.writeFileSync(
      path.join(outDir, filename),
      Buffer.from(await res.arrayBuffer())
    )
    place.image_url = `/images/places/${filename}`
    place.image_credit = {
      author:
        stripHtml(meta.Artist?.value) ||
        info.user?.replace(/~commonswiki$/, "") ||
        "不明",
      license,
      license_url: meta.LicenseUrl?.value ?? null,
      source_url: info.descriptionurl,
    }
    updated++
    console.log(`${id}\t${file}\t${license}\t${place.image_credit.author}`)
    await sleep(1500)
  }
  fs.writeFileSync(placesPath, `${JSON.stringify(places, null, 2)}\n`)
  console.log(`\n${updated}件の画像を保存`)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main()
