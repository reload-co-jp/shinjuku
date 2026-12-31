import { describe, expect, it } from "vitest"
import {
  contents,
  getArchiveMonths,
  ARCHIVE_MIN_EVENTS,
  getContentsByCategory,
  getEventsInPeriod,
  getUpcomingDaysEvents,
  getMonthEvents,
  getNearbyEvents,
  getNearbyPlaces,
  getPlaceContents,
  getRelatedContents,
  getLatestContents,
  getOngoingContentsByCategory,
  getPlace,
  getThemeEvents,
  isConfirmedEnded,
  places,
} from "./data"

describe("data", () => {
  it("places / contents が読み込まれる", () => {
    expect(places.length).toBeGreaterThan(0)
    expect(contents.length).toBeGreaterThan(0)
  })

  it("getThemeEvents はタグ付きの終了していないイベントのみ返す", () => {
    const now = new Date("2026-11-17T12:00:00+09:00")
    const events = getThemeEvents("free", now)
    expect(
      events.every(
        (content) => (content.end_at ?? content.start_at)! >= "2026-11-17"
      )
    ).toBe(true)
  })

  it("getPlace はIDで取得できる", () => {
    expect(getPlace("hanazono-jinja")?.name).toBe("花園神社")
    expect(getPlace("unknown")).toBeUndefined()
  })

  it("getLatestContents は公開日降順", () => {
    const latest = getLatestContents()
    for (let i = 1; i < latest.length; i++) {
      expect(latest[i - 1].published_at >= latest[i].published_at).toBe(true)
    }
  })

  it("getContentsByCategory は該当カテゴリのみ返す", () => {
    const popups = getContentsByCategory("popup")
    expect(popups.length).toBeGreaterThan(0)
    expect(popups.every((content) => content.category === "popup")).toBe(true)
  })

  it("getEventsInPeriod は期間重複イベントを返す", () => {
    const events = getEventsInPeriod("2026-11-12", "2026-11-12")
    expect(events.some((event) => event.id === 3)).toBe(true)
    expect(events.some((event) => event.id === 9)).toBe(false)
  })

  it("getEventsInPeriod は開始が近い順(開催中は開始が新しい順で先頭)", () => {
    const from = "2026-11-05"
    const key = (start: string) => (start > from ? start : from)
    const starts = getEventsInPeriod(from, "2026-12-31").map(
      (event) => event.start_at ?? ""
    )
    for (let i = 1; i < starts.length; i++) {
      const [a, b] = [starts[i - 1], starts[i]]
      expect(key(a) < key(b) || (key(a) === key(b) && a >= b)).toBe(true)
    }
  })

  it("getUpcomingDaysEvents は今日〜明後日の期間と重複するイベントを返す", () => {
    const now = new Date("2026-11-05T12:00:00+09:00")
    const expected = getEventsInPeriod("2026-11-05", "2026-11-07")
    expect(getUpcomingDaysEvents(now)).toEqual(expected)
  })

  it("getOngoingContentsByCategory は開催中のみ返す", () => {
    const ongoing = getOngoingContentsByCategory(
      "illumination",
      new Date("2026-11-12T12:00:00+09:00")
    )
    // 取得スクリプトで記事が増えるため、IDの固定値ではなく条件を検査する
    expect(ongoing.map((content) => content.id)).toEqual(
      expect.arrayContaining([3, 4])
    )
    for (const content of ongoing) {
      expect(content.category).toBe("illumination")
      expect(content.start_at! <= "2026-11-12").toBe(true)
      expect((content.end_at ?? content.start_at)! >= "2026-11-12").toBe(true)
    }
  })

  it("getPlaceContents は開催中・今後・その他に重複なく分類", () => {
    const now = new Date("2026-11-25T12:00:00+09:00")
    const { ongoing, upcoming, others } = getPlaceContents(
      "kinokuniya-hall",
      now
    )
    const ids = [...ongoing, ...upcoming, ...others].map((c) => c.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids.length).toBe(
      contents.filter((c) => c.place_id === "kinokuniya-hall").length
    )
    expect(upcoming.every((c) => (c.start_at ?? "") > "2026-11-25")).toBe(true)
  })

  it("isConfirmedEnded は終了日のないニュースを終了扱いしない", () => {
    const now = new Date("2026-12-24T12:00:00+09:00")
    const base = { ...contents[0], start_at: "2026-11-01", end_at: null }
    expect(isConfirmedEnded({ ...base, type: "news" }, now)).toBe(false)
    expect(isConfirmedEnded({ ...base, type: "event" }, now)).toBe(true)
    const past = { ...base, end_at: "2026-12-23" }
    expect(isConfirmedEnded({ ...past, type: "news" }, now)).toBe(true)
    const today = { ...base, end_at: "2026-12-24" }
    expect(isConfirmedEnded({ ...today, type: "news" }, now)).toBe(false)
    const undated = { ...base, start_at: null }
    expect(isConfirmedEnded({ ...undated, type: "event" }, now)).toBe(false)
  })

  it("getRelatedContents は自分を含まず上限以内", () => {
    const target = contents.find((c) => c.place_id === "kinokuniya-hall")!
    const now = new Date("2026-11-05T12:00:00+09:00")
    const related = getRelatedContents(target, 6, now)
    expect(related.length).toBeLessThanOrEqual(6)
    expect(related.some((c) => c.id === target.id)).toBe(false)
    expect(related[0]?.place_id).toBe("kinokuniya-hall")
  })

  it("getRelatedContents は終了した記事を後ろに回す", () => {
    const now = new Date("2026-12-31T12:00:00+09:00")
    for (const target of contents.slice(0, 200)) {
      const ended = getRelatedContents(target, 6, now).map((content) =>
        isConfirmedEnded(content, now)
      )
      expect(ended).toEqual([...ended].sort((a, b) => Number(a) - Number(b)))
    }
  })

  it("getNearbyEvents は別会場の終了していないイベントのみ返す", () => {
    const now = new Date("2026-12-20T12:00:00+09:00")
    const target = getPlace("tokyu-kabukicho-tower")!
    const events = getNearbyEvents(target, 4, 1000, now)
    expect(events.length).toBeGreaterThan(0)
    expect(events.length).toBeLessThanOrEqual(4)
    for (const event of events) {
      expect(event.place_id).not.toBe(target.id)
      expect(isConfirmedEnded(event, now)).toBe(false)
    }
  })

  it("getNearbyPlaces は条件に合う施設を近い順に返す", () => {
    const target = getPlace("hanazono-jinja")!
    const items = getNearbyPlaces(target, 5, 1500, (p) => p.type === "cafe")
    expect(items.length).toBeGreaterThan(0)
    expect(items.every(({ place }) => place.type === "cafe")).toBe(true)
    const meters = items.map((item) => item.meters)
    expect(meters).toEqual([...meters].sort((a, b) => a - b))
  })

  it("getArchiveMonths はしきい値以上の月のみ", () => {
    for (const { year, month } of getArchiveMonths()) {
      expect(getMonthEvents(year, month).length).toBeGreaterThanOrEqual(
        ARCHIVE_MIN_EVENTS
      )
    }
  })
})
