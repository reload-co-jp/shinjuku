import { Metadata } from "next"
import Link from "next/link"
import { FC, Suspense } from "react"
import { ContentCard, localized, Section } from "@/components/elements/content"
import { SearchResults } from "@/components/elements/search-results"
import {
  getLatestContents,
  getPlaceContents,
  localizePlace,
  places,
} from "@/lib/data"
import { getDictionary, localePath } from "@/lib/i18n"
import { normalizeSearchText } from "@/lib/search"
import { GOURMET_PLACE_TYPES } from "@/lib/types"

export const generateMetadata = async (): Promise<Metadata> => {
  const { t } = await getDictionary()
  return {
    title: `${t.search.title}｜${t.siteName}`,
    robots: { index: false, follow: true },
  }
}

const Page: FC = async () => {
  const { locale, t } = await getDictionary()
  const placeItems = places.map((original) => {
    const place = localizePlace(original, locale)
    const { ongoing, upcoming } = getPlaceContents(place.id)
    const count = ongoing.length + upcoming.length
    return {
      key: place.id,
      text: normalizeSearchText(
        [
          place.name,
          ...(place.aliases ?? []),
          t.placeTypes[place.type],
          GOURMET_PLACE_TYPES.includes(place.type) ? "グルメ 飲食店" : "",
          place.area,
          place.address,
          place.description,
        ].join(" ")
      ),
      node: (
        <article className="search-place">
          <span className="search-place__meta">
            {t.placeTypes[place.type]} / {place.area}
          </span>
          <h3 className="search-place__name">
            <Link href={localePath(locale, `/place/${place.id}/`)}>
              {place.name}
            </Link>
          </h3>
          <p className="search-place__description">{place.description}</p>
          {count > 0 && (
            <p className="search-place__count">{t.place.eventCount(count)}</p>
          )}
        </article>
      ),
    }
  })
  const items = getLatestContents().map((content) => {
    const { content: c, place } = localized(content, locale)
    return {
      key: content.id,
      text: normalizeSearchText(
        [
          c.title,
          c.summary,
          place?.name,
          ...(place?.aliases ?? []),
          t.categories[c.category],
        ].join(" ")
      ),
      node: <ContentCard content={content} locale={locale} />,
    }
  })
  return (
    <Section level={1} title={t.search.title}>
      <Suspense>
        <SearchResults
          contentsLabel={t.search.contents}
          count={t.search.count}
          empty={t.search.empty}
          items={items}
          places={placeItems}
          placesLabel={t.search.places}
        />
      </Suspense>
    </Section>
  )
}

export default Page
