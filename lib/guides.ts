import { places } from "./data"
import { GOURMET_PLACE_TYPES, Place, PlaceType } from "./types"

type Hours = { open: number; close: number }

// 営業時間の表記(例: 平日16:00〜24:00、土日祝11:30〜翌1:00)から時間帯を取り出す。
// 単位は時。翌日の時刻は24を足す
export const parseHours = (text: string | null): Hours[] => {
  if (!text) return []
  if (text.includes("24時間")) return [{ open: 0, close: 48 }]
  return [
    ...text.matchAll(/(\d{1,2}):(\d{2})\s*[〜～]\s*(翌)?(\d{1,2}):(\d{2})/g),
  ].map(([, openHour, openMinute, next, closeHour, closeMinute]) => ({
    open: Number(openHour) + Number(openMinute) / 60,
    close: Number(closeHour) + Number(closeMinute) / 60 + (next ? 24 : 0),
  }))
}

// 14時までに開く曜日がある
export const opensByDay = ({ opening_hours }: Place): boolean =>
  parseHours(opening_hours).some(({ open }) => open <= 14)

// 翌1時以降まで営業する曜日がある
export const opensLate = ({ opening_hours }: Place): boolean =>
  parseHours(opening_hours).some(({ close }) => close >= 25)

const isGourmet = ({ type }: Place) => GOURMET_PLACE_TYPES.includes(type)

const RAINY_DAY_TYPES: PlaceType[] = [
  "museum",
  "cinema",
  "department_store",
  "facility",
  "theater",
]

// 季節によらない検索意図(例: 新宿 昼飲み)ごとの店・スポットのガイド。
// data/places.json の情報だけで構成し、施設を追加・更新すると自動で反映される
export type Guide = {
  slug: string
  label: string
  title: string
  description: string
  lead: string
  filter: (place: Place) => boolean
  // 営業時間・定休日の一覧表を出す
  hours?: boolean
}

export const GUIDES: Guide[] = [
  {
    slug: "omoide-yokocho",
    label: "思い出横丁の店一覧",
    title: "新宿 思い出横丁の店一覧｜営業時間・定休日・名物",
    description:
      "新宿西口・思い出横丁の飲食店を一覧で紹介。もつ焼き・焼鳥・寿司・そば・ラーメンまで、各店の名物と営業時間・定休日をまとめて比較できます。",
    lead: "新宿駅西口の線路沿いに小さな店が並ぶ思い出横丁。店ごとに名物と営業時間・定休日をまとめました。横丁の公式サイトの掲載情報をもとにしており、数年前の内容を含む場合があるため、来店前に各店へご確認ください。",
    filter: ({ within }) => within === "omoide-yokocho",
    hours: true,
  },
  {
    slug: "golden-gai",
    label: "ゴールデン街の店",
    title: "新宿ゴールデン街の店ガイド｜バー・居酒屋・ラーメン",
    description:
      "新宿ゴールデン街のバー・居酒屋・ラーメン店を紹介。レモンサワー専門のバーや島焼酎の酒場、煮干しラーメンなど、店ごとの特徴と名物をまとめています。",
    lead: "花園神社の隣に小さな酒場が集まるゴールデン街から、特徴のある店を紹介します。料金やチャージの有無は店ごとに異なるため、入店時にご確認ください。",
    filter: ({ within }) => within === "golden-gai",
  },
  {
    slug: "hirunomi",
    label: "昼飲み",
    title: "新宿で昼飲みできる店｜14時までに開く居酒屋・酒場",
    description:
      "新宿で昼飲みできる居酒屋・立ち飲み・酒場を紹介。朝から営業する店や14時までに開く店を、営業時間・定休日・名物とあわせて一覧で比較できます。",
    lead: "14時までに開く居酒屋・酒場を集めました。土日祝だけ昼から営業する店も含むため、曜日ごとの営業時間をご確認ください。",
    // BERG は種別がカフェだが、7時から開いてビールも出す
    filter: (place) =>
      place.id === "berg" || (place.type === "izakaya" && opensByDay(place)),
    hours: true,
  },
  {
    slug: "late-night",
    label: "深夜営業の店",
    title: "新宿の深夜営業の店｜終電後も開いている居酒屋・飲食店",
    description:
      "新宿で深夜1時以降も営業する居酒屋・ラーメン店・喫茶店を紹介。朝まで開いている店や24時間営業の店を、営業時間・定休日とあわせて一覧で比較できます。",
    lead: "深夜1時以降まで営業する店を集めました。ラストオーダーは閉店より早い場合があります。",
    filter: (place) => isGourmet(place) && opensLate(place),
    hours: true,
  },
  {
    slug: "yakitori-motsuyaki",
    label: "焼き鳥・もつ焼き",
    title: "新宿の焼き鳥・もつ焼きの店｜老舗から立ち寄りやすい酒場まで",
    description:
      "新宿の焼き鳥・もつ焼き・焼きとんの店を紹介。戦後から続く老舗や秘伝のタレの名店など、各店の名物と営業時間・定休日を一覧でまとめています。",
    lead: "炭火の焼き鳥・もつ焼き・焼きとんを味わえる新宿の店を紹介します。",
    filter: ({ type, name, description }) =>
      type === "izakaya" &&
      /焼鳥|焼き鳥|もつ焼|もつやき|焼きとん|串焼き/.test(name + description),
    hours: true,
  },
  {
    slug: "gachi-chuka",
    label: "ガチ中華",
    title: "新宿のガチ中華｜高田馬場・新大久保・歌舞伎町の本場の中国料理",
    description:
      "新宿・高田馬場・新大久保のガチ中華を紹介。四川の火鍋や麻辣湯、湖南料理、西安の刀削麺、中国東北の串焼き、羊料理まで、各店の名物と営業時間・定休日を一覧で比較できます。",
    lead: "日本人向けにアレンジしない、中国各地の本場の味を出す店を「ガチ中華」と呼びます。留学生の多い高田馬場・早稲田、新大久保、歌舞伎町を中心に、四川・湖南・西安・東北・内モンゴル・広東などの料理の店を集めました。入れ替わりや営業時間の変更が多いため、来店前に各店へご確認ください。",
    filter: ({ tags }) => tags?.includes("gachi-chuka") ?? false,
    hours: true,
  },
  {
    slug: "nepal",
    label: "ネパール料理",
    title: "新大久保のネパール料理｜ダルバート・モモを食べられる店一覧",
    description:
      "「リトル・カトマンズ」とも呼ばれる新大久保・大久保のネパール料理店を紹介。ダルバートやモモ、串焼きのセクワなど各店の名物と、営業時間・定休日を一覧で比較できます。",
    lead: "ネパール人の経営する食材店や食堂が集まり、「リトル・カトマンズ」とも呼ばれる新大久保・大久保。ダル(豆スープ)とバート(ごはん)にカレーや青菜炒め、アチャール(漬物)を添えた定食「ダルバート」と、スパイスの効いた蒸し餃子「モモ」が定番です。店によっては、ダルバートを「カナセット」「タカリセット」の名前で出しています。歌舞伎町と早稲田の店も含めて集めました。営業時間は変わることがあるため、来店前に各店へご確認ください。",
    filter: ({ tags }) => tags?.includes("nepal") ?? false,
    hours: true,
  },
  {
    slug: "shinise",
    label: "老舗グルメ",
    title: "新宿の老舗グルメ｜長く続く名店・喫茶店・居酒屋",
    description:
      "新宿で長く続く老舗の飲食店を紹介。天ぷら・とんかつ・カリー・洋食の名店から、名曲喫茶、戦後創業の居酒屋まで、創業年と名物をまとめています。",
    lead: "明治・大正・昭和から続く新宿の飲食店を、創業年や名物とともに紹介します。",
    filter: (place) =>
      isGourmet(place) &&
      place.type !== "yokocho" &&
      /創業|老舗|戦後から/.test(place.description) &&
      // 平成以降に創業した店
      !/(199|20\d)\d年創業/.test(place.description),
  },
  {
    slug: "rainy-day",
    label: "雨の日スポット",
    title: "雨の日の新宿で楽しめる屋内スポット｜美術館・映画館・商業施設",
    description:
      "雨の日でも新宿で楽しめる屋内スポットを紹介。美術館・博物館、映画館、百貨店・商業施設、劇場を最寄り駅からの徒歩時間とあわせてまとめています。",
    lead: "天気を気にせず過ごせる新宿の美術館・映画館・商業施設・劇場を種類別に紹介します。開館日は各施設の公式サイトでご確認ください。",
    filter: ({ type }) => RAINY_DAY_TYPES.includes(type),
  },
]

export const getGuide = (slug: string): Guide | undefined =>
  GUIDES.find((guide) => guide.slug === slug)

export const getGuidePlaces = (guide: Guide): Place[] =>
  places.filter(guide.filter)

export const getGuidesOfPlace = (place: Place): Guide[] =>
  GUIDES.filter((guide) => guide.filter(place))
