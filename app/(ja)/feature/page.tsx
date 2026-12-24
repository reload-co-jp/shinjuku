import { Metadata } from "next"
import { FC } from "react"
import { Breadcrumbs, LinkList } from "@/components/elements/breadcrumbs"
import { ContentList, Section } from "@/components/elements/content"
import { EventNavigation } from "@/components/elements/event-hub"
import { PlaceList } from "@/components/elements/place-list"
import {
  FEATURES,
  getActiveFeatures,
  getFeatureContents,
  getFeaturePlaces,
} from "@/lib/features"
import { alternates, getDictionary, localePath } from "@/lib/i18n"

export const generateMetadata = async (): Promise<Metadata> => {
  const { locale, t } = await getDictionary()
  const title = `${t.feature.listTitle}｜${t.siteName}`
  const description = t.feature.listDescription
  return {
    title,
    description,
    alternates: alternates(locale, "/feature/"),
    openGraph: {
      title,
      description,
      type: "website",
      url: localePath(locale, "/feature/"),
    },
  }
}

const Page: FC = async () => {
  const { locale, t } = await getDictionary()
  return (
    <>
      <Breadcrumbs items={[{ name: t.feature.heading, href: "/feature/" }]} />
      <Section
        description={t.feature.listDescription}
        eyebrow="FEATURE"
        level={1}
        title={t.feature.listTitle}
      >
        <LinkList
          links={FEATURES.map(({ slug, label }) => ({
            name: label,
            href: `/feature/${slug}/`,
          }))}
        />
      </Section>
      {getActiveFeatures().map((feature) => (
        <Section
          description={feature.lead}
          key={feature.slug}
          more={{
            href: localePath(locale, `/feature/${feature.slug}/`),
            label: t.home.viewAll,
          }}
          title={feature.title}
        >
          {getFeatureContents(feature).current.length > 0 ? (
            <ContentList
              contents={getFeatureContents(feature).current.slice(0, 3)}
            />
          ) : (
            <PlaceList
              headingLevel={3}
              places={getFeaturePlaces(feature).slice(0, 3)}
            />
          )}
        </Section>
      ))}
      <EventNavigation />
    </>
  )
}

export default Page
