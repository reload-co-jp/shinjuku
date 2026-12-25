import Image from "next/image"
import Link from "next/link"
import { FC, Fragment } from "react"
import { InArticleAd } from "@/components/elements/ad"
import { AD_INTERVAL } from "@/components/elements/content"
import { ImageCreditNote } from "@/components/elements/image-credit"
import { getPlaceContents, localizePlace } from "@/lib/data"
import { getDictionary, localePath } from "@/lib/i18n"
import { JsonLd } from "@/components/elements/breadcrumbs"
import { SITE_URL } from "@/lib/json-ld"
import { nearestStations } from "@/lib/stations"
import { Place } from "@/lib/types"

export const PlaceList: FC<{
  places: Place[]
  // ジャンル見出し(h2)の下に置く場合はh3
  headingLevel?: 2 | 3
  // 施設自身の写真があれば表示する(親施設の写真は並ぶと重複するため使わない)
  photos?: boolean
}> = async ({ places, headingLevel = 2, photos = false }) => {
  const { locale, t } = await getDictionary()
  const Heading = headingLevel === 2 ? "h2" : "h3"
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          itemListElement: places.map((place, index) => ({
            "@type": "ListItem",
            position: index + 1,
            url: `${SITE_URL}${localePath(locale, `/place/${place.id}/`)}`,
          })),
        }}
      />
      <ul
        style={{
          display: "grid",
          gap: "1px",
          background: "var(--border)",
          listStyle: "none",
          margin: 0,
          padding: 0,
        }}
      >
        {places.map((original, i) => {
          const place = localizePlace(original, locale)
          const { ongoing, upcoming } = getPlaceContents(place.id)
          const count = ongoing.length + upcoming.length
          const [station] = nearestStations(place, 1)
          return (
            <Fragment key={place.id}>
              <li
                style={{
                  background: "var(--surface)",
                  display: "flow-root",
                  padding: "1.25rem 1.5rem",
                }}
              >
                {photos && place.image_url && (
                  <div className="place-photo">
                    <Image
                      alt={t.place.imageAlt(place.name)}
                      height={300}
                      src={place.image_url}
                      width={400}
                    />
                    {place.image_credit && (
                      <ImageCreditNote credit={place.image_credit} />
                    )}
                  </div>
                )}
                <span style={{ color: "var(--muted)", fontSize: ".72rem" }}>
                  {t.placeTypes[place.type]} / {place.area}
                  {station &&
                    ` / ${t.place.stationLabel(station.name, station.minutes)}`}
                </span>
                <Heading style={{ fontSize: "1.02rem", margin: ".4rem 0" }}>
                  <Link
                    href={localePath(locale, `/place/${place.id}/`)}
                    style={{ color: "var(--ink)", textDecoration: "none" }}
                  >
                    {place.name}
                  </Link>
                </Heading>
                <p
                  style={{
                    color: "var(--ink-soft)",
                    fontSize: ".85rem",
                    margin: 0,
                  }}
                >
                  {place.description}
                </p>
                {count > 0 && (
                  <p
                    style={{
                      color: "var(--accent)",
                      fontSize: ".75rem",
                      margin: ".5rem 0 0",
                    }}
                  >
                    {t.place.eventCount(count)}
                  </p>
                )}
              </li>
              {(i + 1) % AD_INTERVAL === 0 && i < places.length - 1 && (
                <li className="ad-slot" style={{ display: "flow-root" }}>
                  <InArticleAd />
                </li>
              )}
            </Fragment>
          )
        })}
      </ul>
    </>
  )
}
