import { getContent } from "./data"
import type { Content } from "./types"

// 編集部が記事を選んで紹介するおすすめ記事。特集(lib/features.ts)の自動収集とは別に、
// その年の催しから手で選ぶため、slug・タイトルに年(シーズン)を入れる
export type PickItem = {
  id: number
  // 編集部のひとこと(記事の要約とは別に、選んだ理由や楽しみ方を書く)
  comment: string
}

export type PickSection = {
  title: string
  lead?: string
  items: PickItem[]
}

export type Pick = {
  slug: string
  // 親の特集。URL は /feature/{feature}/{slug}/
  feature: string
  label: string
  title: string
  description: string
  lead: string
  published_at: string
  updated_at: string
  sections: PickSection[]
}

export const PICKS: Pick[] = [
  {
    slug: "2026-2027",
    feature: "new-year",
    label: "年末年始のおすすめイベント 2026-2027",
    title:
      "新宿 年末年始のおすすめイベント2026-2027｜カウントダウン・お正月行事・初売り",
    description:
      "2026年末から2027年のお正月に新宿で楽しめるおすすめイベントを編集部が厳選。大晦日のカウントダウン、元日の獅子舞・振舞酒、三が日の神社、百貨店の初売り・福袋、冬休みに行ける展示・イルミネーションを紹介します。",
    lead: "大晦日のカウントダウンから三が日のお正月行事、初売り、冬休みに行ける展示まで、新宿の年末年始におすすめの催しを編集部が選びました。元日は百貨店・商業施設の多くが休業するため、お出かけ前に営業時間もご確認ください。",
    published_at: "2026-12-27",
    updated_at: "2026-12-27",
    sections: [
      {
        title: "大晦日のカウントダウン",
        lead: "12月31日の夜は、歌舞伎町のエンタメ施設からホテルのバー、ライブハウスまで、新宿の各所で年越しイベントが開かれます。",
        items: [
          {
            id: 1016,
            comment:
              "クラブ、横丁、ゲームセンター、劇場など、館内の各施設がそれぞれ年越しイベントを開きます。年越しそばを食べてから、別のフロアでカウントダウンを迎えることもできます。",
          },
          {
            id: 798,
            comment:
              "ZEROTOKYO恒例の年越しパーティー。今年はスコットランドの人気DJ、Denis Sultaがメインアクトです。踊りながら新年を迎えたい人に。",
          },
          {
            id: 812,
            comment:
              "45階のバーから新宿の夜景を見下ろしながら、シャンパーニュで乾杯します。特別な年越しにしたい人向けです。1月3日まで年末年始限定のディナーもあります。",
          },
          {
            id: 1211,
            comment:
              "西新宿のヒルトン東京で、2つのバーが同時にカウントダウンを開きます。ジャズとマジックを座って楽しむか、DJとライブで盛り上がるかを選べます。",
          },
          {
            id: 1081,
            comment:
              "開店50周年を迎えた新宿LOFTで、大森靖子さんのカウントダウンライブがあります。年越しはライブハウスで、という人に。",
          },
          {
            id: 921,
            comment:
              "新宿駅東南口のサナギ新宿で、モンスターストライクのカウントダウンが開かれます。会場に行けなくてもYouTubeの生配信で見られます。",
          },
        ],
      },
      {
        title: "年の瀬の寄席・ライブ",
        items: [
          {
            id: 549,
            comment:
              "末廣亭の年末の特別興行、余一会。昼は扇遊・正朝、夜はさん喬・権太楼の二人会で、それぞれ対談もあります。",
          },
          {
            id: 575,
            comment:
              "50周年の新宿LOFTが2つのステージで開く年末恒例の感謝祭。若手を中心に14組が出演し、新しいバンドに出会えます。",
          },
        ],
      },
      {
        title: "元日・三が日のお正月行事",
        lead: "新宿の神社やホテル、百貨店で、お正月らしい行事があります。",
        items: [
          {
            id: 1226,
            comment:
              "歌舞伎町の稲荷鬼王神社では、三が日だけ社殿の扉が開き、干支のご神像を外から拝めます。元日の午前0時から5時までも拝観できるので、年越しのあとの初詣にもどうぞ。",
          },
          {
            id: 1374,
            comment:
              "1月3日に獅子舞が館内を練り歩きます。屋上のこども忍者道場やキャラクターの撮影会もあり、初売りの買い物に子ども連れで行くときにおすすめです。",
          },
          {
            id: 1228,
            comment:
              "元日に獅子舞の演舞と、振袖姿のスタッフによる振舞酒があります。宿泊者向けの催しなので、新宿で年越しの宿をとる人に。",
          },
        ],
      },
      {
        title: "初売り・福袋",
        lead: "伊勢丹・京王・小田急は1月2日、新宿高島屋は1月3日が初売りです。",
        items: [
          {
            id: 1127,
            comment:
              "京王百貨店の福袋は1月2日から。応募制の福袋は1月5日まで受け付けています。",
          },
          {
            id: 1120,
            comment:
              "小田急百貨店の化粧品売場に、デパコスブランドの新春限定キットが並びます。数量限定なので、目当てがあれば初日に。",
          },
          {
            id: 961,
            comment:
              "開店30周年の新宿高島屋が、年末から1月5日まで記念価格のセールを開きます。年内に冬物をそろえたい人にも。",
          },
          {
            id: 1270,
            comment:
              "伊勢丹の催物場に、ディズニー・ピクサー・マーベル・スター・ウォーズの商品が3,000点以上集まります。新宿限定のトートバッグもあります。",
          },
        ],
      },
      {
        title: "お年賀・お正月の味",
        items: [
          {
            id: 974,
            comment:
              "とらやの干支羊羹や干支柄の鳩サブレーなど、未年のパッケージ菓子がそろいます。帰省や年始の挨拶の手土産選びに。",
          },
          {
            id: 775,
            comment:
              "干支の置物や祝箸、花びら餅など、お正月の支度に使えるものを売場ごとに紹介しています。",
          },
          {
            id: 1214,
            comment:
              "新年限定の苺のパフェやプリン・ア・ラ・モードが登場します。初売りの買い物の休憩に。",
          },
        ],
      },
      {
        title: "冬休みに行ける展示・イルミネーション",
        lead: "年末年始も開いている展示や、1月まで続くイルミネーションです。開館日は各会場でご確認ください。",
        items: [
          {
            id: 134,
            comment:
              "新宿会場だけで開かれる『呪術廻戦』の完結展。続編『呪術廻戦≡』の内容も扱います。1月25日まで。",
          },
          {
            id: 217,
            comment:
              "馬場・猪木の時代から現在までのプロレスの歴史をたどる展示で、入場は無料です。現役選手が日替わりで登場するイベントもあります。1月4日まで。",
          },
          {
            id: 1244,
            comment:
              "『鉄腕アトム』『ブラック・ジャック』などの版画を展示します。1月4日には手塚治虫の弟子、小林準治さんのサイン会があります。",
          },
          {
            id: 69,
            comment:
              "ナイアガラの滝のライトアップや光の動物たちを、高層ビルの夜景とあわせて楽しめます。1月11日まで。",
          },
          {
            id: 415,
            comment:
              "伊勢丹本館の屋上で約8万球が灯ります。初売りの帰りに立ち寄れます。2月7日まで。",
          },
        ],
      },
      {
        title: "お出かけ前に",
        items: [
          {
            id: 1080,
            comment:
              "新宿駅周辺の百貨店・商業施設の年末年始の営業時間を一覧にしています。元日休業や時短営業の施設が多いので、出かける前に確認を。",
          },
          {
            id: 1078,
            comment:
              "年末年始に診療している新宿区内の医療機関や、休日診療の案内です。",
          },
        ],
      },
    ],
  },
]

export const getPick = (feature: string, slug: string): Pick | undefined =>
  PICKS.find((pick) => pick.feature === feature && pick.slug === slug)

export const getPicksOfFeature = (feature: string): Pick[] =>
  PICKS.filter((pick) => pick.feature === feature)

export const pickPath = ({ feature, slug }: Pick): string =>
  `/feature/${feature}/${slug}/`

// 統合などで記事が消えていても、残っている記事だけで表示できるようにする
export const getPickSections = (
  pick: Pick
): (PickSection & { entries: { content: Content; comment: string }[] })[] =>
  pick.sections
    .map((section) => ({
      ...section,
      entries: section.items.flatMap(({ id, comment }) => {
        const content = getContent(id)
        return content ? [{ content, comment }] : []
      }),
    }))
    .filter((section) => section.entries.length > 0)
