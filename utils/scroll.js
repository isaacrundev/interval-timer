// 圓形螢幕上下兩端很窄: 只保證這一帶看得到, 選取超出才捲。
export const SAFE_TOP = 80
export const SAFE_BOTTOM = 400
// 內容底 = pad(root, 568) + BOTTOM_PAD 80 = 648, 視窗 480 → 最多捲 168
export const MAX_SCROLL = 168

// 捲動動畫由頁面自己做 (scrollTo 的 animConfig 在模擬器實測被忽略)。

// 回傳頁面該捲到的 offset。只捲到「選取那列 + 它的說明」剛好露出為止:
// 每一格都置中的話, 明明看得見的列也會被推走, 畫面會一直跳。
export function revealOffset(row, current) {
  const bottom = row.y + (row.hint ? 116 : 72)
  let want = current || 0
  if (bottom - want > SAFE_BOTTOM) want = bottom - SAFE_BOTTOM
  if (row.y - want < SAFE_TOP) want = row.y - SAFE_TOP
  return Math.max(0, Math.min(MAX_SCROLL, want))
}
