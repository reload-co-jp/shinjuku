import { describe, expect, it } from "vitest"
import { getAreaOpenings, OPENING_MIN_CONTENTS, openingAreas } from "./data"
import {
  FEATURES,
  getActiveFeatures,
  getFeature,
  getFeatureContents,
  getFeaturePlaces,
} from "./features"

const now = new Date("2026-12-24T12:00:00+09:00")
const ids = (slug: string, date = now) => {
  const { current, past } = getFeatureContents(getFeature(slug)!, date)
  return {
    current: current.map(({ id }) => id),
    past: past.map(({ id }) => id),
  }
}

describe("features", () => {
  it("slug が重複せず、年に依存する文言を含まない", () => {
    expect(new Set(FEATURES.map(({ slug }) => slug)).size).toBe(FEATURES.length)
    for (const { slug, title, description } of FEATURES)
      expect(`${slug}${title}${description}`).not.toMatch(/20\d\d/)
  })

  it("placeIds はすべて存在し、見出しがある", () => {
    for (const feature of FEATURES) {
      expect(getFeaturePlaces(feature)).toHaveLength(
        feature.placeIds?.length ?? 0
      )
      if (feature.placeIds) expect(feature.placesTitle).toBeTruthy()
    }
  })

  it("記事をタイトルの語で集め、除外語・指定IDを反映する", () => {
    expect(ids("fukubukuro").current).toEqual(
      expect.arrayContaining([1080, 1126, 1127])
    )
    expect(ids("hotel-buffet").current).toContain(1215)
    expect(ids("hotel-buffet").current).not.toContain(408)
  })

  it("終了した記事は過去の情報に移り、終了日不明の記事も残り続けない", () => {
    const later = new Date("2027-06-01T12:00:00+09:00")
    expect(ids("christmas").current).toContain(9)
    expect(ids("christmas", later).current).toEqual([])
    expect(ids("christmas", later).past).toContain(9)
    expect(getActiveFeatures(later).map(({ slug }) => slug)).not.toContain(
      "christmas"
    )
  })

  it("初詣は記事がなくても時期中のみ導線を出す", () => {
    const active = (date: string) =>
      getActiveFeatures(new Date(`${date}T12:00:00+09:00`)).map(
        ({ slug }) => slug
      )
    expect(active("2027-12-20")).toContain("hatsumode")
    expect(active("2028-01-10")).toContain("hatsumode")
    expect(active("2027-06-01")).not.toContain("hatsumode")
  })

  it("開始日順に並び、日付のない記事は後ろ", () => {
    const starts = getFeatureContents(getFeature("new-year")!, now).current.map(
      ({ start_at }) => start_at ?? "9999"
    )
    expect(starts).toEqual([...starts].sort())
  })
})

describe("openingAreas", () => {
  it("しきい値以上のエリアのみ、新規オープンの記事だけを返す", () => {
    expect(openingAreas).toContain("shinokubo")
    for (const area of openingAreas) {
      const openings = getAreaOpenings(area)
      expect(openings.length).toBeGreaterThanOrEqual(OPENING_MIN_CONTENTS)
      expect(
        openings.every((c) => c.category === "new_opening" && c.area === area)
      ).toBe(true)
    }
  })
})
