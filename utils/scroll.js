// 圓形螢幕上下兩端很窄: 只保證這一帶看得到, 選取超出才捲。
export const SAFE_TOP = 80
export const SAFE_BOTTOM = 400
// 內容底 = pad(root, 568) + BOTTOM_PAD 80 = 648, 視窗 480 → 最多捲 168
export const MAX_SCROLL = 168
// 標題底緣: 往回捲到比這個還淺就乾脆回頂端, 否則標題會被裁一半
export const HEADER_BOTTOM = 92

// 捲動動畫由頁面自己做 (scrollTo 的 animConfig 在模擬器實測被忽略)。

// 回傳頁面該捲到的 offset。只捲到「選取那列 + 它的說明」剛好露出為止:
// 每一格都置中的話, 明明看得見的列也會被推走, 畫面會一直跳。
export function revealOffset(row, current) {
  const bottom = row.y + (row.hint ? 116 : 72)
  let want = current || 0
  if (bottom - want > SAFE_BOTTOM) want = bottom - SAFE_BOTTOM
  if (row.y - want < SAFE_TOP) {
    want = row.y - SAFE_TOP
    // 往回捲時若只差一點點就到頂, 直接回頂端: 停在半路會讓頁面標題卡在被裁一半的位置。
    if (want < HEADER_BOTTOM) want = 0
  }
  return Math.max(0, Math.min(MAX_SCROLL, want))
}
