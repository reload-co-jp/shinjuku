import { describe, expect, it } from "vitest"
import {
  getAreaGourmetPlaces,
  getAreaGuides,
  getGourmetAreaOfPlace,
  GOURMET_MIN_PLACES,
  gourmetAreas,
} from "./area-gourmet"
import { getPlace } from "./data"

describe("エリア別グルメ", () => {
  it("飲食店がしきい値以上のエリアのみ", () => {
    expect(gourmetAreas).toContain("kabukicho")
    for (const area of gourmetAreas)
      expect(getAreaGourmetPlaces(area).length, area).toBeGreaterThanOrEqual(
        GOURMET_MIN_PLACES
      )
  })

  it("エリア内の飲食店だけを集める", () => {
    const ids = getAreaGourmetPlaces("takadanobaba").map(({ id }) => id)
    expect(ids).toContain("daytosay")
    expect(ids).toContain("jumonji-waseda")
    expect(ids).not.toContain("hanazono-jinja")
    expect(ids).not.toContain("fuunji")
  })

  it("エリアの店が複数載っているガイドを件数の多い順に返す", () => {
    const guides = getAreaGuides("shinokubo")
    expect(guides[0].guide.slug).toBe("korean")
    expect(guides.map(({ guide }) => guide.slug)).not.toContain("golden-gai")
  })

  it("施設からエリアを引ける(飲食店以外は対象外)", () => {
    expect(getGourmetAreaOfPlace(getPlace("daytosay")!)).toBe("takadanobaba")
    expect(getGourmetAreaOfPlace(getPlace("hanazono-jinja")!)).toBeUndefined()
  })
})
