import { Metadata } from "next"
import { FC } from "react"
import { Breadcrumbs, LinkList } from "@/components/elements/breadcrumbs"
import { Section } from "@/components/elements/content"
import { GuideNavigation } from "@/components/elements/guide-links"
import { PlaceList } from "@/components/elements/place-list"
import {
  AREA_GOURMET_LEADS,
  getAreaGourmet,
  getAreaGourmetPlaces,
  getAreaGuides,
  gourmetAreas,
} from "@/lib/area-gourmet"
import { formatDate } from "@/lib/date"
import { alternates, getDictionary, localePath } from "@/lib/i18n"
import { Area } from "@/lib/types"

type Props = { params: Promise<{ area: Area }> }

export const generateStaticParams = () => gourmetAreas.map((area) => ({ area }))

export const dynamicParams = false

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { area } = await params
  const { locale, t } = await getDictionary()
  const path = `/area/${area}/gourmet/`
  const title = `${t.gourmet.title(t.areas[area])}｜${t.siteName}`
  const description = t.gourmet.description(
    t.areas[area],
    getAreaGourmetPlaces(area).length,
    getAreaGourmet(area).map(({ type }) => t.placeTypes[type])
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
  const { area } = await params
  const { locale, t } = await getDictionary()
  const name = t.areas[area]
  const path = `/area/${area}/gourmet/`
  const items = getAreaGourmetPlaces(area)
  const guides = getAreaGuides(area)
  const checked = items
    .map(({ updated_at }) => updated_at)
    .sort()
    .at(-1)!
  return (
    <>
      <Breadcrumbs
        items={[
          { name: t.nav.areas, href: "/area/" },
          { name, href: `/area/${area}/` },
          { name: t.gourmet.crumb, href: path },
        ]}
      />
      <Section
        description={
          <>
            {AREA_GOURMET_LEADS[area]}
            <br />
            {t.guide.checked(items.length, formatDate(checked, locale))}
          </>
        }
        eyebrow="GOURMET"
        level={1}
        title={t.gourmet.title(name)}
      >
        {null}
      </Section>
      {guides.length > 0 && (
        <Section eyebrow="GUIDE" title={t.gourmet.byGenre(name)}>
          <LinkList
            links={guides.map(({ guide, count }) => ({
              name: t.gourmet.guide(guide.label, count),
              href: `/guide/${guide.slug}/`,
            }))}
          />
        </Section>
      )}
      {getAreaGourmet(area).map(({ type, places }) => (
        <Section key={type} title={t.gourmet.section(name, t.placeTypes[type])}>
          <PlaceList headingLevel={3} places={places} />
        </Section>
      ))}
      <GuideNavigation current={path} />
    </>
  )
}

export default Page
