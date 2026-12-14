import { onKey, offKey } from '@zos/interaction'
import { routeKey } from './keymap'

// 轉動 = 換選項, 按下 = 確定; 下方鍵與其他按鍵一律放行(系統的後退/電源選單)。
// 一次轉動就是一個事件, 不需要角度累積 — 這台送的是上下鍵而不是角度。
export function bindKeys({ onStep, onConfirm }) {
  onKey({
    callback: (key, event) => {
      const r = routeKey(key, event)
      if (!r) return false
      if (r === 'confirm') onConfirm()
      else onStep(r)
      return true
    },
  })
}

export function unbindKeys() {
  offKey()
}
