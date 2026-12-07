// 新宿区とその周辺の駅。座標は OpenStreetMap の駅・出入口の位置(新宿・新宿三丁目は駅の中心付近)
// 施設ページの「最寄り駅」「徒歩◯分」の目安を算出するために使う
export type Station = {
  name: string
  lines: string
  latitude: number
  longitude: number
}

export const STATIONS: Station[] = [
  {
    name: "新宿",
    lines: "JR・小田急線・京王線・東京メトロ丸ノ内線・都営新宿線・都営大江戸線",
    latitude: 35.6896,
    longitude: 139.70055,
  },
  {
    name: "新宿三丁目",
    lines: "東京メトロ丸ノ内線・副都心線・都営新宿線",
    latitude: 35.6915,
    longitude: 139.705,
  },
  {
    name: "新宿西口",
    lines: "都営大江戸線",
    latitude: 35.6929,
    longitude: 139.6991,
  },
  {
    name: "西武新宿",
    lines: "西武新宿線",
    latitude: 35.69475,
    longitude: 139.70014,
  },
  {
    name: "都庁前",
    lines: "都営大江戸線",
    latitude: 35.69061,
    longitude: 139.69281,
  },
  {
    name: "西新宿",
    lines: "東京メトロ丸ノ内線",
    latitude: 35.69428,
    longitude: 139.69332,
  },
  {
    name: "新宿御苑前",
    lines: "東京メトロ丸ノ内線",
    latitude: 35.68879,
    longitude: 139.71051,
  },
  {
    name: "四谷三丁目",
    lines: "東京メトロ丸ノ内線",
    latitude: 35.68775,
    longitude: 139.72017,
  },
  {
    name: "四ツ谷",
    lines: "JR中央線・総武線・東京メトロ丸ノ内線・南北線",
    latitude: 35.68621,
    longitude: 139.72948,
  },
  {
    name: "曙橋",
    lines: "都営新宿線",
    latitude: 35.69223,
    longitude: 139.72185,
  },
  {
    name: "東新宿",
    lines: "東京メトロ副都心線・都営大江戸線",
    latitude: 35.6979,
    longitude: 139.70754,
  },
  {
    name: "新大久保",
    lines: "JR山手線",
    latitude: 35.7013,
    longitude: 139.70024,
  },
  {
    name: "大久保",
    lines: "JR中央・総武線",
    latitude: 35.70153,
    longitude: 139.69678,
  },
  {
    name: "高田馬場",
    lines: "JR山手線・西武新宿線・東京メトロ東西線",
    latitude: 35.71348,
    longitude: 139.70447,
  },
  {
    name: "早稲田",
    lines: "東京メトロ東西線",
    latitude: 35.7058,
    longitude: 139.72119,
  },
  {
    name: "西早稲田",
    lines: "東京メトロ副都心線",
    latitude: 35.70793,
    longitude: 139.70904,
  },
  {
    name: "牛込柳町",
    lines: "都営大江戸線",
    latitude: 35.69946,
    longitude: 139.72557,
  },
  {
    name: "牛込神楽坂",
    lines: "都営大江戸線",
    latitude: 35.70091,
    longitude: 139.73595,
  },
  {
    name: "神楽坂",
    lines: "東京メトロ東西線",
    latitude: 35.70392,
    longitude: 139.73423,
  },
  {
    name: "飯田橋",
    lines: "JR中央・総武線・東京メトロ東西線・有楽町線・南北線・都営大江戸線",
    latitude: 35.70103,
    longitude: 139.74748,
  },
  {
    name: "市ケ谷",
    lines: "JR中央・総武線・東京メトロ有楽町線・南北線・都営新宿線",
    latitude: 35.69324,
    longitude: 139.73681,
  },
  {
    name: "若松河田",
    lines: "都営大江戸線",
    latitude: 35.69944,
    longitude: 139.71854,
  },
  { name: "初台", lines: "京王新線", latitude: 35.68128, longitude: 139.68589 },
  {
    name: "西新宿五丁目",
    lines: "都営大江戸線",
    latitude: 35.68992,
    longitude: 139.68478,
  },
  {
    name: "中井",
    lines: "西武新宿線・都営大江戸線",
    latitude: 35.71664,
    longitude: 139.68739,
  },
  {
    name: "下落合",
    lines: "西武新宿線",
    latitude: 35.71582,
    longitude: 139.69618,
  },
  {
    name: "落合",
    lines: "東京メトロ東西線",
    latitude: 35.71025,
    longitude: 139.68392,
  },
  {
    name: "中野坂上",
    lines: "東京メトロ丸ノ内線・都営大江戸線",
    latitude: 35.69771,
    longitude: 139.68278,
  },
  {
    name: "国立競技場",
    lines: "都営大江戸線",
    latitude: 35.68053,
    longitude: 139.71198,
  },
  {
    name: "千駄ケ谷",
    lines: "JR中央・総武線",
    latitude: 35.68097,
    longitude: 139.71109,
  },
  {
    name: "信濃町",
    lines: "JR中央・総武線",
    latitude: 35.68002,
    longitude: 139.72049,
  },
  {
    name: "代々木",
    lines: "JR山手線・中央・総武線・都営大江戸線",
    latitude: 35.68395,
    longitude: 139.70166,
  },
  {
    name: "南新宿",
    lines: "小田急線",
    latitude: 35.68371,
    longitude: 139.69886,
  },
  {
    name: "面影橋",
    lines: "都電荒川線",
    latitude: 35.71301,
    longitude: 139.71426,
  },
  { name: "目白", lines: "JR山手線", latitude: 35.72034, longitude: 139.70619 },
  {
    name: "江戸川橋",
    lines: "東京メトロ有楽町線",
    latitude: 35.70952,
    longitude: 139.73356,
  },
  {
    name: "外苑前",
    lines: "東京メトロ銀座線",
    latitude: 35.67033,
    longitude: 139.71793,
  },
  {
    name: "落合南長崎",
    lines: "都営大江戸線",
    latitude: 35.72269,
    longitude: 139.68481,
  },
]

type LatLng = { latitude: number | null; longitude: number | null }

// 2点間の距離(m)。ハバーサイン公式
export const distanceMeters = (a: LatLng, b: LatLng): number | null => {
  if (
    a.latitude == null ||
    a.longitude == null ||
    b.latitude == null ||
    b.longitude == null
  )
    return null
  const rad = (deg: number) => (deg * Math.PI) / 180
  const dLat = rad(b.latitude - a.latitude)
  const dLng = rad(b.longitude - a.longitude)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.latitude)) *
      Math.cos(rad(b.latitude)) *
      Math.sin(dLng / 2) ** 2
  return 2 * 6371000 * Math.asin(Math.sqrt(h))
}

// 不動産表示と同じ分速80m。道なりの距離は直線の約1.3倍として見積もる
export const walkMinutes = (meters: number): number =>
  Math.max(1, Math.ceil((meters * 1.3) / 80))

export type NearbyStation = Station & { meters: number; minutes: number }

// 直線距離が近い順。徒歩圏(既定1.5km)の駅のみ
export const nearestStations = (
  point: LatLng,
  limit = 3,
  maxMeters = 1500
): NearbyStation[] =>
  STATIONS.flatMap((station) => {
    const meters = distanceMeters(point, station)
    return meters != null && meters <= maxMeters
      ? [{ ...station, meters, minutes: walkMinutes(meters) }]
      : []
  })
    .sort((a, b) => a.meters - b.meters)
    .slice(0, limit)
