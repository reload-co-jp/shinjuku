import { describe, expect, it } from "vitest"
import { getContent, getPlace } from "./data"
import { STORIES, storyPath } from "./stories"

describe("stories", () => {
  it("URL が重複しない", () => {
    const paths = STORIES.map(storyPath)
    expect(new Set(paths).size).toBe(paths.length)
  })

  it("紹介する場所・関連記事が存在する", () => {
    for (const story of STORIES) {
      for (const { spots } of story.sections)
        for (const spot of spots) {
          if (spot.place) expect(getPlace(spot.place), spot.place).toBeDefined()
          expect(spot.text, spot.name).not.toBe("")
        }
      for (const id of story.related)
        expect(getContent(id), String(id)).toBeDefined()
    }
  })
})
