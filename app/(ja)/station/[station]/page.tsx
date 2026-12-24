import { Metadata } from "next"
import { FC } from "react"
import { Breadcrumbs } from "@/components/elements/breadcrumbs"
import { ContentList, Section } from "@/components/elements/content"
import { GuideNavigation } from "@/components/elements/guide-links"
import { PlaceList } from "@/components/elements/place-list"
import { alternates, getDictionary, localePath } from "@/lib/i18n"
import {
  getStationEvents,
  getStationPage,
  getStationPlaces,
  splitGourmet,
  STATION_PAGES,
} from "@/lib/station-pages"
import { Station } from "@/lib/stations"

const EVENT_LIMIT = 9
// 近い駅同士で掲載内容が重ならないよう、駅から近い順にこの件数まで
const SPOT_LIMIT = 15
const GOURMET_LIMIT = 15

const getNearest = (station: Station) => {
  const { spots, gourmet } = splitGourmet(getStationPlaces(station))
  return {
    spots: spots.slice(0, SPOT_LIMIT),
    gourmet: gourmet.slice(0, GOURMET_LIMIT),
  }
}

type Props = { params: Promise<{ station: string }> }

export const generateStaticParams = () =>
  STATION_PAGES.map(({ slug }) => ({ station: slug }))

export const dynamicParams = false

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { locale, t } = await getDictionary()
  const { slug, station } = getStationPage((await params).station)!
  const path = `/station/${slug}/`
  const { spots, gourmet } = getNearest(station)
  const hasGourmet = gourmet.length > 0
  const title = `${t.station.title(station.name, hasGourmet)}｜${t.siteName}`
  const description = t.station.description(
    station.name,
    spots.slice(0, 3).map(({ name }) => name),
    hasGourmet
  )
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

const Page: FC<Props> = async ({ params }) => {
  const { t } = await getDictionary()
  const { slug, station } = getStationPage((await params).station)!
  const path = `/station/${slug}/`
  const { spots, gourmet } = getNearest(station)
  const events = getStationEvents(station)
  return (
    <>
      <Breadcrumbs
        items={[
          { name: t.nav.places, href: "/place/" },
          { name: t.station.label(station.name), href: path },
        ]}
      />
      <Section
        description={
          <>
            {t.station.lead(
              station.name,
              station.lines,
              spots.length,
              gourmet.length
            )}
            <br />
            {t.place.accessNote}
          </>
        }
        eyebrow="STATION"
        level={1}
        title={t.station.title(station.name, gourmet.length > 0)}
      >
        {null}
      </Section>
      {spots.length > 0 && (
        <Section eyebrow="SPOTS" title={t.station.spots(station.name)}>
          <PlaceList headingLevel={3} places={spots} />
        </Section>
      )}
      {gourmet.length > 0 && (
        <Section eyebrow="GOURMET" title={t.station.gourmet(station.name)}>
          <PlaceList headingLevel={3} places={gourmet} />
        </Section>
      )}
      {events.length > 0 && (
        <Section eyebrow="EVENTS" title={t.station.events(station.name)}>
          <ContentList contents={events.slice(0, EVENT_LIMIT)} />
        </Section>
      )}
      <GuideNavigation current={path} />
    </>
  )
}

export default Page
