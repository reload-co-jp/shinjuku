import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { ShareButtons, shareLinks } from "./share-buttons"

const url = "https://shinjuku.reload.co.jp/content/1/"
const title = "食&音楽 #新宿"
const labels = {
  heading: "この記事をシェア",
  copy: "コピー",
  copied: "コピー済み",
  copyFailed: "失敗",
}
const writeText = vi.fn()

const share = (method: string) => [
  "event",
  "share",
  { method, content_type: "article", item_id: "1" },
]

beforeEach(() => {
  window.gtag = vi.fn()
  writeText.mockReset().mockResolvedValue(undefined)
  vi.stubGlobal("navigator", { clipboard: { writeText } })
})
afterEach(() => {
  cleanup()
  delete window.gtag
  vi.unstubAllGlobals()
})

const setup = () =>
  render(<ShareButtons contentId={1} labels={labels} title={title} url={url} />)

describe("ShareButtons", () => {
  it("URLとタイトルをエンコードして渡す", () => {
    const x = new URL(shareLinks(url, title)[0].href)
    expect(x.searchParams.get("url")).toBe(url)
    expect(x.searchParams.get("text")).toBe(title)
  })
  it.each([
    ["X", "x"],
    ["Facebook", "facebook"],
    ["LINE", "line"],
    ["はてブ", "hatena"],
  ])("%s のクリックでGA4へ share を送る", (name, method) => {
    setup()
    fireEvent.click(screen.getByRole("link", { name }))
    expect(vi.mocked(window.gtag!).mock.calls).toEqual([share(method)])
  })
  it("URLをコピーしてGA4へ share を送る", async () => {
    setup()
    fireEvent.click(screen.getByRole("button", { name: "コピー" }))
    expect(await screen.findByText("コピー済み")).toBeInTheDocument()
    expect(writeText).toHaveBeenCalledWith(url)
    expect(vi.mocked(window.gtag!).mock.calls).toEqual([share("copy")])
  })
  it("コピーできない環境では失敗を表示する", async () => {
    writeText.mockRejectedValue(new Error("denied"))
    setup()
    fireEvent.click(screen.getByRole("button", { name: "コピー" }))
    expect(await screen.findByText("失敗")).toBeInTheDocument()
  })
  it("gtag がなくてもコピーできる", async () => {
    delete window.gtag
    setup()
    fireEvent.click(screen.getByRole("button", { name: "コピー" }))
    expect(await screen.findByText("コピー済み")).toBeInTheDocument()
  })
})
