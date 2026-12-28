import { Metadata } from "next"
import Link from "next/link"
import { FC } from "react"
import { Breadcrumbs, JsonLd } from "@/components/elements/breadcrumbs"
import { ContentList, Section } from "@/components/elements/content"
import { GuideNavigation } from "@/components/elements/guide-links"
import { formatDate } from "@/lib/date"
import { alternates, getDictionary, localePath } from "@/lib/i18n"
import { SITE_URL } from "@/lib/json-ld"
import {
  getStory,
  getStoryRelated,
  getStorySections,
  STORIES,
  storyPath,
} from "@/lib/stories"

type Props = { params: Promise<{ story: string }> }

export const generateStaticParams = () =>
  STORIES.map(({ slug }) => ({ story: slug }))

export const dynamicParams = false

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { locale, t } = await getDictionary()
  const story = getStory((await params).story)!
  const path = storyPath(story)
  const title = `${story.title}｜${t.siteName}`
  const { description } = story
  return {
    title,
    description,
    alternates: alternates(locale, path),
    openGraph: {
      title,
      description,
      type: "article",
      url: localePath(locale, path),
      publishedTime: story.published_at,
      modifiedTime: story.updated_at,
    },
  }
}

const Page: FC<Props> = async ({ params }) => {
  const { locale, t } = await getDictionary()
  const story = getStory((await params).story)!
  const path = storyPath(story)
  const sections = getStorySections(story)
  const related = getStoryRelated(story)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: story.title,
    description: story.description,
    datePublished: story.published_at,
    dateModified: story.updated_at,
    url: `${SITE_URL}${localePath(locale, path)}`,
  }
  return (
    <>
      <Breadcrumbs
        items={[
          { name: t.guide.heading, href: "/guide/" },
          { name: story.label, href: path },
        ]}
      />
      <JsonLd data={jsonLd} />
      <Section
        description={t.pick.updated(formatDate(story.updated_at, locale))}
        eyebrow="STORY"
        level={1}
        title={story.title}
      >
        <div className="story-lead">
          {story.lead.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <nav aria-label={t.pick.toc} className="pick-toc">
          <ol>
            {sections.map((section, index) => (
              <li key={section.title}>
                <a href={`#story-${index + 1}`}>{section.title}</a>
              </li>
            ))}
          </ol>
        </nav>
      </Section>
      {sections.map((section, index) => (
        <Section
          description={section.lead}
          id={`story-${index + 1}`}
          key={section.title}
          title={section.title}
        >
          <ol className="story-spots">
            {section.spots.map((spot) => (
              <li className="story-spot" key={spot.name}>
                <p className="pick__kicker">
                  <span className="label label--area">{spot.area}</span>
                </p>
                <h3 className="pick__title">{spot.name}</h3>
                <p className="story-spot__scene">{spot.scene}</p>
                <p>{spot.text}</p>
                {spot.place && (
                  <p className="story-spot__place">
                    <Link href={localePath(locale, `/place/${spot.place.id}/`)}>
                      {t.story.place(spot.place.name)}
                    </Link>
                  </p>
                )}
              </li>
            ))}
          </ol>
        </Section>
      ))}
      {related.length > 0 && (
        <Section eyebrow="EVENTS" title={t.story.related}>
          <ContentList contents={related} />
        </Section>
      )}
      <ul className="story-notes">
        {story.notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
      <GuideNavigation current={path} />
    </>
  )
}

export default Page
