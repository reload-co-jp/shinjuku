import { FC } from "react"
import { DICTIONARIES } from "@/lib/i18n"
import { ImageCredit } from "@/lib/types"

// 自由ライセンス写真の表記(作者・ライセンス・出典)。CC BY / CC BY-SA の表示義務を満たす
// subject は親施設の写真を使う場合の写っている施設名
export const ImageCreditNote: FC<{ credit: ImageCredit; subject?: string }> = ({
  credit,
  subject,
}) => {
  const t = DICTIONARIES.ja.credits
  return (
    <p className="image-credit">
      <a href={credit.source_url} rel="noreferrer" target="_blank">
        {t.photo(credit.author, credit.license, subject)}
      </a>
      {credit.license_url && (
        <>
          {" "}
          <a href={credit.license_url} rel="license noreferrer" target="_blank">
            {t.license}
          </a>
        </>
      )}
    </p>
  )
}
