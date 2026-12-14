import {
  onKey,
  offKey,
  onDigitalCrown,
  offDigitalCrown,
  KEY_HOME,
  KEY_EVENT_CLICK,
} from '@zos/interaction'

// 一次撥動不是一個事件: 手錶把連續旋轉切成很多小角度, 轉越快單次 degree 越大。
// 累積過門檻才算一格, 不然輕輕一撥就跳過好幾項。
const STEP = 14

// 上方鍵 = KEY_HOME (可轉可壓); 下方鍵 = KEY_SHORTCUT, 後退是系統行為, 這裡不碰。
// 官方角度正負: 正 = 逆時針, 負 = 順時針 → 順時針 (負) 當「下一項」。
export function bindKeys({ onStep, onConfirm }) {
  let acc = 0
  onDigitalCrown({
    callback: (key, degree) => {
      if (key !== KEY_HOME) return
      acc += degree
      while (acc <= -STEP) {
        acc += STEP
        onStep(1)
      }
      while (acc >= STEP) {
        acc -= STEP
        onStep(-1)
      }
    },
  })

  onKey({
    callback: (key, event) => {
      // 只吃上方鍵的短按。長按要放行(電源選單), 下方鍵的後退也放行。
      if (key !== KEY_HOME || event !== KEY_EVENT_CLICK) return false
      onConfirm()
      return true
    },
  })
}

export function unbindKeys() {
  offDigitalCrown()
  offKey()
}
