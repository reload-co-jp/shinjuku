"use client"

import { useSearchParams } from "next/navigation"
import { FC, ReactNode } from "react"
import { filterByQuery } from "@/lib/search"

export type SearchItem = { key: string | number; text: string; node: ReactNode }

// 静的exportのため全スポット・全記事を受け取り、?q=でクライアント側で絞る
export const SearchResults: FC<{
  places: SearchItem[]
  items: SearchItem[]
  count: string
  empty: string
  placesLabel: string
  contentsLabel: string
}> = ({ places, items, count, empty, placesLabel, contentsLabel }) => {
  const query = useSearchParams().get("q")?.trim() ?? ""
  const placeHits = filterByQuery(places, query)
  const hits = filterByQuery(items, query)
  const total = placeHits.length + hits.length
  return (
    <>
      <p className="empty">
        {query && `「${query}」 `}
        {total ? count.replace("{n}", String(total)) : empty}
      </p>
      {placeHits.length > 0 && (
        <section className="search-group">
          <h2 className="search-group__title">
            {placesLabel}
            <span className="search-group__count">
              {count.replace("{n}", String(placeHits.length))}
            </span>
          </h2>
          <ul className="search-places">
            {placeHits.map((item) => (
              <li key={item.key}>{item.node}</li>
            ))}
          </ul>
        </section>
      )}
      {hits.length > 0 && (
        <section className="search-group">
          {placeHits.length > 0 && (
            <h2 className="search-group__title">
              {contentsLabel}
              <span className="search-group__count">
                {count.replace("{n}", String(hits.length))}
              </span>
            </h2>
          )}
          <div className="card-grid">
            {hits.map((item) => (
              <div key={item.key}>{item.node}</div>
            ))}
          </div>
        </section>
      )}
    </>
  )
}
