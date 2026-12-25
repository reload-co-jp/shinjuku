import { Metadata } from "next"
import Link from "next/link"
import { FC } from "react"
import { Breadcrumbs } from "@/components/elements/breadcrumbs"
import { Section } from "@/components/elements/content"
import { ImageCreditNote } from "@/components/elements/image-credit"
import { localizePlace, places } from "@/lib/data"
import { getGuideImage, GUIDES } from "@/lib/guides"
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
          <li>
            <Link href={localePath(locale, "/")}>トップページ</Link>
            <ImageCreditNote
              credit={{
                author: "一颯 山地",
                license: "Unsplash License",
                license_url: "https://unsplash.com/ja/license",
                source_url:
                  "https://unsplash.com/ja/%E5%86%99%E7%9C%9F/%E3%83%8D%E3%82%AA%E3%83%B3%E3%82%84%E4%BA%A4%E9%80%9A%E9%81%93%E3%81%8C%E5%BA%83%E3%81%8C%E3%82%8B%E6%B4%BB%E6%B0%97%E3%81%82%E3%82%8B%E8%A1%97%E4%B8%A6%E3%81%BF-TAKDYTpd_TE?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText",
              }}
            />
          </li>
          {GUIDES.map(({ slug, label }) => {
            const image = getGuideImage(slug)
            return (
              image && (
                <li key={slug}>
                  <Link href={localePath(locale, `/guide/${slug}/`)}>
                    {t.guide.link(label)}
                  </Link>
                  <ImageCreditNote credit={image.image_credit} />
                </li>
              )
            )
          })}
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
