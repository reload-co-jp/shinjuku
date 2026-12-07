import { describe, expect, it } from "vitest"
import {
  getChildPlaces,
  getNearbyPlaces,
  getPlace,
  getPlaceImage,
} from "./data"
import { distanceMeters, nearestStations, walkMinutes } from "./stations"

describe("stations", () => {
  it("distanceMeters は2点間の距離を返し、座標がなければ null", () => {
    const shinjuku = { latitude: 35.6896, longitude: 139.70055 }
    const yoyogi = { latitude: 35.68395, longitude: 139.70166 }
    const meters = distanceMeters(shinjuku, yoyogi)!
    expect(meters).toBeGreaterThan(600)
    expect(meters).toBeLessThan(650)
    expect(distanceMeters(shinjuku, { latitude: null, longitude: null })).toBe(
      null
    )
  })

  it("walkMinutes は道なり補正込みで分速80m、最低1分", () => {
    expect(walkMinutes(0)).toBe(1)
    expect(walkMinutes(400)).toBe(7)
  })

  it("nearestStations は近い順で徒歩圏のみ", () => {
    const stations = nearestStations(getPlace("hanazono-jinja")!)
    expect(stations[0].name).toBe("新宿三丁目")
    for (let i = 1; i < stations.length; i++) {
      expect(stations[i - 1].meters <= stations[i].meters).toBe(true)
    }
    expect(nearestStations({ latitude: 35, longitude: 139 })).toEqual([])
  })
})

describe("周辺・館内の施設", () => {
  it("getNearbyPlaces は自分と親子関係の施設を除き近い順", () => {
    const tower = getPlace("tokyu-kabukicho-tower")!
    const nearby = getNearbyPlaces(tower)
    const ids = nearby.map(({ place }) => place.id)
    expect(ids).not.toContain(tower.id)
    expect(ids).not.toContain("theater-milano-za")
    for (let i = 1; i < nearby.length; i++) {
      expect(nearby[i - 1].meters <= nearby[i].meters).toBe(true)
    }
  })

  it("getChildPlaces は within で親を指す施設を返す", () => {
    const ids = getChildPlaces("tokyu-kabukicho-tower").map((p) => p.id)
    expect(ids).toContain("theater-milano-za")
  })
})

describe("施設の写真", () => {
  it("写真のない施設は親施設の写真を使う", () => {
    const tower = getPlace("tokyu-kabukicho-tower")!
    const child = getPlace("theater-milano-za")!
    expect(tower.image_url).toBeTruthy()
    if (child.image_url) return
    const image = getPlaceImage(child)!
    expect(image.url).toBe(tower.image_url)
    expect(image.of?.id).toBe("tokyu-kabukicho-tower")
  })

  it("自前の写真があれば of は付かない", () => {
    const image = getPlaceImage(getPlace("tokyu-kabukicho-tower")!)!
    expect(image.of).toBeUndefined()
  })
})
