import { MetadataRoute } from "next"
import { getAreaGourmetPlaces, gourmetAreas } from "@/lib/area-gourmet"
import {
  contents,
  getArchiveMonths,
  getAreaOpenings,
  getContentsByArea,
  getContentsByCategory,
  getContentsByPlace,
  getLatestContents,
  getPlacesByType,
  getThemeEvents,
  openingAreas,
  places,
  placeTypes,
} from "@/lib/data"
import { FEATURES } from "@/lib/features"
import { getGuidePlaces, GUIDES } from "@/lib/guides"
import { SITE_URL } from "@/lib/json-ld"
import { pickPath, PICKS } from "@/lib/picks"
import { STATION_PAGES } from "@/lib/station-pages"
import { STORIES, storyPath } from "@/lib/stories"
import {
  AREAS,
  Area,
  CATEGORIES,
  Category,
  Place,
  Theme,
  THEMES,
} from "@/lib/types"

export const dynamic = "force-static"

// 日付ページはビルド毎に内容が変わるため、ビルド時刻をlastModifiedに使う
const buildTime = new Date().toISOString()

// 一覧ページは掲載記事の最新公開日をlastModifiedにする(記事0件はnoindexのため除外)
// changeFrequency/priority はGoogleが無視するため付けない
const listPage = (url: string, items: { published_at: string }[]) =>
  items.length > 0 ? [{ url, lastModified: items[0].published_at }] : []

type Page = { url: string; lastModified?: string }

// 場所一覧は掲載場所の情報更新日の最新をlastModifiedにする
const latestUpdate = (items: Place[]) =>
  items
    .map((place) => place.updated_at)
    .sort()
    .at(-1)

const pages = (): Page[] => [
  ...[
    "/",
    "/events/",
    "/today/",
    "/this-week/",
    "/weekend/",
    "/next-week/",
    "/this-month/",
    "/feature/",
    ...FEATURES.map(({ slug }) => `/feature/${slug}/`),
  ].map((url) => ({ url, lastModified: buildTime })),
  ...PICKS.map((pick) => ({
    url: pickPath(pick),
    lastModified: pick.updated_at,
  })),
  ...STORIES.map((story) => ({
    url: storyPath(story),
    lastModified: story.updated_at,
  })),
  ...(Object.keys(THEMES) as Theme[])
    .filter((theme) => getThemeEvents(theme).length > 0)
    .map((theme) => ({ url: `/theme/${theme}/`, lastModified: buildTime })),
  ...getArchiveMonths().map(({ year, month }) => ({
    url: `/events/${year}/${month}/`,
  })),
  ...(Object.keys(CATEGORIES) as Category[]).flatMap((category) =>
    listPage(`/category/${category}/`, getContentsByCategory(category))
  ),
  ...listPage("/area/", getLatestContents()),
  ...(Object.keys(AREAS) as Area[]).flatMap((area) =>
    listPage(`/area/${area}/`, getContentsByArea(area))
  ),
  ...openingAreas.map((area) => ({
    url: `/area/${area}/new-opening/`,
    // 並びはオープン日順のため、公開日の最新を取り直す
    lastModified: getAreaOpenings(area)
      .map((content) => content.published_at)
      .sort()
      .at(-1),
  })),
  ...gourmetAreas.map((area) => ({
    url: `/area/${area}/gourmet/`,
    lastModified: latestUpdate(getAreaGourmetPlaces(area)),
  })),
  { url: "/place/", lastModified: latestUpdate(places) },
  { url: "/guide/", lastModified: latestUpdate(places) },
  ...GUIDES.map((guide) => ({
    url: `/guide/${guide.slug}/`,
    lastModified: latestUpdate(getGuidePlaces(guide)),
  })),
  // 周辺のイベントが毎日のビルドで変わる
  ...STATION_PAGES.map(({ slug }) => ({
    url: `/station/${slug}/`,
    lastModified: buildTime,
  })),
  ...placeTypes.map((type) => ({
    url: `/place/type/${type}/`,
    lastModified: latestUpdate(getPlacesByType(type)),
  })),
  ...places.map((place) => ({
    url: `/place/${place.id}/`,
    // 記事公開日(YYYY-MM-DDTHH:mm…)と情報更新日(YYYY-MM-DD)の新しい方
    lastModified: [
      getContentsByPlace(place.id)[0]?.published_at,
      place.updated_at,
    ]
      .filter((date) => date != null)
      .sort()
      .at(-1),
  })),
  ...contents.map((content) => ({
    url: `/content/${content.id}/`,
    lastModified: content.published_at,
  })),
]

const sitemap = (): MetadataRoute.Sitemap =>
  pages().map((page) => ({ ...page, url: `${SITE_URL}${page.url}` }))

export default sitemap
