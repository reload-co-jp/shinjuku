import {
  Area,
  AREAS,
  CATEGORIES,
  CATEGORY_DESCRIPTIONS,
  CATEGORY_TITLES,
  Category,
  PLACE_TYPES,
  PlaceType,
  Theme,
} from "./types"
import { Locale } from "./i18n-config"

export * from "./i18n-config"

// 現在は日本語のみ
export const getLocale = async (): Promise<Locale> => "ja"

const ja = {
  siteName: "新宿ライブ",
  siteDescription:
    "新宿エリアのイベント・新店舗・閉店・セール・POP UP・公演・展示・地域ニュースを届ける新宿地域メディア",
  nav: {
    latest: "最新情報",
    events: "イベント",
    today: "今日",
    thisWeek: "今週",
    weekend: "今週末",
    nextWeek: "来週",
    thisMonth: "今月",
    festival: "祭り・季節行事",
    performance: "公演・ステージ",
    theater: "演劇",
    concert: "ライブ",
    newOpening: "新店舗",
    closing: "閉店",
    sale: "セール",
    popup: "POP UP",
    collab: "コラボ",
    exhibition: "展示・アート",
    illumination: "イルミネーション",
    places: "施設",
    spots: "スポット",
    areas: "エリア",
    news: "ニュース",
    guide: "紹介記事",
  },
  breadcrumbLabel: "パンくずリスト",
  home: {
    title:
      "新宿のイベント情報【毎日更新】今日・今週末の予定と新店舗・地域ニュース｜新宿ライブ",
    description:
      "新宿で今日・今週末・今月に開催されるイベントを毎日更新。新宿御苑・花園神社の行事、歌舞伎町・西新宿の劇場公演やライブ、百貨店のPOP UP・セール、イルミネーション、新店舗・地域ニュースまで新宿の今がわかる地域メディア。",
    heading: "新宿のイベント・公演・POP UP・新店舗・地域ニュース",
    today: "今日の新宿",
    thisWeek: "今週の新宿",
    weekend: "今週末の新宿イベント",
    newOpening: "新宿の新店舗",
    sale: "現在開催中のセール",
    latest: "新宿の最新情報",
    places: "施設から探す",
    areas: "エリアから探す",
    hero: "新宿の今を、つかまえる。",
    todayLead: "新宿で、今日なにする？",
    featured: "注目記事",
    weekendLead: "週末に出かけたい、写真で選ぶイベント",
    newOpeningLead: "新しくオープンした店舗・施設",
    latestLead: "街の動きを新着順で",
    byCategory: "カテゴリーから読む",
    viewAll: "すべて見る",
  },
  search: {
    label: "サイト内検索",
    placeholder: "記事・スポットを検索",
    submit: "検索",
    title: "検索結果",
    count: "{n}件",
    empty: "該当する記事・スポットはありません。",
    places: "スポット・施設",
    contents: "記事",
  },
  interstitial: { label: "広告", close: "閉じる", top: "トップへ" },
  footer: {
    about: "サイトについて",
    aboutText:
      "新宿ライブ（SHINJUKU JOURNAL）は、新宿エリアのイベント・公演・POP UP・新店舗・地域ニュースを毎日更新で届ける地域メディアです。",
    operator: "運営者",
    operatorName: "株式会社リロード",
    contact: "お問い合わせ",
    contactText: "運営会社サイトよりご連絡ください",
    credits: "写真クレジット",
  },
  credits: {
    title: "写真クレジット｜新宿ライブ",
    heading: "写真クレジット",
    description:
      "新宿ライブの施設・スポットページで使用している写真の作者・ライセンス・出典の一覧です。",
    lead: "施設・スポットの写真は Wikimedia Commons などで自由ライセンスのもと公開されている作品を、各ライセンスの条件に従って使用しています。",
    photo: (author: string, license: string, subject?: string) =>
      `写真${subject ? `（${subject}）` : ""}: ${author}（${license}）`,
    source: "出典",
    license: "ライセンス",
  },
  carousel: {
    label: "開催中・近日開催のイベント",
    ongoing: "開催中",
    tomorrow: "明日から",
    dayAfter: "明後日から",
    today: "本日開催",
    endsToday: "本日まで",
    endsTomorrow: "明日まで",
    daysLeft: (days: number) => `あと${days}日`,
  },
  card: {
    held: (period: string) => `開催 ${period}`,
    published: (date: string) => `公開 ${date}`,
    empty: "現在情報はありません。",
  },
  imageAlt: (place: string, title: string) => `${place}の${title}`,
  themes: {
    free: {
      label: "無料イベント",
      title: "新宿の無料イベント・入場無料の催し",
      description:
        "新宿で開催中・開催予定の入場無料・参加無料のイベントをまとめています。イルミネーション・展示・マルシェ・地域の祭りなど、お金をかけずに新宿を楽しめる催しを開催日順に掲載。",
    },
    kids: {
      label: "子連れ・親子",
      title: "新宿の子連れ・親子で楽しめるイベント",
      description:
        "新宿で開催中・開催予定の子ども向け・親子向けイベントをまとめています。公園や商業施設のキッズ企画、体験・ワークショップなど、家族で楽しめる催しを開催日順に掲載。",
    },
    workshop: {
      label: "体験・ワークショップ",
      title: "新宿の体験・ワークショップイベント",
      description:
        "新宿で開催中・開催予定の体験イベント・ワークショップをまとめています。ものづくりや文化体験など、参加して楽しめる催しを開催日順に掲載。",
    },
    night: {
      label: "夜・ライトアップ",
      title: "夜の新宿イベント・イルミネーション情報",
      description:
        "新宿で開催中・開催予定の夜のイベント・イルミネーション・ライトアップ・夜公演をまとめています。新宿の夜の楽しみ方を開催日順に掲載。",
    },
  } satisfies Record<
    Theme,
    { label: string; title: string; description: string }
  >,
  hub: {
    byPeriod: "期間から探す",
    byGenre: "ジャンルから探す",
    byTheme: "テーマから探す",
    bySpot: "スポット・会場から探す",
    spotLink: (name: string) => `${name}のイベント`,
    periodTitle: (label: string, period: string) =>
      `${label}の新宿イベント｜${period}`,
    periodMetaTitle: (label: string) =>
      `${label}の新宿イベント情報【毎日更新】`,
    thisMonthTitle: (month: string) => `${month}の新宿イベント・公演・展示`,
    periodDescription: (period: string) =>
      `${period}に新宿で開催されるイベント・公演・ライブ・展示・POP UP・イルミネーション情報を一覧でまとめています。新宿御苑・新宿高島屋・新宿マルイなど施設別の開催情報も掲載。`,
    periodLead: (period: string, count: number, updated: string) =>
      `${period}に新宿で開催中・開催予定のイベント ${count}件（${updated}更新）`,
  },
  events: {
    title: (month: string) =>
      `新宿のイベント情報一覧【${month}最新】今日・今週末の開催スケジュール｜新宿ライブ`,
    description:
      "新宿で開催中・開催予定のイベントを開催日順に一覧で掲載。歌舞伎町・西新宿の劇場公演やライブ、美術館の展覧会、百貨店のPOP UP、イルミネーション、新宿御苑・花園神社の行事まで、今日・今週末・今月の予定や、東急歌舞伎町タワー・新宿高島屋・Zepp Shinjukuなどスポット別にも探せます。",
    heading: "新宿のイベント情報",
    lead: (count: number) => `新宿で開催中・開催予定のイベント ${count}件`,
    archive: "月別アーカイブ",
    schedule: "開催スケジュール",
    upcoming: "開催中・開催予定のイベント一覧",
    monthTitle: (month: string) =>
      `${month}の新宿イベント・公演・展示一覧｜新宿ライブ`,
    monthDescription: (month: string, count: number) =>
      `${month}に新宿で開催された・開催されるイベント${count}件の一覧。公演・ライブ、展示、POP UP、祭り・季節行事などの開催日・会場をまとめています。`,
    monthHeading: (month: string) => `${month}の新宿イベント`,
    monthLead: (month: string, count: number) =>
      `${month}に新宿で開催のイベント ${count}件`,
  },
  category: {
    description: (base: string, count: number) =>
      `${base}。掲載${count}件を開催日・公開日順に紹介。`,
  },
  content: {
    ended: "開催終了",
    published: (date: string) => `${date} 公開`,
    period: "開催期間",
    place: "場所",
    address: "住所",
    source: "情報源",
    placeLink: (place: string) => `${place}のイベント・施設情報を見る →`,
    categoryLink: (category: string) => `新宿の${category}情報一覧 →`,
    official: "公式情報を見る →",
    related: "関連する新宿の情報",
    endedNote:
      "このイベント・企画は終了しました。開催中・開催予定の情報はこちら",
    explore: "ほかの情報を探す",
    periodLink: (period: string) => `${period}のイベント`,
  },
  share: {
    heading: "この記事をシェア",
    copy: "URLをコピー",
    copied: "コピーしました",
    copyFailed: "コピーできませんでした",
  },
  place: {
    listTitle:
      "新宿の施設・スポット情報｜百貨店・劇場・美術館・ラーメン・居酒屋｜新宿ライブ",
    listDescription: (count: number) =>
      `新宿高島屋・伊勢丹新宿店などの百貨店、ルミネ・東急歌舞伎町タワーなどの商業施設、紀伊國屋ホール・TOHOシネマズなどの劇場・映画館、SOMPO美術館・草間彌生美術館などの美術館、新宿御苑・花園神社などの観光スポット、ラーメン・居酒屋・喫茶店などのグルメスポット、新宿ゴールデン街・思い出横丁まで、新宿の施設${count}件の住所・最寄り駅と開催中・今後のイベントをまとめています。`,
    listHeading: "新宿の施設・スポット",
    listLead: "施設ごとに開催中・今後のイベントや関連ニュースを掲載",
    typeTitle: (type: string) => `新宿の${type}一覧`,
    typeDescription: (type: string, count: number) =>
      `新宿エリアの${type}${count}件の住所・最寄り駅・アクセスと開催中・今後のイベントをまとめています。`,
    more: (type: string) => `${type}をすべて見る`,
    eventCount: (count: number) => `開催中・今後のイベント ${count}件`,
    // イベントのある施設は「施設名 イベント」、ない施設は「施設名 アクセス」の検索を狙う
    title: (name: string, type: string, area: string, count: number) =>
      count > 0
        ? `${name}のイベント情報・スケジュールとアクセス｜${area}の${type}｜新宿ライブ`
        : `${name}のアクセス・最寄り駅・営業時間｜${area}の${type}｜新宿ライブ`,
    heading: (name: string, count: number) =>
      count > 0
        ? `${name}のイベント情報・アクセス`
        : `${name}のアクセス・基本情報`,
    description: (
      name: string,
      area: string,
      count: number,
      station: string | null
    ) =>
      `${
        count > 0
          ? `${name}（${area}）で開催中・開催予定のイベント${count}件をまとめて掲載。`
          : `${name}（${area}）の住所・アクセス・営業時間と周辺スポットを紹介。`
      }${station ? `最寄り駅は${station}。` : ""}`,
    lead: (name: string, ongoing: number, upcoming: number, date: string) =>
      ongoing + upcoming > 0
        ? `${name}で開催中のイベント${ongoing}件・今後のイベント${upcoming}件（${date}更新）`
        : `${name}の住所・最寄り駅・周辺スポットを紹介（${date}更新）`,
    imageAlt: (name: string) => `${name}の外観`,
    address: "住所",
    hours: "営業時間",
    station: "最寄り駅",
    updated: "情報更新日",
    map: (name: string) => `${name}の地図`,
    googleMaps: "Googleマップで開く →",
    phone: "電話",
    official: "公式サイト →",
    ongoing: (name: string) => `${name}で開催中のイベント`,
    upcoming: (name: string) => `${name}の今後のイベント`,
    others: (name: string) => `${name}の関連ニュース・過去のイベント`,
    otherPlaces: (type: string) => `近くの${type}`,
    access: (name: string) => `${name}へのアクセス・最寄り駅`,
    stationWalk: (station: string, minutes: number) =>
      `${station}駅から徒歩約${minutes}分`,
    stationLabel: (station: string, minutes: number) =>
      `${station}駅 徒歩約${minutes}分`,
    distance: (meters: number) =>
      meters < 50
        ? "すぐ近く"
        : meters < 1000
          ? `約${Math.round(meters / 10) * 10}m`
          : `約${(meters / 1000).toFixed(1)}km`,
    accessNote:
      "徒歩時間は直線距離から算出した目安です。出口や経路により異なるため、公式サイトのアクセス案内もご確認ください。",
    nearby: (name: string) => `${name}周辺のスポット`,
    nearbyGourmet: (name: string) => `${name}周辺のグルメ・飲食店`,
    nearbyEvents: (name: string) => `${name}周辺で開催中・開催予定のイベント`,
    parent: (name: string) => `${name}がある施設`,
    children: (name: string) => `${name}の館内施設`,
    faq: (name: string) => `${name}のよくある質問`,
    faqAddress: (name: string) => `${name}の住所は？`,
    faqStation: (name: string) => `${name}の最寄り駅は？`,
    faqStationAnswer: (name: string, stations: string) =>
      `${name}の最寄り駅は${stations}です（徒歩時間は直線距離からの目安）。`,
    faqHours: (name: string) => `${name}の営業時間は？`,
    faqHoursAnswer: (hours: string | null) =>
      hours
        ? `${hours}。最新の情報は公式サイトでご確認ください。`
        : "営業時間・開館時間は施設や催しにより異なります。公式サイトでご確認ください。",
    faqEvents: (name: string) => `${name}で今やっているイベントは？`,
    faqEventsAnswer: (name: string, titles: string[], date: string) =>
      titles.length > 0
        ? `${date}時点で${name}では「${titles.join("」「")}」などが開催中・開催予定です。`
        : `${date}時点で${name}で開催中・開催予定のイベント情報は掲載していません。新しい情報が入り次第このページに掲載します。`,
  },
  categories: CATEGORIES as Record<Category, string>,
  categoryTitles: CATEGORY_TITLES,
  categoryDescriptions: CATEGORY_DESCRIPTIONS,
  placeTypes: PLACE_TYPES as Record<PlaceType, string>,
  areas: AREAS as Record<Area, string>,
  feature: {
    heading: "特集",
    listTitle: "新宿の季節・テーマ別特集",
    listDescription:
      "お正月・初詣・福袋、いちごスイーツ、バレンタイン、クリスマスなどの季節の催しから、ホテルのビュッフェ、落語・寄席まで、新宿の情報をテーマ別にまとめています。",
    byFeature: "特集から探す",
    name: "内容",
    schedule: (label: string) => `${label}の日程一覧`,
    current: (label: string) => `${label}の最新情報`,
    past: (label: string) => `${label}の過去の情報`,
    count: (count: number, updated: string) =>
      `開催中・開催予定などの最新情報 ${count}件（${updated}更新）`,
    offSeason: (label: string, updated: string) =>
      `${updated}時点で${label}の開催中・開催予定の情報はありません。新しい情報が入り次第掲載します。`,
    link: (label: string) => `新宿の${label}特集 →`,
  },
  pick: {
    toc: "目次",
    updated: (date: string) => `${date}更新`,
    heading: "編集部のおすすめ",
  },
  story: {
    heading: "読みもの",
    place: (name: string) => `${name}のスポット情報 →`,
    related: "関連イベント",
  },
  guide: {
    heading: "目的別ガイド",
    listTitle: "新宿の目的別ガイド｜韓国料理・焼肉・昼飲み・深夜営業・個室",
    listDescription:
      "新宿の店・スポットを料理や目的別に紹介。韓国料理・焼肉・イタリアン・海鮮などのジャンル別、昼飲み・深夜営業・朝食・個室・食べ放題などの目的別に、営業時間とあわせてまとめています。",
    byGuide: "目的から探す",
    count: (count: number) => `${count}件`,
    checked: (count: number, date: string) =>
      `掲載${count}件（情報更新日 ${date}）。営業時間・定休日は変わることがあるため、最新の情報は各店・施設にご確認ください。`,
    hours: "営業時間・定休日の一覧",
    shop: "店名",
    spots: (label: string) => `${label}の紹介`,
    link: (label: string) => `${label}のガイド`,
    imageAlt: (subject: string) => `${subject}のイメージ写真`,
    imageSubject: (subject: string) => `${subject}のイメージ`,
  },
  station: {
    byStation: "駅から探す",
    label: (name: string) => `${name}駅`,
    // 飲食店の掲載がない駅では「グルメ」を名乗らない
    title: (name: string, gourmet: boolean) =>
      `${name}駅周辺のスポット${gourmet ? "・グルメ" : ""}・イベント`,
    description: (name: string, names: string[], gourmet: boolean) =>
      `${name}駅から徒歩約10分圏内のスポット${gourmet ? "・飲食店" : ""}・イベントを紹介。${names.join("、")}など、駅から近い順にまとめています。`,
    lead: (name: string, lines: string, spots: number, gourmet: number) =>
      `${name}駅（${lines}）から徒歩約10分圏内の${[
        spots > 0 && `スポット${spots}件`,
        gourmet > 0 && `飲食店${gourmet}件`,
      ]
        .filter(Boolean)
        .join("・")}を、駅から近い順に紹介します。`,
    spots: (name: string) => `${name}駅周辺のスポット・施設`,
    gourmet: (name: string) => `${name}駅周辺のグルメ・飲食店`,
    events: (name: string) => `${name}駅周辺で開催中・開催予定のイベント`,
  },
  gourmet: {
    byArea: "エリアのグルメから探す",
    label: (area: string) => `${area}のグルメ`,
    crumb: "グルメ",
    title: (area: string) => `${area}のグルメ・飲食店`,
    description: (area: string, count: number, genres: string[]) =>
      `${area}エリアの飲食店${count}件を、${genres.join("・")}のジャンル別に紹介。各店の名物と最寄り駅からの徒歩時間をまとめています。`,
    byGenre: (area: string) => `${area}の店が載っているガイド`,
    guide: (label: string, count: number) => `${label}（${count}件）`,
    section: (area: string, genre: string) => `${area}の${genre}`,
  },
  opening: {
    title: (area: string) => `${area}の新店舗・新規オープン情報`,
    description: (area: string, count: number) =>
      `${area}エリアに新しくオープンした・オープン予定の店舗や施設${count}件を、オープン日の新しい順に掲載。飲食店・カフェ・ショップなどの開店情報をまとめています。`,
    updated: (date: string) => `${date}更新`,
    link: (area: string) => `${area}の新店舗`,
    byArea: "エリア別の新店舗",
    otherAreas: "ほかのエリアの新店舗",
  },
  area: {
    title: (area: string) => `${area}のイベント・新店舗・地域ニュース`,
    description: (area: string, count: number) =>
      `${area}エリアのイベント・新店舗・地域ニュースなど${count}件を公開日順に掲載。`,
    link: (area: string) => `${area}エリアの情報一覧 →`,
    spots: (area: string) => `${area}のスポット・施設`,
    listTitle: "エリアから探す｜新宿周辺のイベント・新店舗・ニュース",
    listHeading: "エリアから探す",
    listDescription:
      "新宿駅周辺・西新宿・歌舞伎町・新宿三丁目・新大久保・高田馬場・神楽坂など新宿区のエリア別に、イベント・新店舗・地域ニュースをまとめています。",
  },
}

type Dictionary = typeof ja

export const DICTIONARIES: Record<Locale, Dictionary> = { ja }

export const getDictionary = async () => {
  const locale = await getLocale()
  return { locale, t: DICTIONARIES[locale] }
}
