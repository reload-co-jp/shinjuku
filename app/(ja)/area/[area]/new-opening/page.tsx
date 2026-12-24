import { Metadata } from "next"
import { FC } from "react"
import {
  Breadcrumbs,
  JsonLd,
  LinkList,
} from "@/components/elements/breadcrumbs"
import { ContentList, Section } from "@/components/elements/content"
import {
  EventNavigation,
  itemListJsonLd,
} from "@/components/elements/event-hub"
import { getAreaOpenings, openingAreas } from "@/lib/data"
import { formatDate, jstDateString } from "@/lib/date"
import { alternates, getDictionary, localePath } from "@/lib/i18n"
import { Area } from "@/lib/types"

type Props = { params: Promise<{ area: Area }> }

export const generateStaticParams = () => openingAreas.map((area) => ({ area }))

export const dynamicParams = false

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { area } = await params
  const { locale, t } = await getDictionary()
  const path = `/area/${area}/new-opening/`
  const title = `${t.opening.title(t.areas[area])}｜${t.siteName}`
  const description = t.opening.description(
    t.areas[area],
    getAreaOpenings(area).length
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
  const openings = getAreaOpenings(area)
  return (
    <>
      <Breadcrumbs
        items={[
          { name: t.nav.areas, href: "/area/" },
          { name, href: `/area/${area}/` },
          { name: t.nav.newOpening, href: `/area/${area}/new-opening/` },
        ]}
      />
      <JsonLd
        data={itemListJsonLd(
          openings.map((content) => content.id),
          locale
        )}
      />
      <Section
        description={
          <>
            {t.opening.description(name, openings.length)}
            <br />
            {t.opening.updated(formatDate(jstDateString(), locale))}
          </>
        }
        eyebrow="NEW OPEN"
        level={1}
        title={t.opening.title(name)}
      >
        <ContentList contents={openings} />
      </Section>
      <Section eyebrow="AREAS" title={t.opening.otherAreas}>
        <LinkList
          links={[
            {
              name: t.categoryTitles.new_opening,
              href: "/category/new_opening/",
            },
            ...openingAreas
              .filter((other) => other !== area)
              .map((other) => ({
                name: t.opening.link(t.areas[other]),
                href: `/area/${other}/new-opening/`,
              })),
          ]}
        />
      </Section>
      <EventNavigation />
    </>
  )
}

export default Page
