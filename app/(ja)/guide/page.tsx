import { Metadata } from "next"
import Link from "next/link"
import { FC } from "react"
import { Breadcrumbs } from "@/components/elements/breadcrumbs"
import { Section } from "@/components/elements/content"
import { GuideNavigation } from "@/components/elements/guide-links"
import { getGuidePlaces, GUIDES } from "@/lib/guides"
import { alternates, getDictionary, localePath } from "@/lib/i18n"

export const generateMetadata = async (): Promise<Metadata> => {
  const { locale, t } = await getDictionary()
  const title = `${t.guide.listTitle}｜${t.siteName}`
  const description = t.guide.listDescription
  return {
    title,
    description,
    alternates: alternates(locale, "/guide/"),
    openGraph: {
      title,
      description,
      type: "website",
      url: localePath(locale, "/guide/"),
    },
  }
}

const Page: FC = async () => {
  const { locale, t } = await getDictionary()
  return (
    <>
      <Breadcrumbs items={[{ name: t.guide.heading, href: "/guide/" }]} />
      <Section
        description={t.guide.listDescription}
        eyebrow="GUIDE"
        level={1}
        title={t.guide.listTitle}
      >
        <ul className="nearby-list">
          {GUIDES.map((guide) => (
            <li key={guide.slug}>
              <Link href={localePath(locale, `/guide/${guide.slug}/`)}>
                {guide.title}
              </Link>
              <span>{t.guide.count(getGuidePlaces(guide).length)}</span>
            </li>
          ))}
        </ul>
      </Section>
      <GuideNavigation />
    </>
  )
}

export default Page
