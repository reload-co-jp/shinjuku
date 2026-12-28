import guideImages from "@/data/guide-images.json"
import { places } from "./data"
import { GOURMET_PLACE_TYPES, ImageCredit, Place, PlaceType } from "./types"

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

// 朝9時台までに開く曜日がある(24時間営業を含む)
export const opensEarly = ({ opening_hours }: Place): boolean =>
  parseHours(opening_hours).some(({ open }) => open < 10)

const isGourmet = ({ type }: Place) => GOURMET_PLACE_TYPES.includes(type)

// 店名か説明文に料理名などを含む飲食店(アジア映画の映画館などは含めない)
const mentions = (place: Place, pattern: RegExp): boolean =>
  isGourmet(place) && pattern.test(place.name + place.description)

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
    slug: "malatang",
    label: "麻辣湯",
    title: "新宿の麻辣湯（マーラータン）｜新大久保・高田馬場・早稲田の店一覧",
    description:
      "新大久保・高田馬場・早稲田を中心に、新宿区の麻辣湯（マーラータン）の店を紹介。具材の種類やスープの特徴、中国式・韓国式の違いと、営業時間・定休日を一覧で比較できます。",
    lead: "春雨や麺、肉、野菜などの具材を自分で選び、しびれる辛さのスープで煮込んでもらう麻辣湯（マーラータン）。新宿区では新大久保と、留学生の多い高田馬場・早稲田に店が集まっています。具材を量り売りにする店が多く、辛さは段階で選べるのが一般的です。中国式の店のほか、韓国式の店や、汁なしの「麻辣拌」「麻辣香鍋」を出す店も含めて紹介します。",
    filter: ({ tags }) => tags?.includes("malatang") ?? false,
    hours: true,
  },
  {
    slug: "tonkatsu",
    label: "とんかつ",
    title: "新宿のとんかつの店｜老舗から深夜営業・カツカレーまで",
    description:
      "新宿・歌舞伎町・西新宿・四谷・神楽坂のとんかつ店を紹介。大正創業の老舗、とんかつ茶づけ、明け方まで営業する店など、各店の名物と営業時間・定休日を一覧で比較できます。",
    lead: "新宿駅周辺から四谷・神楽坂・新大久保まで、新宿区のとんかつ店を集めました。大正創業の老舗やチェーンの本店のほか、とんかつ茶づけ、カツカレー、そばとの御膳など、店ごとに食べ方の違いも楽しめます。昼と夜の間に休む店も多いため、営業時間をご確認ください。",
    filter: ({ tags }) => tags?.includes("tonkatsu") ?? false,
    hours: true,
  },
  {
    slug: "kissa",
    label: "純喫茶・レトロ喫茶",
    title: "新宿の純喫茶・レトロ喫茶｜昭和の老舗から名曲喫茶・ジャズ喫茶まで",
    description:
      "新宿の純喫茶・レトロな喫茶店を紹介。昭和創業の老舗、名曲喫茶、ジャズ喫茶、24時間営業の店まで、各店の特徴と営業時間・定休日を一覧で比較できます。",
    lead: "新宿駅の周辺と四谷から、昭和の雰囲気を残す喫茶店を集めました。クラシックの流れる名曲喫茶や、会話を控えて音楽を聴くジャズ喫茶もあります。喫煙の可否や年齢制限は店ごとに異なるため、来店前に各店へご確認ください。",
    filter: ({ tags }) => tags?.includes("kissa") ?? false,
    hours: true,
  },
  {
    slug: "korean",
    label: "韓国料理",
    title: "新大久保・新宿の韓国料理｜サムギョプサル・チキン・鍋の店一覧",
    description:
      "新大久保を中心に、歌舞伎町・新宿三丁目・高田馬場・神楽坂の韓国料理店を紹介。サムギョプサル、カンジャンケジャン、ナッコプセ、韓国チキンなど各店の名物と営業時間・定休日を一覧で比較できます。",
    lead: "コリアンタウンとして知られる新大久保を中心に、新宿区の韓国料理店を集めました。サムギョプサルや韓国チキンの定番から、釜山式の鍋「ナッコプセ」、カニのしょうゆ漬け「カンジャンケジャン」、市場風の屋台まで、店ごとに看板料理が異なります。朝まで営業する店や24時間営業の店もあるため、営業時間とあわせてご確認ください。",
    filter: (place) =>
      place.type !== "cafe" &&
      !place.tags &&
      mentions(place, /韓国|コリア|サムギョプサル|ナッコプセ/),
    hours: true,
  },
  {
    slug: "samgyeopsal",
    label: "サムギョプサル",
    title: "新大久保・新宿のサムギョプサル｜厚切り・生サム・食べ放題の店一覧",
    description:
      "新大久保・新宿・高田馬場のサムギョプサルの店を紹介。厚切りの豚肉、冷凍しない生サムギョプサル、チーズと合わせるメニュー、食べ放題など、各店の特徴と営業時間・定休日を一覧で比較できます。",
    lead: "豚バラ肉を鉄板や石板で焼き、葉物野菜に包んで食べるサムギョプサル。厚さや熟成、冷凍の有無、チーズなどの組み合わせに店ごとの違いがあります。新大久保を中心に、歌舞伎町・新宿駅周辺・高田馬場・神楽坂の店も含めて紹介します。",
    filter: (place) => mentions(place, /サムギョプサル|オギョプサル/),
    hours: true,
  },
  {
    slug: "yakiniku",
    label: "焼肉・ジンギスカン",
    title: "新宿の焼肉・ジンギスカン｜和牛・ホルモン・韓国焼肉の店一覧",
    description:
      "新宿・歌舞伎町・新大久保・高田馬場・神楽坂の焼肉店を紹介。A5ランクの和牛、熟成肉、ホルモン、韓国式焼肉、ジンギスカンまで、各店の看板メニューと営業時間・定休日を一覧で比較できます。",
    lead: "和牛の専門店から手頃な七輪焼肉、ホルモン、新大久保の韓国式焼肉、羊肉のジンギスカンまで、新宿区の焼肉店を集めました。個室や食べ放題の有無は、各店の紹介もあわせてご覧ください。",
    filter: (place) =>
      /焼肉|ホルモン/.test(place.name) ||
      mentions(
        place,
        /焼肉(店(?!が)|の店|チェーン|専門|と)|ジンギスカン|ホルモン酒場/
      ),
    hours: true,
  },
  {
    slug: "steak-hamburg",
    label: "ステーキ・肉料理",
    title: "新宿のステーキ・ハンバーグ・肉バル｜肉料理の店一覧",
    description:
      "新宿・西新宿・高田馬場・神楽坂のステーキ、ハンバーグ、ハンバーガー、肉バル、シュラスコの店を紹介。各店の看板の肉料理と営業時間・定休日を一覧で比較できます。",
    lead: "ステーキハウスや鉄板焼き、手ごねハンバーグ、ハンバーガー、肉バル、塊肉を切り分けるシュラスコまで、焼肉以外の肉料理が看板の店を集めました。",
    filter: (place) =>
      mentions(
        place,
        /ステーキ|ハンバーグ|ハンバーガー|肉バル|シュラスコ|熟成肉/
      ) &&
      // ステーキは品書きの一つで、看板は別の料理の店
      ![
        "jisaku-omoide",
        "brussels-kagurazaka",
        "agalico-shinjuku",
        "oluolu-nishishinjuku",
      ].includes(place.id),
    hours: true,
  },
  {
    slug: "italian",
    label: "イタリアン",
    title: "新宿のイタリアン｜窯焼きピザ・パスタ・ワインバルの店一覧",
    description:
      "新宿三丁目・歌舞伎町・西新宿・神楽坂・早稲田などのイタリアンを紹介。窯焼きピッツァ、生パスタ、ワインバル、リストランテまで、各店の名物と営業時間・定休日を一覧で比較できます。",
    lead: "手頃な窯焼きピッツァのバルから、コース料理のリストランテ、高層階の眺めを楽しめる店まで、新宿区のイタリアンを集めました。神楽坂や早稲田には、個人店や地方料理を出す店もあります。",
    filter: (place) => mentions(place, /イタリア(?!産)|ピッツァ|トラットリア/),
    hours: true,
  },
  {
    slug: "okonomiyaki-monja",
    label: "お好み焼き・もんじゃ",
    title: "新宿のお好み焼き・もんじゃ焼き｜広島風・大阪風・食べ放題の店一覧",
    description:
      "新宿・歌舞伎町・新宿三丁目・新宿御苑のお好み焼き、もんじゃ焼きの店を紹介。広島風・大阪風・京風の違いや食べ放題の有無、営業時間・定休日を一覧で比較できます。",
    lead: "広島風、大阪風、京風のお好み焼きと、だしにこだわるもんじゃ焼きの店を集めました。自分で焼く店と、焼き手が仕上げてくれる店があります。",
    filter: (place) => mentions(place, /お好み焼|もんじゃ|広島焼/),
    hours: true,
  },
  {
    slug: "curry",
    label: "カレー",
    title: "新宿のカレー｜老舗のカリー・インド料理・スープカレーの店一覧",
    description:
      "新宿・高田馬場・早稲田のカレーを食べられる店を紹介。新宿中村屋の純印度式カリー、ナンとカレーのインド料理、ビリヤニ、スープカレー、カツカレーまで、営業時間・定休日を一覧で比較できます。",
    lead: "1927年に純印度式カリーを売り出した新宿中村屋をはじめ、インド料理、ビリヤニ、スープカレー、カツカレー、酒場の牛すじカレーまで、カレーを食べられる店を集めました。ダルバートなどを出すネパール料理店は、ネパール料理のガイドで紹介しています。",
    filter: (place) =>
      !place.tags?.includes("nepal") &&
      // カレーは品書きの一つのタイ料理店
      place.id !== "suathai-sanchome" &&
      mentions(place, /カレー|カリー|ビリヤニ|インド料理/),
    hours: true,
  },
  {
    slug: "asian",
    label: "タイ・ベトナム・アジア料理",
    title: "新宿のタイ料理・ベトナム料理・アジア料理｜エスニックの店一覧",
    description:
      "新宿・歌舞伎町・新大久保・神楽坂のタイ料理、ベトナム料理、台湾料理、マレーシア料理、フィリピン料理などの店を紹介。各店の名物と営業時間・定休日を一覧で比較できます。",
    lead: "ガパオやトムヤムクンのタイ料理、牛肉のフォー、マレーシアの肉骨茶（バクテー）、台湾の夜市の料理やスイーツなど、アジア各地の味を出す店を集めました。韓国料理・中国料理・ネパール料理は、それぞれのガイドで紹介しています。",
    filter: (place) =>
      !place.tags &&
      mentions(
        place,
        /タイ料理|タイ人|ベトナム|マレーシア|フィリピン|アジア|台湾/
      ),
    hours: true,
  },
  {
    slug: "world-cuisine",
    label: "世界の料理",
    title: "新宿で食べる世界の料理｜トルコ・スペイン・ロシア・メキシコの店一覧",
    description:
      "新宿で世界各国の料理を食べられる店を紹介。トルコ、スペイン、ロシア、メキシコ、ウイグル、ベルギービール、ブルターニュのガレットなど、各店の名物と営業時間・定休日を一覧で比較できます。",
    lead: "ハラール対応のトルコ料理、1957年創業のロシア料理、パエリアやタパスのスペイン料理、タコスとテキーラのメキシコ料理など、新宿で味わえる各国の料理の店を集めました。",
    filter: (place) =>
      mentions(
        place,
        /トルコ|ウイグル|ロシア|スペイン|メキシコ|地中海|ハワイ|ブルターニュ|ベルギー/
      ),
    hours: true,
  },
  {
    slug: "seafood",
    label: "海鮮・寿司",
    title: "新宿の海鮮居酒屋・寿司・オイスターバー｜魚介がおいしい店一覧",
    description:
      "新宿・歌舞伎町・高田馬場・神楽坂の海鮮居酒屋、寿司、オイスターバーを紹介。豊洲直送の刺身、浜焼き、生牡蠣、北海道の海の幸など、各店の名物と営業時間・定休日を一覧で比較できます。",
    lead: "立ち呑みの刺身から、浜焼きの海鮮居酒屋、寿司、生牡蠣を食べ比べるオイスターバーまで、魚介を看板にする新宿区の店を集めました。仕入れによって品書きが変わる店も多いため、目当ての魚があるときは事前にご確認ください。",
    filter: ({ tags }) => tags?.includes("seafood") ?? false,
    hours: true,
  },
  {
    slug: "nihonshu",
    label: "日本酒・地酒",
    title: "新宿の日本酒・地酒がおいしい店｜神楽坂・新宿三丁目の居酒屋一覧",
    description:
      "新宿三丁目・思い出横丁・高田馬場・神楽坂の、日本酒や地酒にこだわる居酒屋・和食店を紹介。品ぞろえの特徴、合わせたい料理、営業時間・定休日を一覧で比較できます。",
    lead: "全国の地酒をそろえる老舗居酒屋、青森や越後など産地に絞った店、カップ酒の専門店、会席料理と合わせる個室の店まで、日本酒を目当てに行ける店を集めました。",
    filter: (place) =>
      mentions(place, /日本酒|地酒/) &&
      // 日本酒は品ぞろえの一つで、看板は別の店
      ![
        "sasuke-golden-gai",
        "yamasemi-kagurazaka",
        "hakubee-kabukicho",
        "homare-sanchome",
        "rakkomadoi-kagurazaka",
      ].includes(place.id),
    hours: true,
  },
  {
    slug: "private-room",
    label: "個室のある店",
    title: "新宿の個室のある居酒屋・レストラン｜宴会・会食・デート向き",
    description:
      "新宿・歌舞伎町・高田馬場・神楽坂の個室がある居酒屋・焼肉・和食の店を紹介。全席個室の店や完全個室の店を、名物料理と営業時間・定休日とあわせて一覧で比較できます。",
    lead: "宴会や会食、落ち着いて話したいときに使いやすい、個室のある店を集めました。個室の人数や利用条件、席料は店ごとに異なるため、予約時にご確認ください。",
    filter: (place) => mentions(place, /(?<!半)個室/),
    hours: true,
  },
  {
    slug: "tabehodai",
    label: "食べ放題",
    title: "新宿の食べ放題｜焼肉・しゃぶしゃぶ・韓国料理・中華の店一覧",
    description:
      "新宿・歌舞伎町・新大久保・高田馬場で食べ放題のある店を紹介。焼肉、しゃぶしゃぶ、サムギョプサル、火鍋、餃子、シュラスコ、お好み焼きなど、ジャンルと営業時間・定休日を一覧で比較できます。",
    lead: "焼肉やしゃぶしゃぶ、サムギョプサルのほか、寿司、火鍋、北京ダック、シュラスコ、お好み焼きまで、食べ放題のコースやプランがある店を集めました。料金や制限時間、実施する曜日は変わることがあるため、予約時にご確認ください。",
    filter: (place) => mentions(place, /食べ放題/),
    hours: true,
  },
  {
    slug: "takadanobaba-ramen",
    label: "高田馬場・早稲田のラーメン",
    title: "高田馬場・早稲田のラーメン店一覧｜営業時間・定休日",
    description:
      "学生街の高田馬場・早稲田のラーメン店を紹介。家系、博多とんこつ、煮干し、油そば、担々麺、ラム肉の麺まで、深夜営業や昼のみ営業の店も含めて営業時間・定休日を一覧で比較できます。",
    lead: "早稲田大学をはじめ学校が多く、ラーメン店が集まる高田馬場・早稲田。家系や博多ラーメン、油そば、担々麺まで幅広くそろいます。昼のみの営業や、昼と夜の間に休む店も多いため、営業時間をご確認ください。",
    filter: ({ type, area }) =>
      type === "ramen" && ["高田馬場", "早稲田"].includes(area),
    hours: true,
  },
  {
    slug: "morning",
    label: "朝食・モーニング",
    title: "新宿の朝食・モーニング｜朝から開いているカフェ・食堂",
    description:
      "新宿で朝9時台までに開くカフェ・喫茶店・食堂・そば・ラーメンの店を紹介。早朝から営業する店や24時間営業の店を、営業時間・定休日とあわせて一覧で比較できます。",
    lead: "朝9時台までに開く店と、24時間営業の店を集めました。干物の定食、立ち食いそば、喫茶店のコーヒー、ホテルの朝食ビュッフェなど、出勤前や夜行バスの到着後にも使えます。曜日によって開店時間が違う店もあるため、来店前にご確認ください。",
    filter: (place) => isGourmet(place) && opensEarly(place),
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

// 料理のイメージ写真(特定の店の写真ではない)。subject は写っている料理名
export type GuideImage = {
  file: string
  subject: string
  image_url: string
  image_credit: ImageCredit
}

export const getGuideImage = (slug: string): GuideImage | undefined =>
  (guideImages as Record<string, GuideImage>)[slug]

export const getGuidePlaces = (guide: Guide): Place[] =>
  places.filter(guide.filter)

export const getGuidesOfPlace = (place: Place): Guide[] =>
  GUIDES.filter((guide) => guide.filter(place))
