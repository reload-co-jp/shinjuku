import { Metadata } from "next"
import Image from "next/image"
import { notFound } from "next/navigation"
import { FC } from "react"
import { InArticleAd } from "@/components/elements/ad"
import { ImageCreditNote } from "@/components/elements/image-credit"
import {
  Breadcrumbs,
  JsonLd,
  LinkList,
} from "@/components/elements/breadcrumbs"
import { ContentList, Section } from "@/components/elements/content"
import { itemListJsonLd } from "@/components/elements/event-hub"
import { NearbyPlaces } from "@/components/elements/nearby-places"
import { googleMapsUrl, PlaceMap } from "@/components/elements/place-map"
import {
  getChildPlaces,
  getNearbyEvents,
  getNearbyPlaces,
  getPlace,
  getPlaceImage,
  getPlaceContents,
  localizePlace,
  places,
} from "@/lib/data"
import { formatDate, jstDateString } from "@/lib/date"
import { getGourmetAreaOfPlace } from "@/lib/area-gourmet"
import { getGuidesOfPlace } from "@/lib/guides"
import { alternates, getDictionary, localePath } from "@/lib/i18n"
import { SITE_URL } from "@/lib/json-ld"
import { getStationSlug } from "@/lib/station-pages"
import { nearestStations } from "@/lib/stations"
import { GOURMET_PLACE_TYPES, Place, PlaceType } from "@/lib/types"

// 施設種別ごとのSchema.org型。汎用施設(商業施設・遊園地等)は種別から判別できないためPlace
const SCHEMA_TYPES: Record<PlaceType, string> = {
  department_store: "DepartmentStore",
  facility: "ShoppingCenter",
  store: "Store",
  theater: "PerformingArtsTheater",
  live_house: "MusicVenue",
  cinema: "MovieTheater",
  museum: "Museum",
  park: "Park",
  shrine: "PlaceOfWorship",
  temple: "BuddhistTemple",
  public_facility: "CivicStructure",
  hotel: "Hotel",
  tourist_spot: "TouristAttraction",
  restaurant: "Restaurant",
  ramen: "Restaurant",
  izakaya: "BarOrPub",
  cafe: "CafeOrCoffeeShop",
  yokocho: "TouristAttraction",
  other: "Place",
}

export const generateStaticParams = () =>
  places.map((place) => ({ id: place.id }))

export const dynamicParams = false

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> => {
  const { id } = await params
  const original = getPlace(id)
  if (!original) return {}
  const { locale, t } = await getDictionary()
  const place = localizePlace(original, locale)
  const image = getPlaceImage(place)
  const { ongoing, upcoming } = getPlaceContents(place.id)
  const count = ongoing.length + upcoming.length
  const title = t.place.title(
    place.name,
    t.placeTypes[place.type],
    place.area,
    count
  )
  const [station] = nearestStations(place, 1)
  const description = `${t.place.description(
    place.name,
    place.area,
    count,
    station ? `${station.name}駅（徒歩約${station.minutes}分）` : null
  )}${place.description}`
  const path = `/place/${place.id}/`
  return {
    title,
    description,
    alternates: alternates(locale, path),
    openGraph: {
      title,
      description,
      url: localePath(locale, path),
      images: image ? [image.url] : undefined,
      type: "article",
    },
  }
}

const InfoRow: FC<{ label: string; value: string }> = ({ label, value }) => (
  <li style={{ display: "flex", fontSize: ".85rem", gap: ".5rem" }}>
    <span style={{ color: "var(--muted)", flexShrink: 0, width: "6rem" }}>
      {label}
    </span>
    <span style={{ color: "var(--ink-soft)" }}>{value}</span>
  </li>
)

const Page: FC<{ params: Promise<{ id: string }> }> = async ({ params }) => {
  const { id } = await params
  const original = getPlace(id)
  if (!original) notFound()
  const { locale, t } = await getDictionary()
  const place = localizePlace(original, locale)
  const image = getPlaceImage(place)
  const { ongoing, upcoming, others } = getPlaceContents(place.id)
  const events = [...ongoing, ...upcoming]
  const stations = nearestStations(place)
  const gourmetArea = getGourmetAreaOfPlace(original)
  const guideLinks = [
    ...getGuidesOfPlace(original).map(({ slug, label }) => ({
      name: t.guide.link(label),
      href: `/guide/${slug}/`,
    })),
    ...(gourmetArea
      ? [
          {
            name: t.gourmet.label(t.areas[gourmetArea]),
            href: `/area/${gourmetArea}/gourmet/`,
          },
        ]
      : []),
    ...stations.flatMap(({ name }) => {
      const slug = getStationSlug(name)
      return slug
        ? [{ name: t.station.label(name), href: `/station/${slug}/` }]
        : []
    }),
  ]
  const isGourmet = ({ type }: Place) => GOURMET_PLACE_TYPES.includes(type)
  const nearbySpots = getNearbyPlaces(place, 6, 1500, (p) => !isGourmet(p))
  const nearbyGourmet = getNearbyPlaces(place, 6, 1500, isGourmet)
  // 上の一覧に出した施設は除いて、同じ種別の施設を近い順に出す
  const listed = new Set(
    [...nearbySpots, ...nearbyGourmet].map((item) => item.place.id)
  )
  const sameType = getNearbyPlaces(
    place,
    8,
    Infinity,
    (p) => p.type === place.type && !listed.has(p.id)
  )
  const nearbyEvents = getNearbyEvents(place)
  const parent = place.within ? getPlace(place.within) : undefined
  const children = getChildPlaces(place.id)
  const today = formatDate(jstDateString())
  const stationText = stations
    .map((station) => t.place.stationWalk(station.name, station.minutes))
    .join("、")
  const faq = [
    { q: t.place.faqAddress(place.name), a: place.address },
    ...(stationText
      ? [
          {
            q: t.place.faqStation(place.name),
            a: t.place.faqStationAnswer(place.name, stationText),
          },
        ]
      : []),
    {
      q: t.place.faqHours(place.name),
      a: t.place.faqHoursAnswer(place.opening_hours),
    },
    {
      q: t.place.faqEvents(place.name),
      a: t.place.faqEventsAnswer(
        place.name,
        events.slice(0, 3).map((content) => content.title),
        today
      ),
    },
  ]
  const { latitude, longitude } = place
  const mapUrl =
    latitude != null && longitude != null
      ? googleMapsUrl(latitude, longitude)
      : null
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": SCHEMA_TYPES[place.type],
    "@id": `${SITE_URL}${localePath(locale, `/place/${place.id}/`)}`,
    name: place.name,
    description: place.description,
    address: {
      "@type": "PostalAddress",
      addressCountry: "JP",
      streetAddress: place.address,
    },
    ...(latitude != null &&
      longitude != null && {
        geo: { "@type": "GeoCoordinates", latitude, longitude },
      }),
    ...(mapUrl && { hasMap: mapUrl }),
    ...(place.phone && { telephone: place.phone }),
    ...(place.url && { url: place.url }),
    ...(image && { image: `${SITE_URL}${image.url}` }),
    ...(parent && {
      containedInPlace: {
        "@type": SCHEMA_TYPES[parent.type],
        "@id": `${SITE_URL}${localePath(locale, `/place/${parent.id}/`)}`,
        name: localizePlace(parent, locale).name,
      },
    }),
  }
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  }
  return (
    <>
      <Breadcrumbs
        items={[
          { name: t.nav.places, href: "/place/" },
          { name: place.name, href: `/place/${place.id}/` },
        ]}
      />
      <JsonLd data={jsonLd} />
      <JsonLd data={faqJsonLd} />
      {events.length > 0 && (
        <JsonLd
          data={itemListJsonLd(
            events.map((content) => content.id),
            locale
          )}
        />
      )}
      <article className="readable" style={{ margin: "0 0 2rem" }}>
        {image && (
          <Image
            alt={t.place.imageAlt(image.of ? image.of.name : place.name)}
            height={315}
            src={image.url}
            style={{
              aspectRatio: "800 / 315",
              height: "auto",
              margin: image.credit ? 0 : "0 0 1.5rem",
              objectFit: "cover",
              width: "100%",
            }}
            width={800}
          />
        )}
        {image?.credit && (
          <ImageCreditNote
            credit={image.credit}
            subject={image.of && localizePlace(image.of, locale).name}
          />
        )}
        <span
          style={{
            color: "var(--muted)",
            fontSize: ".75rem",
            letterSpacing: ".04em",
          }}
        >
          {t.placeTypes[place.type]} / {place.area}
        </span>
        <h1
          style={{
            color: "var(--ink)",
            fontWeight: 800,
            fontSize: "clamp(1.6rem, 4vw, 2.2rem)",
            letterSpacing: ".02em",
            margin: ".5rem 0 1rem",
          }}
        >
          {t.place.heading(place.name, events.length)}
        </h1>
        <p
          style={{
            color: "var(--ink)",
            fontSize: ".9rem",
            fontWeight: 700,
            margin: "0 0 1rem",
          }}
        >
          {t.place.lead(place.name, ongoing.length, upcoming.length, today)}
        </p>
        <p
          style={{
            color: "var(--ink-soft)",
            fontSize: ".95rem",
            lineHeight: 1.9,
          }}
        >
          {place.description}
        </p>
        <ul
          style={{
            background: "var(--surface)",
            borderLeft: "2px solid var(--accent)",
            display: "grid",
            gap: ".6rem",
            listStyle: "none",
            margin: "1.5rem 0 0",
            padding: "1.25rem 1.5rem",
          }}
        >
          <InfoRow label={t.place.address} value={place.address} />
          {stations.length > 0 && (
            <InfoRow
              label={t.place.station}
              value={stations
                .map((station) =>
                  t.place.stationLabel(station.name, station.minutes)
                )
                .join(" / ")}
            />
          )}
          {place.opening_hours && (
            <InfoRow label={t.place.hours} value={place.opening_hours} />
          )}
          {place.phone && <InfoRow label={t.place.phone} value={place.phone} />}
          <InfoRow label={t.place.updated} value={place.updated_at} />
        </ul>
        {place.url && (
          <p style={{ fontSize: ".85rem", margin: "1.5rem 0 0" }}>
            <a
              href={place.url}
              rel="noreferrer"
              style={{ color: "var(--accent)" }}
              target="_blank"
            >
              {t.place.official}
            </a>
          </p>
        )}
        {latitude != null && longitude != null && (
          <PlaceMap
            latitude={latitude}
            longitude={longitude}
            linkLabel={t.place.googleMaps}
            title={t.place.map(place.name)}
          />
        )}
      </article>
      <InArticleAd />
      {ongoing.length > 0 && (
        <Section title={t.place.ongoing(place.name)}>
          <ContentList contents={ongoing} />
        </Section>
      )}
      {upcoming.length > 0 && (
        <Section title={t.place.upcoming(place.name)}>
          <ContentList contents={upcoming} />
        </Section>
      )}
      {nearbyEvents.length > 0 && (
        <Section title={t.place.nearbyEvents(place.name)}>
          <ContentList contents={nearbyEvents} />
        </Section>
      )}
      {others.length > 0 && (
        <Section title={t.place.others(place.name)}>
          <ContentList contents={others} />
        </Section>
      )}
      {stations.length > 0 && (
        <Section
          description={t.place.accessNote}
          title={t.place.access(place.name)}
        >
          <ul className="station-list">
            {stations.map((station) => (
              <li key={station.name}>
                <strong>
                  {t.place.stationLabel(station.name, station.minutes)}
                </strong>
                <span>
                  {station.lines}（{t.place.distance(station.meters)}）
                </span>
              </li>
            ))}
          </ul>
        </Section>
      )}
      {parent && (
        <Section title={t.place.parent(place.name)}>
          <LinkList
            links={[
              {
                name: localizePlace(parent, locale).name,
                href: `/place/${parent.id}/`,
              },
            ]}
          />
        </Section>
      )}
      {children.length > 0 && (
        <Section title={t.place.children(place.name)}>
          <LinkList
            links={children.map((child) => ({
              name: localizePlace(child, locale).name,
              href: `/place/${child.id}/`,
            }))}
          />
        </Section>
      )}
      <NearbyPlaces items={nearbySpots} title={t.place.nearby(place.name)} />
      <NearbyPlaces
        items={nearbyGourmet}
        title={t.place.nearbyGourmet(place.name)}
      />
      {guideLinks.length > 0 && (
        <Section title={t.guide.byGuide}>
          <LinkList links={guideLinks} />
        </Section>
      )}
      <Section title={t.place.faq(place.name)}>
        <dl className="faq">
          {faq.map(({ q, a }) => (
            <div key={q}>
              <dt>{q}</dt>
              <dd>{a}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <NearbyPlaces
        items={sameType}
        more={{
          href: localePath(locale, `/place/type/${place.type}/`),
          label: t.place.more(t.placeTypes[place.type]),
        }}
        title={t.place.otherPlaces(t.placeTypes[place.type])}
      />
    </>
  )
}

export default Page
