import { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { FC } from "react"
import { Breadcrumbs } from "@/components/elements/breadcrumbs"
import { Section } from "@/components/elements/content"
import { GuideNavigation } from "@/components/elements/guide-links"
import { ImageCreditNote } from "@/components/elements/image-credit"
import { PlaceList } from "@/components/elements/place-list"
import { formatDate } from "@/lib/date"
import { getGuide, getGuideImage, getGuidePlaces, GUIDES } from "@/lib/guides"
import { alternates, getDictionary, localePath } from "@/lib/i18n"

type Props = { params: Promise<{ guide: string }> }

export const generateStaticParams = () =>
  GUIDES.map(({ slug }) => ({ guide: slug }))

export const dynamicParams = false

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { locale, t } = await getDictionary()
  const guide = getGuide((await params).guide)!
  const path = `/guide/${guide.slug}/`
  const title = `${guide.title}｜${t.siteName}`
  const { description } = guide
  const image = getGuideImage(guide.slug)
  return {
    title,
    description,
    alternates: alternates(locale, path),
    openGraph: {
      title,
      description,
      type: "website",
      url: localePath(locale, path),
      images: image ? [image.image_url] : undefined,
    },
  }
}

const Page: FC<Props> = async ({ params }) => {
  const { locale, t } = await getDictionary()
  const guide = getGuide((await params).guide)!
  const path = `/guide/${guide.slug}/`
  const items = getGuidePlaces(guide)
  const image = getGuideImage(guide.slug)
  const withHours = guide.hours
    ? items.filter(({ opening_hours }) => opening_hours)
    : []
  const checked = items
    .map(({ updated_at }) => updated_at)
    .sort()
    .at(-1)!
  return (
    <>
      <Breadcrumbs
        items={[
          { name: t.guide.heading, href: "/guide/" },
          { name: guide.label, href: path },
        ]}
      />
      <Section
        description={
          <>
            {guide.lead}
            <br />
            {t.guide.checked(items.length, formatDate(checked, locale))}
          </>
        }
        eyebrow="GUIDE"
        level={1}
        title={guide.title}
      >
        {image && (
          <>
            <Image
              alt={t.guide.imageAlt(image.subject)}
              className="guide-image"
              height={450}
              preload
              src={image.image_url}
              width={1200}
            />
            <ImageCreditNote
              credit={image.image_credit}
              subject={t.guide.imageSubject(image.subject)}
            />
          </>
        )}
        {withHours.length > 0 && (
          <div className="schedule">
            <table>
              <caption>{t.guide.hours}</caption>
              <thead>
                <tr>
                  <th scope="col">{t.place.hours}</th>
                  <th scope="col">{t.guide.shop}</th>
                  <th scope="col">{t.nav.areas}</th>
                </tr>
              </thead>
              <tbody>
                {withHours.map((place) => (
                  <tr key={place.id}>
                    <td>{place.opening_hours}</td>
                    <td>
                      <Link href={localePath(locale, `/place/${place.id}/`)}>
                        {place.name}
                      </Link>
                    </td>
                    <td>{place.area}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>
      <Section eyebrow="SPOTS" title={t.guide.spots(guide.label)}>
        <PlaceList headingLevel={3} photos places={items} />
      </Section>
      <GuideNavigation current={path} />
    </>
  )
}

export default Page
