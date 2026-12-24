"use client"

import { FC, useEffect, useState } from "react"

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
  }
}

export const shareLinks = (url: string, title: string) => {
  const u = encodeURIComponent(url)
  const t = encodeURIComponent(title)
  return [
    {
      method: "x",
      name: "X",
      href: `https://x.com/intent/tweet?url=${u}&text=${t}`,
    },
    {
      method: "facebook",
      name: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
    },
    {
      method: "line",
      name: "LINE",
      href: `https://social-plugins.line.me/lineit/share?url=${u}`,
    },
    {
      method: "hatena",
      name: "はてブ",
      href: `https://b.hatena.ne.jp/entry/panel/?url=${u}&btitle=${t}`,
    },
  ]
}

export const ShareButtons: FC<{
  contentId: number
  labels: { heading: string; copy: string; copied: string; copyFailed: string }
  title: string
  url: string
}> = ({ contentId, labels, title, url }) => {
  const [copyState, setCopyState] = useState<"copy" | "copied" | "copyFailed">(
    "copy"
  )

  useEffect(() => {
    if (copyState === "copy") return
    const timer = setTimeout(() => setCopyState("copy"), 2000)
    return () => clearTimeout(timer)
  }, [copyState])

  // GA4の推奨イベント share。広告ブロッカー等で gtag がなくても共有は動かす
  const track = (method: string) =>
    window.gtag?.("event", "share", {
      method,
      content_type: "article",
      item_id: String(contentId),
    })

  const copy = async () => {
    track("copy")
    try {
      await navigator.clipboard.writeText(url)
      setCopyState("copied")
    } catch {
      setCopyState("copyFailed")
    }
  }

  return (
    <section aria-label={labels.heading} className="share">
      <p className="share__heading">{labels.heading}</p>
      <ul>
        {shareLinks(url, title).map(({ method, name, href }) => (
          <li key={method}>
            <a
              className="share__button"
              href={href}
              onClick={() => track(method)}
              rel="noopener noreferrer"
              target="_blank"
            >
              {name}
            </a>
          </li>
        ))}
        <li>
          <button className="share__button" onClick={copy} type="button">
            <span aria-live="polite">{labels[copyState]}</span>
          </button>
        </li>
      </ul>
    </section>
  )
}
