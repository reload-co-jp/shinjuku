import { FC } from "react"
import { LinkList } from "@/components/elements/breadcrumbs"
import { Section } from "@/components/elements/content"
import { gourmetAreas } from "@/lib/area-gourmet"
import { GUIDES } from "@/lib/guides"
import { getDictionary } from "@/lib/i18n"
import { STATION_PAGES } from "@/lib/station-pages"
import { STORIES, storyPath } from "@/lib/stories"

// 目的別ガイド・エリア別グルメ・読みもの・駅別ページへの導線
export const GuideNavigation: FC<{ current?: string }> = async ({
  current,
}) => {
  const { t } = await getDictionary()
  const others = ({ href }: { href: string }) => href !== current
  const stories = STORIES.map((story) => ({
    name: story.label,
    href: storyPath(story),
  })).filter(others)
  return (
    <>
      <Section eyebrow="GUIDE" title={t.guide.byGuide}>
        <LinkList
          links={GUIDES.map(({ slug, label }) => ({
            name: label,
            href: `/guide/${slug}/`,
          })).filter(others)}
        />
      </Section>
      <Section eyebrow="GOURMET" title={t.gourmet.byArea}>
        <LinkList
          links={gourmetAreas
            .map((area) => ({
              name: t.gourmet.label(t.areas[area]),
              href: `/area/${area}/gourmet/`,
            }))
            .filter(others)}
        />
      </Section>
      {stories.length > 0 && (
        <Section eyebrow="STORY" title={t.story.heading}>
          <LinkList links={stories} />
        </Section>
      )}
      <Section eyebrow="STATIONS" title={t.station.byStation}>
        <LinkList
          links={STATION_PAGES.map(({ slug, station }) => ({
            name: t.station.label(station.name),
            href: `/station/${slug}/`,
          })).filter(others)}
        />
      </Section>
    </>
  )
}
