// 会場名・本文から places.json の施設IDを引く。
// 施設の name と aliases を正規化(NFKC・小文字・空白除去)して部分一致で探す。
// 施設内の会場(例: 東急歌舞伎町タワー内の THEATER MILANO-Za)は within で親施設を指定し、
// 両方に一致した場合は内側の会場を優先する。それでも複数に一致する場合は判別できないため null。

export const normalizePlaceText = (text) =>
  String(text ?? "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s・･]/g, "")

const keywordsOf = (place) =>
  [place.name, ...(place.aliases ?? [])].map(normalizePlaceText).filter(Boolean)

// 「〇〇近く」「〇〇周辺」は施設そのものではないため紐付けない(「油そば」「塩そば」「支那そば」「へぎそば」は除く)
const NEARBY = /近く|周辺|付近|(?<![油塩那ぎ])そば/
// 「、」「/」区切りで複数の会場を挙げている
const LIST = /[、,/／]/

export const matchPlaceIds = (places, text) => {
  const target = normalizePlaceText(text)
  if (!target || NEARBY.test(target)) return []
  const matched = places.filter(
    (place) =>
      keywordsOf(place).some((keyword) => target.includes(keyword)) &&
      !(place.excludes ?? []).some((word) =>
        target.includes(normalizePlaceText(word))
      )
  )
  const ids = new Set(matched.map((place) => place.id))
  const position = (place) =>
    Math.min(
      ...keywordsOf(place)
        .map((keyword) => target.indexOf(keyword))
        .filter((index) => index >= 0)
    )
  // 「親施設(2F 〇〇、9F 〇〇)」のように親施設を先に挙げて複数の会場を並べている場合は親施設にまとめる
  if (LIST.test(target)) {
    for (const place of matched) {
      const parent = matched.find((p) => p.id === place.within)
      if (parent && position(parent) < position(place)) ids.delete(place.id)
    }
  }
  // 内側の会場に一致したら親施設は外す
  for (const place of matched.filter((place) => ids.has(place.id))) {
    let parent = place.within
    while (parent) {
      ids.delete(parent)
      parent = places.find((p) => p.id === parent)?.within
    }
  }
  return [...ids]
}

export const matchPlaceId = (places, text) => {
  const ids = matchPlaceIds(places, text)
  return ids.length === 1 ? ids[0] : null
}

// 本文の「会場」「場所」行から会場名を取り出す(開催概要の箇条書き)。なければ null
export const extractVenue = (body) => {
  for (const line of String(body ?? "").split("\n")) {
    const match = line.match(
      /^\s*[-*・]?\s*\**(?:会場|場所|開催場所)\**\s*[:：]\s*(.+)$/
    )
    if (match) return match[1].replace(/\*/g, "").trim()
  }
  return null
}

// 抽出した会場名 → 本文の会場行 の順で施設IDを探す
export const findContentPlaceId = (places, { place_name, body }) =>
  matchPlaceId(places, place_name) ?? matchPlaceId(places, extractVenue(body))
