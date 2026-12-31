import DOMPurify from "isomorphic-dompurify"
import { marked } from "marked"
import { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { FC, ReactNode } from "react"
import { InArticleAd } from "@/components/elements/ad"
import {
  Breadcrumbs,
  Crumb,
  JsonLd,
  LinkList,
} from "@/components/elements/breadcrumbs"
import { ImageCreditNote } from "@/components/elements/image-credit"
import { ZoomableImage } from "@/components/elements/image-viewer"
import { NearbyPlaces } from "@/components/elements/nearby-places"
import { googleMapsUrl, PlaceMap } from "@/components/elements/place-map"
import { ShareButtons } from "@/components/elements/share-buttons"
import {
  AreaLabel,
  CategoryLabel,
  contentImageAlt,
  ContentList,
  formatContentPeriod,
  localized,
  Section,
} from "@/components/elements/content"
import {
  contents,
  getContent,
  getNearbyPlaces,
  getPlace,
  getPlaceImage,
  getRelatedContents,
  getSource,
  isConfirmedEnded,
  isTranslated,
  openingAreas,
} from "@/lib/data"
import { gourmetAreas } from "@/lib/area-gourmet"
import { formatDate } from "@/lib/date"
import { getFeaturesOfContent } from "@/lib/features"
import { alternates, getDictionary, localePath } from "@/lib/i18n"
import { jstDateTime, postalAddress, SITE_URL } from "@/lib/json-ld"
import { getStationSlug } from "@/lib/station-pages"
import { nearestStations } from "@/lib/stations"
import { EVENT_CATEGORIES, GOURMET_PLACE_TYPES, Place } from "@/lib/types"

export const generateStaticParams = () =>
  contents.map((content) => ({ id: String(content.id) }))

export const dynamicParams = false

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> => {
  const { id } = await params
  const original = getContent(Number(id))
  if (!original) return {}
  const { locale, t } = await getDictionary()
  const { content, place } = localized(original, locale)
  // 会場名がタイトルにない場合は付けて「施設名 イベント」の検索に一致させる
  const title = [
    content.title,
    place &&
      ![place.name, ...(place.aliases ?? [])].some((name) =>
        content.title.includes(name)
      ) &&
      place.name,
    t.siteName,
  ]
    .filter(Boolean)
    .join("｜")
  const path = `/content/${content.id}/`
  return {
    title,
    description: content.summary,
    alternates: alternates(locale, path),
    // 未翻訳(日本語のまま)の翻訳版ページは重複になるためインデックスさせない
    ...(!isTranslated(original, locale) && {
      robots: { index: false, follow: true },
    }),
    openGraph: {
      title,
      description: content.summary,
      url: localePath(locale, path),
      // 画像がない記事もDiscoverのカードに出るようサイト共通画像を使う
      images: content.image_url ?? "/opengraph-image.png",
      type: "article",
      publishedTime: jstDateTime(content.published_at),
      section: t.categories[content.category],
    },
  }
}

const InfoRow: FC<{ label: string; value: ReactNode }> = ({ label, value }) => (
  <li style={{ display: "flex", fontSize: ".85rem", gap: ".5rem" }}>
    <span style={{ color: "var(--muted)", flexShrink: 0, width: "6rem" }}>
      {label}
    </span>
    <span style={{ color: "var(--ink-soft)" }}>{value}</span>
  </li>
)

const Page: FC<{ params: Promise<{ id: string }> }> = async ({ params }) => {
  const { id } = await params
  const original = getContent(Number(id))
  if (!original) notFound()
  const { locale, t } = await getDictionary()
  const { content, place } = localized(original, locale)
  const source = content.source_id ? getSource(content.source_id) : undefined
  const jaPlace = original.place_id ? getPlace(original.place_id) : undefined
  // 緯度経度があれば地図を表示し、構造化データにも含める
  const coords =
    jaPlace?.latitude != null && jaPlace.longitude != null
      ? { latitude: jaPlace.latitude, longitude: jaPlace.longitude }
      : undefined
  // 画像なしの記事はスポット(なければ親施設)の写真を表示する
  const placeImage =
    !content.image_url && jaPlace ? getPlaceImage(jaPlace) : null
  const bodyHtml = DOMPurify.sanitize(
    // 本文先頭の見出しがタイトルと同じならh1と重複するため除く
    marked.parse(
      content.body.trimStart().replace(`## ${content.title}\n`, ""),
      {
        breaks: true,
      }
    ) as string
  )
  const url = `${SITE_URL}${localePath(locale, `/content/${content.id}/`)}`
  const categoryCrumb: Crumb = {
    name: t.categories[content.category],
    href: `/category/${content.category}/`,
  }
  const crumbs: Crumb[] = [
    ...(content.start_at || EVENT_CATEGORIES.includes(content.category)
      ? [{ name: t.nav.events, href: "/events/" }]
      : []),
    categoryCrumb,
    { name: content.title, href: `/content/${content.id}/` },
  ]
  const related = getRelatedContents(content)
  const ended = isConfirmedEnded(content)
  const live = related.filter((item) => !isConfirmedEnded(item)).slice(0, 3)
  const isGourmet = ({ type }: Place) => GOURMET_PLACE_TYPES.includes(type)
  const nearbyGourmet = jaPlace
    ? getNearbyPlaces(jaPlace, 5, 1000, isGourmet)
    : []
  const nearbySpots = jaPlace
    ? getNearbyPlaces(jaPlace, 5, 1500, (item) => !isGourmet(item))
    : []
  const areaName = t.areas[content.area]
  const exploreLinks: Crumb[] = [
    { name: t.content.periodLink(t.nav.today), href: "/today/" },
    { name: t.content.periodLink(t.nav.weekend), href: "/weekend/" },
    ...(gourmetAreas.includes(content.area)
      ? [
          {
            name: t.gourmet.label(areaName),
            href: `/area/${content.area}/gourmet/`,
          },
        ]
      : []),
    ...(openingAreas.includes(content.area)
      ? [
          {
            name: t.opening.title(areaName),
            href: `/area/${content.area}/new-opening/`,
          },
        ]
      : []),
    ...(jaPlace ? nearestStations(jaPlace) : []).flatMap(({ name }) => {
      const slug = getStationSlug(name)
      return slug
        ? [{ name: t.station.label(name), href: `/station/${slug}/` }]
        : []
    }),
  ]
  const operator = {
    "@type": "Organization",
    name: t.footer.operatorName,
    url: "https://reload.co.jp/",
  }
  const publisher = {
    "@type": "NewsMediaOrganization",
    name: t.siteName,
    url: `${SITE_URL}/`,
    logo: {
      "@type": "ImageObject",
      url: `${SITE_URL}/opengraph-image.png`,
      width: 1200,
      height: 630,
    },
    parentOrganization: operator,
  }
  // ページ上に表示している情報のみ構造化データに含める（座標は地図として表示）
  // Event は location 必須のため、場所不明なら NewsArticle として出す
  const jsonLd =
    content.start_at && place
      ? {
          "@context": "https://schema.org",
          "@type": "Event",
          name: content.title,
          description: content.summary,
          startDate: content.start_at,
          ...(content.end_at && { endDate: content.end_at }),
          ...(content.image_url && {
            image: `${SITE_URL}${content.image_url}`,
          }),
          url,
          eventStatus: "https://schema.org/EventScheduled",
          eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
          location: {
            "@type": "Place",
            name: place.name,
            // 翻訳版でも住所は日本語の原文から PostalAddress に分解する
            address: postalAddress(jaPlace?.address ?? place.address),
            ...(coords && {
              geo: { "@type": "GeoCoordinates", ...coords },
              hasMap: googleMapsUrl(coords.latitude, coords.longitude),
            }),
          },
        }
      : {
          "@context": "https://schema.org",
          "@type": "NewsArticle",
          headline: content.title,
          description: content.summary,
          datePublished: jstDateTime(content.published_at),
          dateModified: jstDateTime(content.published_at),
          articleSection: t.categories[content.category],
          ...(content.image_url && {
            image: `${SITE_URL}${content.image_url}`,
          }),
          ...(source && {
            isBasedOn: source.url,
          }),
          mainEntityOfPage: url,
          // Google News/トップニュース向け。運営会社を著者、媒体を発行者とする
          author: operator,
          publisher,
        }
  return (
    <>
      <Breadcrumbs items={crumbs} />
      <article className="readable">
        <JsonLd data={jsonLd} />
        {content.image_url && (
          <ZoomableImage
            alt={contentImageAlt(content, locale)}
            height={315}
            src={content.image_url}
            style={{
              aspectRatio: "800 / 315",
              height: "auto",
              margin: "0 0 1.5rem",
              objectFit: "cover",
              width: "100%",
            }}
            width={800}
          />
        )}
        {placeImage && (
          <ZoomableImage
            alt={t.place.imageAlt(placeImage.of?.name ?? jaPlace!.name)}
            height={315}
            src={placeImage.url}
            style={{
              aspectRatio: "800 / 315",
              height: "auto",
              margin: placeImage.credit ? 0 : "0 0 1.5rem",
              objectFit: "cover",
              width: "100%",
            }}
            width={800}
          />
        )}
        {placeImage?.credit && (
          <ImageCreditNote
            credit={placeImage.credit}
            subject={placeImage.of?.name}
          />
        )}
        <CategoryLabel category={content.category} locale={locale} />{" "}
        <AreaLabel area={content.area} locale={locale} />
        {ended && (
          <span
            style={{
              color: "var(--muted)",
              fontSize: ".72rem",
              marginLeft: ".6rem",
            }}
          >
            {t.content.ended}
          </span>
        )}
        <h1
          style={{
            color: "var(--ink)",
            fontWeight: 700,
            fontSize: "clamp(1.6rem, 4vw, 2.2rem)",
            letterSpacing: ".02em",
            lineHeight: 1.5,
            margin: ".9rem 0 .6rem",
          }}
        >
          {content.title}
        </h1>
        <p
          style={{
            color: "var(--muted)",
            fontSize: ".78rem",
            margin: "0 0 1.5rem",
          }}
        >
          {t.content.published(formatDate(content.published_at, locale))}
        </p>
        {ended && live.length > 0 && (
          <aside className="ended-note">
            <p>{t.content.endedNote}</p>
            <ul>
              {live.map((item) => (
                <li key={item.id}>
                  <Link href={localePath(locale, `/content/${item.id}/`)}>
                    {localized(item, locale).content.title}
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        )}
        <div
          className="prose"
          dangerouslySetInnerHTML={{ __html: bodyHtml }}
          style={{
            color: "var(--ink-soft)",
            fontSize: ".95rem",
            lineHeight: 1.9,
          }}
        />
        <InArticleAd />
        <ul
          style={{
            background: "var(--surface)",
            borderLeft: "2px solid var(--accent)",
            display: "grid",
            gap: ".6rem",
            listStyle: "none",
            margin: "2rem 0 0",
            padding: "1.25rem 1.5rem",
          }}
        >
          {content.start_at && (
            <InfoRow
              label={t.content.period}
              value={formatContentPeriod(content, locale)}
            />
          )}
          {place && (
            <InfoRow
              label={t.content.place}
              value={
                <Link
                  href={localePath(locale, `/place/${place.id}/`)}
                  style={{ color: "var(--accent)" }}
                >
                  {place.name}
                </Link>
              }
            />
          )}
          {place && <InfoRow label={t.content.address} value={place.address} />}
          {source && <InfoRow label={t.content.source} value={source.name} />}
        </ul>
        {place && coords && (
          <PlaceMap
            {...coords}
            linkLabel={t.place.googleMaps}
            title={t.place.map(place.name)}
          />
        )}
        {place && (
          <p style={{ fontSize: ".85rem", margin: "1.5rem 0 0" }}>
            <Link
              href={localePath(locale, `/place/${place.id}/`)}
              style={{ color: "var(--accent)" }}
            >
              {t.content.placeLink(place.name)}
            </Link>
          </p>
        )}
        <p style={{ fontSize: ".85rem", margin: ".6rem 0 0" }}>
          <Link
            href={localePath(locale, categoryCrumb.href)}
            style={{ color: "var(--accent)" }}
          >
            {t.content.categoryLink(categoryCrumb.name)}
          </Link>
        </p>
        <p style={{ fontSize: ".85rem", margin: ".6rem 0 0" }}>
          <Link
            href={localePath(locale, `/area/${content.area}/`)}
            style={{ color: "var(--accent)" }}
          >
            {t.area.link(t.areas[content.area])}
          </Link>
        </p>
        {getFeaturesOfContent(original).map(({ slug, label }) => (
          <p key={slug} style={{ fontSize: ".85rem", margin: ".6rem 0 0" }}>
            <Link
              href={localePath(locale, `/feature/${slug}/`)}
              style={{ color: "var(--accent)" }}
            >
              {t.feature.link(label)}
            </Link>
          </p>
        ))}
        {content.source_url && (
          <p style={{ fontSize: ".85rem", margin: ".6rem 0 0" }}>
            <a
              href={content.source_url}
              rel="noreferrer"
              style={{ color: "var(--accent)" }}
              target="_blank"
            >
              {t.content.official}
            </a>
          </p>
        )}
        {content.source_urls?.map((url) => (
          <p key={url} style={{ fontSize: ".85rem", margin: ".6rem 0 0" }}>
            <a
              href={url}
              rel="noreferrer"
              style={{ color: "var(--accent)" }}
              target="_blank"
            >
              {t.content.official}
            </a>
          </p>
        ))}
        <ShareButtons
          contentId={content.id}
          labels={t.share}
          title={content.title}
          url={url}
        />
      </article>
      {related.length > 0 && (
        <div style={{ margin: "4rem 0 0" }}>
          <Section title={t.content.related}>
            <ContentList contents={related} />
          </Section>
        </div>
      )}
      {place && (
        <>
          <NearbyPlaces
            items={nearbyGourmet}
            title={t.place.nearbyGourmet(place.name)}
          />
          <NearbyPlaces
            items={nearbySpots}
            title={t.place.nearby(place.name)}
          />
        </>
      )}
      <Section title={t.content.explore}>
        <LinkList links={exploreLinks} />
      </Section>
    </>
  )
}

export default Page
