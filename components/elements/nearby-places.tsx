import Link from "next/link"
import { FC } from "react"
import { Section } from "@/components/elements/content"
import { localizePlace } from "@/lib/data"
import { getDictionary, localePath } from "@/lib/i18n"
import { Place } from "@/lib/types"

// 周辺のスポット・飲食店を近い順に並べる。該当なしなら見出しごと出さない
export const NearbyPlaces: FC<{
  title: string
  items: { place: Place; meters: number }[]
  more?: { href: string; label: string }
}> = async ({ title, items, more }) => {
  const { locale, t } = await getDictionary()
  if (items.length === 0) return null
  return (
    <Section more={more} title={title}>
      <ul className="nearby-list">
        {items.map(({ place, meters }) => (
          <li key={place.id}>
            <Link href={localePath(locale, `/place/${place.id}/`)}>
              {localizePlace(place, locale).name}
            </Link>
            <span>
              {t.placeTypes[place.type]}・{t.place.distance(meters)}
            </span>
          </li>
        ))}
      </ul>
    </Section>
  )
}
