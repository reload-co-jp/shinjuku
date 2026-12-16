"use client"

import Image, { ImageProps } from "next/image"
import { FC, useRef } from "react"

// クリックで原寸画像をネイティブの<dialog>で拡大表示する。画像・背景クリックかEscで閉じる
export const ZoomableImage: FC<ImageProps & { src: string; alt: string }> = (
  props
) => {
  const dialog = useRef<HTMLDialogElement>(null)
  return (
    <>
      <button
        aria-haspopup="dialog"
        className="image-viewer__trigger"
        onClick={() => dialog.current?.showModal()}
        type="button"
      >
        <Image {...props} />
      </button>
      {/* closedby="any" は背景クリックで閉じる(未対応ブラウザは画像クリック・Escのみ) */}
      <dialog className="image-viewer" ref={dialog} {...{ closedby: "any" }}>
        <form method="dialog">
          <button aria-label="閉じる" type="submit">
            <img alt={props.alt} src={props.src} />
          </button>
        </form>
      </dialog>
    </>
  )
}
