// 實測值 (Amazfit Balance 2, 2026-12):
//   往上轉 -> key 40, 往下轉 -> key 38, 旋鈕按下 -> key 13
//   event 1 = CLICK, 16 = 按下瞬間
// 對照 SDK 常數: KEY_UP=38, KEY_DOWN=40, KEY_SELECT=13, KEY_EVENT_CLICK=1,
// KEY_HOME=36 (這台按不出來), KEY_SHORTCUT=93 (下方鍵, 後退交給系統)。
// 旋鈕在這台不送 onDigitalCrown 角度事件, 只送上下鍵 — 所以這裡不碰角度。
export const KEY = { UP: 38, DOWN: 40, SELECT: 13, EV_CLICK: 1 }

// 回傳: 1 = 下一項, -1 = 上一項, 'confirm' = 確定, 0 = 不處理(放行給系統)
export function routeKey(key, event) {
  if (key === KEY.DOWN || key === KEY.UP) {
    if (event !== KEY.EV_CLICK) return 0
    return key === KEY.DOWN ? 1 : -1
  }
  if (key === KEY.SELECT) return event === KEY.EV_CLICK ? 'confirm' : 0
  return 0
}
