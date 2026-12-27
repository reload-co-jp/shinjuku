import { describe, expect, it } from "vitest"
import { getContent } from "./data"
import { getFeature } from "./features"
import { getPick, getPickSections, pickPath, PICKS } from "./picks"

describe("picks", () => {
  it("親の特集が存在し、URL が重複しない", () => {
    for (const pick of PICKS) expect(getFeature(pick.feature)).toBeDefined()
    expect(new Set(PICKS.map(pickPath)).size).toBe(PICKS.length)
  })

  it("選んだ記事がすべて存在し、重複せず、ひとことがある", () => {
    for (const pick of PICKS) {
      const items = pick.sections.flatMap(({ items }) => items)
      expect(new Set(items.map(({ id }) => id)).size).toBe(items.length)
      for (const { id, comment } of items) {
        expect(getContent(id), `id ${id}`).toBeDefined()
        expect(comment.length).toBeGreaterThan(0)
      }
    }
  })

  it("記事の残っている見出しだけを返す", () => {
    const pick = getPick("new-year", "2026-2027")!
    expect(getPickSections(pick)).toHaveLength(pick.sections.length)
  })
})
