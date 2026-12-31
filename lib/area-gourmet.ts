import { places } from "./data"
import { getGuidePlaces, Guide, GUIDES } from "./guides"
import { AREAS, GOURMET_PLACE_TYPES } from "./types"
import type { Area, Place, PlaceType } from "./types"

// 施設の街区名(area)と、記事のエリアの対応
export const PLACE_AREAS: Record<Area, string[]> = {
  shinjuku: ["新宿駅西口", "新宿駅東口", "新宿駅南口"],
  nishishinjuku: ["西新宿"],
  kabukicho: ["歌舞伎町"],
  sanchome: ["新宿三丁目"],
  gyoen: ["新宿御苑"],
  shinokubo: ["新大久保", "大久保", "東新宿"],
  takadanobaba: ["高田馬場", "早稲田", "西早稲田"],
  yotsuya: ["四谷", "曙橋"],
  kagurazaka: ["神楽坂", "市谷", "牛込柳町"],
}

// ページ冒頭の紹介文
export const AREA_GOURMET_LEADS: Record<Area, string> = {
  shinjuku:
    "新宿駅の西口・東口・南口周辺の飲食店です。西口には小さな店が並ぶ思い出横丁があり、駅ビルや駅前のビルにも食堂や居酒屋、喫茶店が入っています。",
  nishishinjuku:
    "高層ビルの地下や高層階のレストラン街と、小滝橋通り沿いのラーメン店や酒場が中心です。オフィス街のため、土日に休む店や営業時間が短くなる店もあります。",
  kabukicho:
    "居酒屋や焼肉、韓国料理など、夜遅くまで営業する店の多い街です。小さなバーや酒場の集まる新宿ゴールデン街もこのエリアに含みます。",
  sanchome:
    "末廣亭の周りや新宿二丁目にかけて、老舗の居酒屋や天ぷら・とんかつの名店、喫茶店、バルが並びます。",
  gyoen: "新宿御苑の周辺の飲食店です。",
  shinokubo:
    "コリアンタウンとして知られる新大久保には韓国料理店が集まり、大久保駅の周辺にはネパール料理や中国料理の店も多くあります。",
  takadanobaba:
    "学生街の高田馬場・早稲田は、ラーメン店や中国各地の料理を出す「ガチ中華」、手頃な居酒屋が集まるエリアです。",
  yotsuya:
    "四谷・荒木町・曙橋の飲食店です。老舗のたい焼きやとんかつ、ジャズ喫茶、荒木町の小料理の店などがあります。",
  kagurazaka:
    "坂道と路地に、和食や日本酒の店、イタリアン、フレンチ、うなぎの店などが並びます。飯田橋駅寄りの店も含めて紹介します。",
}

// エリアの観光スポット・施設(飲食店以外)
export const getAreaSpots = (area: Area): Place[] =>
  places.filter(
    (place) =>
      !GOURMET_PLACE_TYPES.includes(place.type) &&
      PLACE_AREAS[area].includes(place.area)
  )

// 店の多い種別から順に、種別ごとにまとめる
export const getAreaGourmet = (
  area: Area
): { type: PlaceType; places: Place[] }[] =>
  GOURMET_PLACE_TYPES.map((type) => ({
    type,
    places: places.filter(
      (place) => place.type === type && PLACE_AREAS[area].includes(place.area)
    ),
  }))
    .filter((group) => group.places.length > 0)
    .sort((a, b) => b.places.length - a.places.length)

export const getAreaGourmetPlaces = (area: Area): Place[] =>
  getAreaGourmet(area).flatMap((group) => group.places)

// 薄いページを作らないため、飲食店がしきい値以上のエリアのみ
export const GOURMET_MIN_PLACES = 10

export const gourmetAreas = (Object.keys(AREAS) as Area[]).filter(
  (area) => getAreaGourmetPlaces(area).length >= GOURMET_MIN_PLACES
)

export const getGourmetAreaOfPlace = (place: Place): Area | undefined =>
  GOURMET_PLACE_TYPES.includes(place.type)
    ? gourmetAreas.find((area) => PLACE_AREAS[area].includes(place.area))
    : undefined

const GUIDE_MIN_PLACES = 3

// エリアの店が複数載っているガイド。件数の多い順
export const getAreaGuides = (
  area: Area
): { guide: Guide; count: number }[] => {
  const ids = new Set(getAreaGourmetPlaces(area).map(({ id }) => id))
  return GUIDES.map((guide) => ({
    guide,
    count: getGuidePlaces(guide).filter(({ id }) => ids.has(id)).length,
  }))
    .filter(({ count }) => count >= GUIDE_MIN_PLACES)
    .sort((a, b) => b.count - a.count)
}
