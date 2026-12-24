import { getUpcomingEvents, places } from "./data"
import { distanceMeters, Station, STATIONS, walkMinutes } from "./stations"
import { Content, GOURMET_PLACE_TYPES, Place } from "./types"

// 駅ごとのページ(例: 新宿三丁目駅 周辺)のURL。新宿西口・大久保は隣接駅と
// 掲載内容がほぼ同じになるため作らない
const STATION_SLUGS: Record<string, string> = {
  新宿: "shinjuku",
  新宿三丁目: "shinjuku-sanchome",
  西武新宿: "seibu-shinjuku",
  都庁前: "tochomae",
  西新宿: "nishi-shinjuku",
  新宿御苑前: "shinjuku-gyoemmae",
  四谷三丁目: "yotsuya-sanchome",
  四ツ谷: "yotsuya",
  曙橋: "akebonobashi",
  東新宿: "higashi-shinjuku",
  新大久保: "shin-okubo",
  高田馬場: "takadanobaba",
  早稲田: "waseda",
  西早稲田: "nishi-waseda",
  神楽坂: "kagurazaka",
}

const MAX_MINUTES = 10
// 薄いページを作らないため、徒歩圏のスポットがしきい値以上の駅のみ
export const STATION_MIN_PLACES = 4

// 駅から近い順
export const getStationPlaces = (station: Station): Place[] =>
  places
    .flatMap((place) => {
      const meters = distanceMeters(station, place)
      return meters != null && walkMinutes(meters) <= MAX_MINUTES
        ? [{ place, meters }]
        : []
    })
    .sort((a, b) => a.meters - b.meters)
    .map(({ place }) => place)

export type StationPage = { slug: string; station: Station }

export const STATION_PAGES: StationPage[] = STATIONS.flatMap((station) => {
  const slug = STATION_SLUGS[station.name]
  return slug && getStationPlaces(station).length >= STATION_MIN_PLACES
    ? [{ slug, station }]
    : []
})

export const getStationPage = (slug: string): StationPage | undefined =>
  STATION_PAGES.find((page) => page.slug === slug)

export const getStationSlug = (name: string): string | undefined =>
  STATION_PAGES.find(({ station }) => station.name === name)?.slug

export const splitGourmet = (items: Place[]) => ({
  spots: items.filter(({ type }) => !GOURMET_PLACE_TYPES.includes(type)),
  gourmet: items.filter(({ type }) => GOURMET_PLACE_TYPES.includes(type)),
})

// 徒歩圏の会場で開催中・開催予定のイベント
export const getStationEvents = (
  station: Station,
  now = new Date()
): Content[] => {
  const ids = new Set(getStationPlaces(station).map(({ id }) => id))
  return getUpcomingEvents(now).filter(
    ({ place_id }) => place_id && ids.has(place_id)
  )
}
