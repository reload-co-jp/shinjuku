import { describe, expect, it } from "vitest"
import { isFreeLicense, stripHtml } from "./fetch-place-images.mjs"

describe("fetch-place-images", () => {
  it("自由ライセンスのみ許可する", () => {
    expect(isFreeLicense("CC BY-SA 4.0")).toBe(true)
    expect(isFreeLicense("CC BY 2.0")).toBe(true)
    expect(isFreeLicense("CC0")).toBe(true)
    expect(isFreeLicense("Public domain")).toBe(true)
    expect(isFreeLicense("CC BY-NC 2.0")).toBe(false)
    expect(isFreeLicense("CC BY-ND 4.0")).toBe(false)
    expect(isFreeLicense("Fair use")).toBe(false)
    expect(isFreeLicense(undefined)).toBe(false)
  })

  it("作者名のHTMLを除く", () => {
    expect(
      stripHtml(
        '<a href="//commons.wikimedia.org/wiki/User:Foo">Foo&amp;Bar</a>'
      )
    ).toBe("Foo&Bar")
  })
})
