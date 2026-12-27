import { Metadata } from "next"
import Link from "next/link"
import { FC } from "react"
import { Breadcrumbs, JsonLd } from "@/components/elements/breadcrumbs"
import {
  AreaLabel,
  cardDate,
  CategoryLabel,
  localized,
  Media,
  Section,
  StatusBadge,
} from "@/components/elements/content"
import {
  EventNavigation,
  itemListJsonLd,
} from "@/components/elements/event-hub"
import { formatDate } from "@/lib/date"
import { getFeature } from "@/lib/features"
import { alternates, getDictionary, localePath } from "@/lib/i18n"
import { getPick, getPickSections, pickPath, PICKS } from "@/lib/picks"

type Props = { params: Promise<{ feature: string; pick: string }> }

export const generateStaticParams = () =>
  PICKS.map(({ feature, slug }) => ({ feature, pick: slug }))

export const dynamicParams = false

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { locale, t } = await getDictionary()
  const { feature, pick: slug } = await params
  const pick = getPick(feature, slug)!
  const path = pickPath(pick)
  const title = `${pick.title}｜${t.siteName}`
  const { description } = pick
  return {
    title,
    description,
    alternates: alternates(locale, path),
    openGraph: {
      title,
      description,
      type: "article",
      url: localePath(locale, path),
      publishedTime: pick.published_at,
      modifiedTime: pick.updated_at,
    },
  }
}

const Page: FC<Props> = async ({ params }) => {
  const { locale, t } = await getDictionary()
  const { feature: featureSlug, pick: slug } = await params
  const pick = getPick(featureSlug, slug)!
  const feature = getFeature(pick.feature)!
  const path = pickPath(pick)
  const sections = getPickSections(pick)
  return (
    <>
      <Breadcrumbs
        items={[
          { name: t.feature.heading, href: "/feature/" },
          { name: feature.label, href: `/feature/${feature.slug}/` },
          { name: pick.label, href: path },
        ]}
      />
      <JsonLd
        data={itemListJsonLd(
          sections.flatMap(({ entries }) =>
            entries.map(({ content }) => content.id)
          ),
          locale
        )}
      />
      <Section
        description={
          <>
            {pick.lead}
            <br />
            {t.pick.updated(formatDate(pick.updated_at, locale))}
          </>
        }
        eyebrow="PICK UP"
        level={1}
        title={pick.title}
      >
        <nav aria-label={t.pick.toc} className="pick-toc">
          <ol>
            {sections.map((section, index) => (
              <li key={section.title}>
                <a href={`#pick-${index + 1}`}>{section.title}</a>
              </li>
            ))}
          </ol>
        </nav>
      </Section>
      {sections.map((section, index) => (
        <Section
          description={section.lead}
          id={`pick-${index + 1}`}
          key={section.title}
          title={section.title}
        >
          <ol className="pick-list">
            {section.entries.map(({ content: original, comment }) => {
              const { content, place } = localized(original, locale)
              const date = cardDate(content)
              return (
                <li key={content.id}>
                  <article className="pick">
                    <Media
                      className="pick__media"
                      content={original}
                      locale={locale}
                      sizes="(min-width: 720px) 18rem, 100vw"
                    >
                      <span className="card__badge">
                        <StatusBadge content={original} locale={locale} />
                      </span>
                    </Media>
                    <div className="pick__body">
                      <p className="pick__kicker">
                        <CategoryLabel
                          category={content.category}
                          locale={locale}
                        />
                        <AreaLabel area={content.area} locale={locale} />
                      </p>
                      <h3 className="pick__title">
                        <Link
                          href={localePath(locale, `/content/${content.id}/`)}
                        >
                          {content.title}
                        </Link>
                      </h3>
                      <p className="card__meta">
                        {date && <span className="card__date">{date}</span>}
                        {date && place && " · "}
                        {place?.name}
                      </p>
                      <p className="pick__comment">{comment}</p>
                    </div>
                  </article>
                </li>
              )
            })}
          </ol>
        </Section>
      ))}
      <p className="pick-more">
        <Link href={localePath(locale, `/feature/${feature.slug}/`)}>
          {t.feature.link(feature.label)}
        </Link>
      </p>
      <EventNavigation current={path} />
    </>
  )
}

export default Page
