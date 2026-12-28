import { existsSync } from "fs"
import { describe, expect, it } from "vitest"
import guideImages from "@/data/guide-images.json"
import { isFreeLicense } from "@/scripts/fetch-place-images.mjs"
import { getPlace } from "./data"
import { getGuide, getGuidePlaces, GUIDES, parseHours } from "./guides"
import {
  getStationPlaces,
  STATION_MIN_PLACES,
  STATION_PAGES,
} from "./station-pages"
import { GOURMET_PLACE_TYPES } from "./types"

const ids = (slug: string) =>
  getGuidePlaces(getGuide(slug)!).map(({ id }) => id)

describe("parseHours", () => {
  it("曜日別・翌日・24時間の表記を読み取る", () => {
    expect(parseHours("平日16:00〜24:00、土日祝11:30〜翌1:30(無休)")).toEqual([
      { open: 16, close: 24 },
      { open: 11.5, close: 25.5 },
    ])
    expect(parseHours("24時間(無休)")).toEqual([{ open: 0, close: 48 }])
    expect(parseHours("火〜金祝24時間、月6:00〜24:00(日定休)")).toEqual([
      { open: 0, close: 48 },
    ])
    expect(parseHours(null)).toEqual([])
  })
})

describe("guides", () => {
  it("すべてのガイドに十分な件数がある", () => {
    for (const guide of GUIDES)
      expect(getGuidePlaces(guide).length, guide.slug).toBeGreaterThanOrEqual(8)
  })

  it("個別に指定した施設が存在する", () => {
    expect(getPlace("berg")?.description).toContain("朝7時")
  })

  it("営業時間で昼飲み・深夜営業を分ける", () => {
    expect(ids("hirunomi")).toContain("banpaiya-omoide")
    expect(ids("hirunomi")).not.toContain("aburi-shimizu-omoide")
    expect(ids("late-night")).toContain("aburi-shimizu-omoide")
    expect(ids("late-night")).toContain("edinburgh")
    expect(ids("late-night")).not.toContain("banpaiya-omoide")
  })

  it("老舗に平成以降の創業を含めない", () => {
    expect(ids("shinise")).toContain("tsunahachi")
    expect(ids("shinise")).not.toContain("menya-musashi")
  })
})

describe("ガチ中華", () => {
  it("タグ付きの店のみを集め、町中華を含めない", () => {
    expect(ids("gachi-chuka")).toContain("maji-menggu-roubing")
    expect(ids("gachi-chuka")).not.toContain("gifuya")
  })

  it("営業時間を読み取れ、深夜営業の店は深夜営業のガイドにも載る", () => {
    for (const { id, opening_hours } of getGuidePlaces(
      getGuide("gachi-chuka")!
    ))
      expect(parseHours(opening_hours).length, id).toBeGreaterThan(0)
    expect(ids("late-night")).toContain("haidilao-shinjuku")
  })
})

describe("ネパール料理", () => {
  it("タグ付きの店を集め、営業時間を読み取れる", () => {
    expect(ids("nepal")).toContain("aangan-shinokubo")
    expect(ids("nepal")).not.toContain("tanghuo-shinokubo")
    for (const { id, opening_hours } of getGuidePlaces(getGuide("nepal")!))
      expect(parseHours(opening_hours).length, id).toBeGreaterThan(0)
  })
})

describe("麻辣湯・とんかつ・純喫茶", () => {
  it.each([
    ["malatang", "haomeiwei-shinokubo", "sangu-maocai"],
    ["tonkatsu", "ohroji", "tsunahachi"],
    ["kissa", "lambre", "82cafe-shinokubo"],
  ])(
    "%s はタグ付きの店のみを集め、営業時間を読み取れる",
    (slug, shop, other) => {
      expect(ids(slug)).toContain(shop)
      expect(ids(slug)).not.toContain(other)
      for (const { id, opening_hours } of getGuidePlaces(getGuide(slug)!))
        expect(parseHours(opening_hours).length, id).toBeGreaterThan(0)
    }
  )
})

describe("料理・目的別のガイド", () => {
  it.each([
    ["korean", "kindarai-shinokubo", "the-mala-shinokubo"],
    ["samgyeopsal", "soban-shinokubo", "jongno-nene-chicken"],
    ["yakiniku", "hitsuji-lodge-waseda", "bonzu-omoide"],
    ["steak-hamburg", "masuo-takadanobaba", "jisaku-omoide"],
    ["italian", "ristorante-diritto", "le-bretagne-kagurazaka"],
    ["okonomiyaki-monja", "momoka-shinjuku", "teppanyaki-en-kabukicho"],
    ["curry", "nakamuraya-manna", "momo-shinokubo"],
    ["asian", "michan-shinokubo", "sherpa-asian-hub"],
    ["world-cuisine", "sungari-sanchome", "ristorante-diritto"],
    ["seafood", "marukou-suisan-shinjuku", "menya-musashi"],
    ["nihonshu", "kanae", "sasuke-golden-gai"],
    ["private-room", "osaketo-kagurazaka", "sakai-kabukicho"],
    ["tabehodai", "rikimaru-kabukicho", "kuroki-shinjuku"],
    ["takadanobaba-ramen", "daytosay", "fuunji"],
    ["morning", "shinpachi-gyoen", "rikimaru-kabukicho"],
  ])("%s は該当する店のみを集める", (slug, shop, other) => {
    expect(ids(slug)).toContain(shop)
    expect(ids(slug)).not.toContain(other)
    for (const { id, type } of getGuidePlaces(getGuide(slug)!))
      expect(GOURMET_PLACE_TYPES, id).toContain(type)
  })
})

describe("station pages", () => {
  it("徒歩圏のスポットがしきい値以上の駅のみ", () => {
    expect(STATION_PAGES.length).toBeGreaterThan(0)
    for (const { station } of STATION_PAGES)
      expect(getStationPlaces(station).length).toBeGreaterThanOrEqual(
        STATION_MIN_PLACES
      )
  })
})

describe("ガイドの料理写真", () => {
  it("対象のガイドが存在し、画像とクレジットがそろう", () => {
    for (const [slug, image] of Object.entries(guideImages)) {
      expect(getGuide(slug), slug).toBeDefined()
      expect(existsSync(`public${image.image_url}`), slug).toBe(true)
      expect(isFreeLicense(image.image_credit.license), slug).toBe(true)
    }
  })
})
