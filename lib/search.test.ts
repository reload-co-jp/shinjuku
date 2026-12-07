import { describe, expect, it } from "vitest"
import { filterByQuery, normalizeSearchText } from "./search"

const items = [
  { text: normalizeSearchText("新宿ゴールデン街 観光スポット 歌舞伎町") },
  {
    text: normalizeSearchText(
      "ＴＨＥＡＴＥＲ　ＭＩＬＡＮＯ－Ｚａ 劇場・ホール"
    ),
  },
]

describe("search", () => {
  it("空白区切りの語をすべて含むものだけ返す", () => {
    expect(filterByQuery(items, "ゴールデン街 歌舞伎町")).toEqual([items[0]])
    expect(filterByQuery(items, "ゴールデン街 劇場")).toEqual([])
  })

  it("全角半角・大文字小文字を区別しない", () => {
    expect(filterByQuery(items, "milano-za")).toEqual([items[1]])
    expect(filterByQuery(items, "ＧＯＬＤＥＮ")).toEqual([])
  })

  it("空の検索語では何も返さない", () => {
    expect(filterByQuery(items, "  ")).toEqual([])
  })
})
