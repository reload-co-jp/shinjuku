// サイト内検索の照合用テキスト。大小無視・全角半角同一視(NFKC)
export const normalizeSearchText = (text: string): string =>
  text.normalize("NFKC").toLowerCase()

// 空白区切りAND。語がなければ何も返さない
export const filterByQuery = <T extends { text: string }>(
  items: T[],
  query: string
): T[] => {
  const terms = normalizeSearchText(query).split(/\s+/).filter(Boolean)
  return terms.length
    ? items.filter((item) => terms.every((term) => item.text.includes(term)))
    : []
}
