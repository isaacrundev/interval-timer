import { onKey, offKey } from '@zos/interaction'
import { routeKey } from './keymap'
import { tap } from './alert'

// 轉動 = 換選項 (帶一聲輕震), 按下 = 確定;
// 下方鍵與其他按鍵一律放行(系統的後退/電源選單)。
export function bindKeys({ onStep, onConfirm }) {
  onKey({
    callback: (key, event) => {
      const r = routeKey(key, event)
      if (!r) return false
      if (r === 'confirm') onConfirm()
      else {
        tap()
        onStep(r)
      }
      return true
    },
  })
}

export function unbindKeys() {
  offKey()
}
