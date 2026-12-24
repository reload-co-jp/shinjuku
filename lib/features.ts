import { contents, places } from "./data"
import { addDays, jstDateString } from "./date"
import type { Content, Place } from "./types"

// 検索意図(例: 新宿 福袋)ごとの特集ページ。記事はタイトルの語で自動的に集める。
// 毎年同じURLを使い続けるため、slug・title・description に年を入れない
export type Feature = {
  slug: string
  label: string
  title: string
  description: string
  // ページ冒頭の案内文
  lead: string
  match: RegExp
  // match に一致しても載せない語(店名の一部など)
  exclude?: RegExp
  // タイトルに語がなくても載せる記事
  contentIds?: number[]
  // 終了日の分からない記事を現在の情報として扱う日数
  undatedDays?: number
  // 記事がなくても導線を出す時期(MM-DD、年をまたいでよい)。スポット中心の特集用
  season?: { from: string; to: string }
  // 関連スポット(掲載順)
  placeIds?: string[]
  placesTitle?: string
}

export const FEATURES: Feature[] = [
  {
    slug: "new-year",
    label: "お正月・年末年始",
    title: "新宿のお正月・年末年始イベント｜カウントダウン・営業時間",
    description:
      "新宿の年末年始・お正月の過ごし方をまとめて紹介。大晦日のカウントダウンイベント、新春の公演・振る舞い酒、百貨店・商業施設の年末年始の営業時間や休館情報を日程順に掲載しています。",
    lead: "元日は百貨店・商業施設の多くが休業します。お出かけ前に営業時間・休館の情報もあわせてご確認ください。",
    match:
      /正月|新年|元旦|元日|年末年始|カウントダウン|ニューイヤー|NEW YEAR|新春|年越し|大晦日|初日の出/i,
  },
  {
    slug: "hatsumode",
    label: "初詣",
    title: "新宿の初詣スポット｜神社・お寺の場所と最寄り駅",
    description:
      "新宿で初詣に行ける神社・お寺をまとめて紹介。花園神社、穴八幡宮、神楽坂の赤城神社・善國寺、西新宿の熊野神社など、それぞれの特徴と最寄り駅・アクセスを掲載しています。",
    lead: "新宿駅から歩ける神社から、早稲田・神楽坂・四谷の社寺まで、新宿区内の初詣先を紹介します。参拝時間・祈祷の受付は各社寺の公式情報をご確認ください。",
    match: /初詣|年頭祈祷|七福神|一陽来復/,
    // 祈祷などの案内は11月ごろに公開され、年明けまで有効
    undatedDays: 90,
    season: { from: "12-01", to: "02-03" },
    placeIds: [
      "hanazono-jinja",
      "ana-hachimangu",
      "juniso-kumano-jinja",
      "akagi-jinja",
      "zenkokuji",
      "kaichu-inari",
      "suga-jinja",
      "inari-kiou-jinja",
      "taisoji",
    ],
    placesTitle: "新宿で初詣に行ける神社・お寺",
  },
  {
    slug: "fukubukuro",
    label: "福袋・初売り",
    title: "新宿の福袋・初売り情報｜百貨店・商業施設の販売日",
    description:
      "新宿の百貨店・商業施設の福袋・初売り情報をまとめて紹介。京王百貨店・小田急百貨店・新宿高島屋・ルミネエスト新宿などの販売開始日や応募期間、年始の営業時間を掲載しています。",
    lead: "初売りの日は施設ごとに異なり、福袋には事前応募・抽選制のものもあります。販売日と応募期間を確認してお出かけください。",
    match: /福袋|夢袋|初売り|初商|ニューイヤーキット|新春.*セール/,
    // 百貨店・商業施設の年末年始の営業時間まとめ(初売り日を含む)
    contentIds: [1080],
    placeIds: [
      "isetan-shinjuku",
      "takashimaya-shinjuku",
      "keio-shinjuku",
      "odakyu-shinjuku",
      "lumine-est",
      "lumine-shinjuku",
      "newoman-shinjuku",
    ],
    placesTitle: "新宿の百貨店・商業施設",
  },
  {
    slug: "strawberry",
    label: "いちごスイーツ",
    title: "新宿のいちごスイーツ・いちごビュッフェ・アフタヌーンティー",
    description:
      "新宿で楽しめるいちごビュッフェ・アフタヌーンティー・期間限定スイーツをまとめて紹介。ホテルのストロベリーブッフェやフルーツパーラーの苺フェアの開催期間を一覧で比較できます。",
    lead: "ホテルのブッフェからフルーツパーラーの限定メニューまで、いちごの催しを開催日順に並べています。",
    match: /いちご|イチゴ|苺|ストロベリー/,
  },
  {
    slug: "valentine",
    label: "バレンタイン",
    title: "新宿のバレンタイン・チョコレート催事情報",
    description:
      "新宿のバレンタイン催事・チョコレートイベントをまとめて紹介。伊勢丹新宿店のサロン・デュ・ショコラや京王百貨店のバレンタイン催事、ホテルの限定メニューの開催期間・会場を掲載しています。",
    lead: "百貨店のチョコレート催事は1月中旬から始まるものもあります。会期と会場をまとめて確認できます。",
    match: /バレンタイン|ショコラ(?!ティエ)|チョコレート|チョコ”/,
    placeIds: ["isetan-shinjuku", "keio-shinjuku", "takashimaya-shinjuku"],
    placesTitle: "新宿の百貨店",
  },
  {
    slug: "hotel-buffet",
    label: "ビュッフェ・アフタヌーンティー",
    title: "新宿のホテルビュッフェ・アフタヌーンティー情報",
    description:
      "新宿のホテルで開催中・開催予定のビュッフェ(ブッフェ)・アフタヌーンティーをまとめて紹介。京王プラザホテル・新宿プリンスホテル・ヒルトン東京などの季節のフェアの開催期間を一覧で掲載しています。",
    lead: "季節ごとに内容が変わるホテルのビュッフェ・アフタヌーンティーを開催日順に並べています。",
    match: /ビュッフェ|ブッフェ|アフタヌーンティー/,
    // 店名「アフタヌーンティー・ラブアンドテーブル」など
    exclude: /アフタヌーンティー・/,
    placeIds: [
      "keio-plaza-hotel",
      "shinjuku-prince-hotel",
      "hilton-tokyo",
      "hyatt-regency-tokyo",
      "bellustar-tokyo",
    ],
    placesTitle: "新宿のホテル",
  },
  {
    slug: "rakugo",
    label: "落語・寄席",
    title: "新宿の落語・寄席情報｜末廣亭・紀伊國屋寄席の公演",
    description:
      "新宿で落語・寄席・お笑いを楽しめる公演をまとめて紹介。新宿末廣亭の興行、紀伊國屋ホールの紀伊國屋寄席、地域の落語会の開催日・会場を掲載しています。",
    lead: "定席の新宿末廣亭から、紀伊國屋ホールや地域の会場で開かれる落語会まで紹介します。",
    match: /落語|寄席|末廣亭|末広亭|講談|漫才|お笑い/,
    placeIds: ["suehirotei", "kinokuniya-hall", "lumine-the-yoshimoto"],
    placesTitle: "落語・お笑いを楽しめる会場",
  },
  {
    slug: "christmas",
    label: "クリスマス",
    title: "新宿のクリスマスイベント・ケーキ・ディナー情報",
    description:
      "新宿のクリスマスイベントをまとめて紹介。クリスマスマーケットやツリー・イルミネーション、百貨店のクリスマスケーキ・ギフト、ホテルのディナーの開催期間・会場を掲載しています。",
    lead: "街のツリーやマーケットから、百貨店のケーキ、ホテルのディナーまで、クリスマスの催しを紹介します。",
    match: /クリスマス|Christmas/i,
    // 閉店のお知らせ(企画名にクリスマスを含むだけ)
    exclude: /閉店/,
  },
]

export const getFeature = (slug: string): Feature | undefined =>
  FEATURES.find((feature) => feature.slug === slug)

const matches = (feature: Feature, content: Content): boolean =>
  !!feature.contentIds?.includes(content.id) ||
  (feature.match.test(content.title) && !feature.exclude?.test(content.title))

// 終了日が分からない記事は、公開日・開始日の遅い方からこの日数だけ現在の情報として扱う
const UNDATED_DAYS = 45

const isCurrent = (
  content: Content,
  today: string,
  undatedDays = UNDATED_DAYS
): boolean => {
  if (content.end_at) return content.end_at >= today
  const base = [content.start_at, content.published_at]
    .filter((date) => date != null)
    .sort()
    .at(-1)!
  // 終了日のないイベントは開始日のみの開催
  return content.type === "event" && content.start_at
    ? content.start_at >= today
    : addDays(base.slice(0, 10), undatedDays) >= today
}

// current: 開催中・開催予定(開始日順、日付なしは後ろ) / past: 過去の情報(新しい順)
export const getFeatureContents = (feature: Feature, now = new Date()) => {
  const today = jstDateString(now)
  const items = contents.filter((content) => matches(feature, content))
  const start = (content: Content) => content.start_at ?? "9999"
  const date = (content: Content) => content.start_at ?? content.published_at
  return {
    current: items
      .filter((content) => isCurrent(content, today, feature.undatedDays))
      .sort((a, b) => start(a).localeCompare(start(b))),
    past: items
      .filter((content) => !isCurrent(content, today, feature.undatedDays))
      .sort((a, b) => date(b).localeCompare(date(a))),
  }
}

export const getFeaturePlaces = (feature: Feature): Place[] =>
  (feature.placeIds ?? []).flatMap(
    (id) => places.find((place) => place.id === id) ?? []
  )

const isInSeason = ({ season }: Feature, now: Date): boolean => {
  if (!season) return false
  const day = jstDateString(now).slice(5)
  const { from, to } = season
  return from <= to ? from <= day && day <= to : from <= day || day <= to
}

// 現在の情報がある、または時期中の特集。時期外れの特集への導線を各ページに出さないために使う
export const getActiveFeatures = (now = new Date()): Feature[] =>
  FEATURES.filter(
    (feature) =>
      isInSeason(feature, now) ||
      getFeatureContents(feature, now).current.length > 0
  )

export const getFeaturesOfContent = (content: Content): Feature[] =>
  FEATURES.filter((feature) => matches(feature, content))
