import { Metadata } from "next"
import Link from "next/link"
import { FC } from "react"
import {
  Breadcrumbs,
  JsonLd,
  LinkList,
} from "@/components/elements/breadcrumbs"
import {
  ContentList,
  formatContentPeriod,
  localized,
  NewsList,
  Section,
} from "@/components/elements/content"
import {
  EventNavigation,
  itemListJsonLd,
} from "@/components/elements/event-hub"
import { PlaceList } from "@/components/elements/place-list"
import { formatDate, jstDateString } from "@/lib/date"
import {
  FEATURES,
  getFeature,
  getFeatureContents,
  getFeaturePlaces,
} from "@/lib/features"
import { alternates, getDictionary, localePath } from "@/lib/i18n"
import { getPicksOfFeature, pickPath } from "@/lib/picks"

const PAST_LIMIT = 12

type Props = { params: Promise<{ feature: string }> }

export const generateStaticParams = () =>
  FEATURES.map(({ slug }) => ({ feature: slug }))

export const dynamicParams = false

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { locale, t } = await getDictionary()
  const feature = getFeature((await params).feature)!
  const path = `/feature/${feature.slug}/`
  const title = `${feature.title}｜${t.siteName}`
  const { description } = feature
  return {
    title,
    description,
    alternates: alternates(locale, path),
    openGraph: {
      title,
      description,
      type: "website",
      url: localePath(locale, path),
    },
  }
}

// 静的exportのため掲載記事はビルド時に確定し、毎日のスケジュールビルドで更新する
const Page: FC<Props> = async ({ params }) => {
  const { locale, t } = await getDictionary()
  const feature = getFeature((await params).feature)!
  const path = `/feature/${feature.slug}/`
  const { current, past } = getFeatureContents(feature)
  const places = getFeaturePlaces(feature)
  const picks = getPicksOfFeature(feature.slug)
  const dated = current.filter((content) => content.start_at)
  const updated = formatDate(jstDateString(), locale)
  return (
    <>
      <Breadcrumbs
        items={[
          { name: t.feature.heading, href: "/feature/" },
          { name: feature.label, href: path },
        ]}
      />
      {current.length > 0 && (
        <JsonLd
          data={itemListJsonLd(
            current.map((content) => content.id),
            locale
          )}
        />
      )}
      <Section
        description={
          <>
            {feature.lead}
            {current.length > 0 ? (
              <>
                <br />
                {t.feature.count(current.length, updated)}
              </>
            ) : (
              places.length === 0 && (
                <>
                  <br />
                  {t.feature.offSeason(feature.label, updated)}
                </>
              )
            )}
          </>
        }
        eyebrow="FEATURE"
        level={1}
        title={feature.title}
      >
        {dated.length > 1 && (
          <div className="schedule">
            <table>
              <caption>{t.feature.schedule(feature.label)}</caption>
              <thead>
                <tr>
                  <th scope="col">{t.content.period}</th>
                  <th scope="col">{t.feature.name}</th>
                  <th scope="col">{t.content.place}</th>
                </tr>
              </thead>
              <tbody>
                {dated.map((original) => {
                  const { content, place } = localized(original, locale)
                  return (
                    <tr key={content.id}>
                      <td>
                        {formatContentPeriod(content, locale)}
                        {!content.end_at && content.type === "news" && " 〜"}
                      </td>
                      <td>
                        <Link
                          href={localePath(locale, `/content/${content.id}/`)}
                        >
                          {content.title}
                        </Link>
                      </td>
                      <td>{place?.name ?? t.areas[content.area]}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Section>
      {picks.length > 0 && (
        <Section eyebrow="EDITOR'S PICK" title={t.pick.heading}>
          <LinkList
            links={picks.map((pick) => ({
              name: pick.label,
              href: pickPath(pick),
            }))}
          />
        </Section>
      )}
      {places.length > 0 && (
        <Section eyebrow="SPOTS" title={feature.placesTitle!}>
          <PlaceList headingLevel={3} places={places} />
        </Section>
      )}
      {current.length > 0 && (
        <Section eyebrow="PICK UP" title={t.feature.current(feature.label)}>
          <ContentList contents={current} />
        </Section>
      )}
      {past.length > 0 && (
        <Section eyebrow="ARCHIVE" title={t.feature.past(feature.label)}>
          <NewsList contents={past.slice(0, PAST_LIMIT)} />
        </Section>
      )}
      <EventNavigation current={path} />
    </>
  )
}

export default Page
