import { Metadata } from "next"
import Link from "next/link"
import { FC } from "react"
import { Breadcrumbs } from "@/components/elements/breadcrumbs"
import { Section } from "@/components/elements/content"
import { ImageCreditNote } from "@/components/elements/image-credit"
import { localizePlace, places } from "@/lib/data"
import { alternates, getDictionary, localePath } from "@/lib/i18n"

export const generateMetadata = async (): Promise<Metadata> => {
  const { locale, t } = await getDictionary()
  return {
    title: t.credits.title,
    description: t.credits.description,
    alternates: alternates(locale, "/credits/"),
  }
}

const Page: FC = async () => {
  const { locale, t } = await getDictionary()
  const credited = places.filter((place) => place.image_credit)
  return (
    <>
      <Breadcrumbs items={[{ name: t.credits.heading, href: "/credits/" }]} />
      <Section description={t.credits.lead} level={1} title={t.credits.heading}>
        <ul className="nearby-list">
          {credited.map((place) => (
            <li key={place.id}>
              <Link href={localePath(locale, `/place/${place.id}/`)}>
                {localizePlace(place, locale).name}
              </Link>
              <ImageCreditNote credit={place.image_credit!} />
            </li>
          ))}
        </ul>
      </Section>
    </>
  )
}

export default Page
