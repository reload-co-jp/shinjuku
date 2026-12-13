import { getLatestContents } from "@/lib/data"
import { getDictionary } from "@/lib/i18n"
import { escapeXml, SITE_URL } from "@/lib/json-ld"
import { CATEGORIES } from "@/lib/types"

export const dynamic = "force-static"

// RSSフィード。Google Discoverの「フォロー」とGoogle News(パブリッシャーセンター)の
// フィード登録に使う。画像は media:content で渡す
const rfc822 = (date: string): string =>
  new Date(`${date}T00:00:00+09:00`).toUTCString()

export const GET = async () => {
  const { t } = await getDictionary()
  const items = getLatestContents(50)
  const imageType = (src: string) =>
    src.endsWith(".png")
      ? "image/png"
      : src.endsWith(".webp")
        ? "image/webp"
        : src.endsWith(".gif")
          ? "image/gif"
          : "image/jpeg"
  const xmlItems = items
    .map((c) => {
      const url = `${SITE_URL}/content/${c.id}/`
      return `<item>
<title>${escapeXml(c.title)}</title>
<link>${url}</link>
<guid isPermaLink="true">${url}</guid>
<pubDate>${rfc822(c.published_at)}</pubDate>
<category>${escapeXml(CATEGORIES[c.category])}</category>
<description>${escapeXml(c.summary)}</description>${
        c.image_url
          ? `
<media:content url="${escapeXml(SITE_URL + c.image_url)}" medium="image" type="${imageType(c.image_url)}" />`
          : ""
      }
</item>`
    })
    .join("\n")
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
<channel>
<title>${escapeXml(t.siteName)}</title>
<link>${SITE_URL}/</link>
<description>${escapeXml(t.siteDescription)}</description>
<language>ja</language>
<atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
<image><url>${SITE_URL}/opengraph-image.png</url><title>${escapeXml(t.siteName)}</title><link>${SITE_URL}/</link></image>
${items[0] ? `<lastBuildDate>${rfc822(items[0].published_at)}</lastBuildDate>\n` : ""}${xmlItems}
</channel>
</rss>`,
    { headers: { "Content-Type": "application/rss+xml" } }
  )
}
