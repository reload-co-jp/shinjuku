import { getContent, getPlace } from "./data"
import type { Content } from "./types"

// 編集部が書く読みもの(聖地巡礼・街歩きなど)。催しの記事(data/contents.json)とは別に、
// 場所(data/places.json)と記事を手で選んで紹介する。URL は /story/{slug}/
export type StorySpot = {
  name: string
  // 掲載スポットがあれば場所ページへリンクする
  place?: string
  area: string
  // 作品のどの場面に関わる場所か
  scene: string
  text: string
}

export type StorySection = {
  title: string
  lead?: string
  spots: StorySpot[]
}

export type Story = {
  slug: string
  label: string
  title: string
  description: string
  lead: string[]
  published_at: string
  updated_at: string
  sections: StorySection[]
  // 関連する催しの記事
  related: number[]
  // 出かける前の注意など
  notes: string[]
}

export const STORIES: Story[] = [
  {
    slug: "city-hunter",
    label: "シティーハンターの聖地巡礼",
    title:
      "『シティーハンター』聖地巡礼ガイド｜新宿駅東口の伝言板・歌舞伎町・都庁",
    description:
      "『シティーハンター』の舞台・新宿の聖地巡礼ガイド。依頼の「XYZ」を書き込む新宿駅東口の伝言板、Netflix実写版のロケが行われた歌舞伎町のシネシティ広場やゴジラロード、靖国通り、都庁展望室など、作品ゆかりの場所を紹介します。",
    lead: [
      "北条司さんの漫画『シティーハンター』は、1985年から1991年まで「週刊少年ジャンプ」で連載され、1987年にはTVアニメの放送も始まりました。主人公の冴羽獠は新宿を拠点にする「スイーパー」。依頼人が新宿駅東口の伝言板に「XYZ」と書き込むと、仕事の依頼になるという設定です。",
      "2024年にはNetflixで鈴木亮平さん主演の実写映画が配信され、歌舞伎町をはじめ新宿各所でロケが行われました。2027年には続編『シティーハンター2』の配信も予定されています。作品ゆかりの場所を、新宿駅東口から歌舞伎町、西新宿の順に歩けるようにまとめました。",
    ],
    published_at: "2026-12-28",
    updated_at: "2026-12-28",
    sections: [
      {
        title: "新宿駅東口",
        lead: "巡礼の出発点は、作品の象徴である伝言板があった新宿駅東口です。",
        spots: [
          {
            name: "JR新宿駅東口の伝言板",
            area: "新宿駅東口",
            scene: "依頼人が「XYZ」と書き込む伝言板",
            text: "原作では、獠への依頼は新宿駅東口の伝言板に「XYZ」と書くのが合図でした。駅の伝言板そのものはすでに撤去されていますが、2019年の『劇場版シティーハンター＜新宿プライベート・アイズ＞』、2023年の『劇場版シティーハンター 天使の涙（エンジェルダスト）』の公開時には、プロモーションとして新宿駅の中央東口（2019年）や東改札の外（2023年）に期間限定で復活し、写真を撮るファンでにぎわいました。2026年3月の『シティーハンター2』制作発表の前にも、新宿駅に「XYZ」と書かれた伝言板のポスターが現れ、続編の予告ではないかと話題になりました。常設ではないため、今後の復活は公式の発表をチェックしてください。",
          },
        ],
      },
      {
        title: "歌舞伎町",
        lead: "Netflix実写版では、撮影の難しい歌舞伎町で、地元の商店街や新宿区、警察の協力を得て大規模なロケが行われました。",
        spots: [
          {
            name: "セントラルロード（ゴジラロード）",
            place: "toho-cinemas-shinjuku",
            area: "歌舞伎町",
            scene: "実写版で香が獠を捜して歩き回る場面",
            text: "靖国通りから歌舞伎町へ入るメインストリート。『シン・ゴジラ』公開時に「ゴジラロード」と名付けられ、突き当たりの新宿東宝ビルではTOHOシネマズ 新宿のテラスから「ゴジラヘッド」が顔を出しています。実写版では、兄の仇を討とうとする香が獠を捜してこの通りを歩くシーンが撮影されました。",
          },
          {
            name: "歌舞伎町シネシティ広場",
            place: "cinecity-hiroba",
            area: "歌舞伎町",
            scene: "実写版で香がくるみを捜して聞き込みをする場面",
            text: "東急歌舞伎町タワーと新宿東宝ビルに面した広場です。実写版では、香がコスプレイヤーのくるみを捜して聞き込みをするシーンや、TOHOシネマズ 新宿の前を走るシーンが撮影されました。広場は貸し切りにして400人以上のエキストラを入れ、街の日常の雰囲気を再現したそうです。2023年9月には、劇場版の公開にあわせて、獠の声を演じた神谷明さんのトークと、30人の「スイーパー」が街のごみを拾うコラボイベントもこの広場で開かれました。",
          },
        ],
      },
      {
        title: "靖国通り・新宿三丁目",
        spots: [
          {
            name: "靖国通り",
            area: "歌舞伎町",
            scene: "実写版で獠の赤いミニクーパーが走る場面",
            text: "歌舞伎町の南側を東西に走る大通りです。実写版では、獠が槇村を赤いミニクーパーの助手席に乗せて夜の新宿を走るシーンが撮影されました。ラストにもミニクーパーが新宿を走る場面があり、朝日がビルに当たる時間に合わせるため、夜明けのロケハンを何度も重ねたといいます。",
          },
          {
            name: "新宿ピカデリー",
            place: "shinjuku-piccadilly",
            area: "新宿三丁目",
            scene: "実写版の冒頭の空撮",
            text: "新宿三丁目のシネコンです。実写版の冒頭に流れる新宿の空撮には、この建物の屋上から撮った映像が使われています。",
          },
        ],
      },
      {
        title: "西新宿",
        spots: [
          {
            name: "東京都庁 展望室",
            place: "tocho-observatory",
            area: "西新宿",
            scene: "実写版で獠と冴子が夜に密会する場面",
            text: "実写版で、獠と刑事の野上冴子が夜に事務所で密会するシーンは、都庁の展望室で撮影されました。新宿西口の高層ビル街や都庁周辺の道路でもロケが行われています。展望室は無料で入れ、夜は新宿の夜景を一望できます。",
          },
        ],
      },
    ],
    related: [1258],
    notes: [
      "紹介した場所の多くは、ふだん多くの人が行き交う街中です。写真を撮るときは通行の妨げにならないようにし、店舗や施設の撮影ルールに従ってください。",
      "ロケ地の情報は、作品の配信・公開時の報道をもとにしています。",
    ],
  },
]

export const getStory = (slug: string): Story | undefined =>
  STORIES.find((story) => story.slug === slug)

export const storyPath = ({ slug }: Story): string => `/story/${slug}/`

export const getStorySections = (story: Story) =>
  story.sections.map((section) => ({
    ...section,
    spots: section.spots.map((spot) => ({
      ...spot,
      place: spot.place ? getPlace(spot.place) : undefined,
    })),
  }))

export const getStoryRelated = (story: Story): Content[] =>
  story.related.flatMap((id) => getContent(id) ?? [])
