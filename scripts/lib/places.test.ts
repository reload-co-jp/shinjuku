import { describe, expect, it } from "vitest"
import placesJson from "@/data/places.json"
import {
  extractVenue,
  findContentPlaceId,
  matchPlaceId,
  normalizePlaceText,
} from "./places.mjs"

const places = [
  { id: "tower", name: "東急歌舞伎町タワー", excludes: ["シネシティ広場"] },
  {
    id: "milano",
    name: "THEATER MILANO-Za",
    aliases: ["MILANO-Za"],
    within: "tower",
  },
  {
    id: "zepp",
    name: "Zepp Shinjuku (TOKYO)",
    aliases: ["Zepp Shinjuku"],
    within: "tower",
  },
  { id: "loft", name: "新宿LOFT", excludes: ["PLUS ONE"] },
  { id: "isetan", name: "伊勢丹新宿店" },
  { id: "kinokuniya", name: "紀伊國屋書店 新宿本店" },
]

describe("places", () => {
  it("全角・空白の表記揺れを吸収する", () => {
    expect(normalizePlaceText("Ｚｅｐｐ　Shinjuku")).toBe("zeppshinjuku")
    expect(matchPlaceId(places, "紀伊國屋書店新宿本店 9階")).toBe("kinokuniya")
  })

  it("別名で一致し、施設内の会場を親施設より優先する", () => {
    expect(matchPlaceId(places, "MILANO-Za(東急歌舞伎町タワー6階)")).toBe(
      "milano"
    )
    expect(
      matchPlaceId(places, "東急歌舞伎町タワー 6階「THEATER MILANO-Za」")
    ).toBe("milano")
    expect(matchPlaceId(places, "東急歌舞伎町タワー 5階")).toBe("tower")
  })

  it("親施設内の複数会場を挙げている場合は親施設にまとめる", () => {
    expect(
      matchPlaceId(
        places,
        "東急歌舞伎町タワー 2階FIRST STAGE、9階 THEATER MILANO-Za"
      )
    ).toBe("tower")
  })

  it("除外語・周辺表記・複数施設は紐付けない", () => {
    expect(matchPlaceId(places, "新宿LOFT/PLUS ONE")).toBeNull()
    expect(
      matchPlaceId(places, "シネシティ広場(東急歌舞伎町タワー前)")
    ).toBeNull()
    expect(matchPlaceId(places, "伊勢丹新宿店近くのビル")).toBeNull()
    expect(matchPlaceId(places, "新宿LOFT、伊勢丹新宿店")).toBeNull()
    expect(matchPlaceId(places, null)).toBeNull()
  })

  it("店名の「油そば」などは周辺表記とみなさない", () => {
    const shops = [{ id: "kirinji", name: "大阪油そば きりん寺" }]
    expect(matchPlaceId(shops, "大阪油そば きりん寺")).toBe("kirinji")
    expect(matchPlaceId(places, "伊勢丹新宿店そばの広場")).toBeNull()
  })

  it("本文の会場行から施設を引く", () => {
    const body =
      "導入\n\n## 開催概要\n\n- 期間:12月1日\n- **会場**:Zepp Shinjuku (TOKYO)\n"
    expect(extractVenue(body)).toBe("Zepp Shinjuku (TOKYO)")
    expect(findContentPlaceId(places, { place_name: null, body })).toBe("zepp")
    expect(findContentPlaceId(places, { place_name: "新宿LOFT", body })).toBe(
      "loft"
    )
  })

  it("places.json の within・別名が正しい", () => {
    const ids = new Set(placesJson.map((place) => place.id))
    expect(ids.size).toBe(placesJson.length)
    for (const place of placesJson as { id: string; within?: string }[]) {
      if (place.within) expect(ids.has(place.within)).toBe(true)
    }
    // 各施設の正式名は自分自身に一致する
    for (const place of placesJson) {
      expect(matchPlaceId(placesJson, place.name)).toBe(place.id)
    }
  })
})
