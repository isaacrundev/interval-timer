import * as hmUI from '@zos/ui'
import { replace } from '@zos/router'
import { scrollTo } from '@zos/page'
import { SystemSounds } from '@zos/sensor'
import { load, save } from '../utils/store'
import { t } from '../utils/i18n'
import { pad } from '../utils/screen'
import { revealOffset } from '../utils/scroll'
import { bindKeys, unbindKeys } from '../utils/keys'

// 寬度以最長的字串 (English「Language: Follow watch」約 281px) 為準,
// 左右各留 ~29px; 原本 384 寬讓左右各空 51px, 按鈕看起來被拉長。
const ROW = { x: 70, w: 340, h: 72, radius: 36 }

Page({
  build() {
    const cfg = load()
    this.cfg = cfg

    // 這一頁走頁面層捲動 (不是 VIEW_CONTAINER): 只有頁面層才吃 @zos/page 的 scrollTo,
    // 轉旋鈕換列時才有辦法把選取的那列程式化捲進畫面。
    const root = { createWidget: (w, p) => hmUI.createWidget(w, p) }
    this.root = root
    this.w = {}
    this.rows = []
    this.sel = 0
    this.offset = 0
    this.w.title = this.text(0, 40, 52, 36, t('settings', cfg))
    this.w.langSection = this.text(0, 108, 32, 24, t('language', cfg), 0x4f9de0)
    this.w.lang = this.row(150, 'lang', t('lang', cfg), [t('auto', cfg), '中文', 'English'], ['auto', 'zh', 'en'], () =>
      replace({ url: 'page/settings' }),
    )

    this.w.alertSection = this.text(0, 246, 32, 24, t('alerts', cfg), 0x4f9de0)
    this.w.alert = this.alertRow(
      288,
      'alert',
      t('alert', cfg),
      [t('vib', cfg), t('sound', cfg), t('both', cfg)],
      ['vib', 'sound', 'both'],
      t('hintAlign', cfg),
    )
    this.w.tickAlert = this.alertRow(
      412,
      'tickAlert',
      t('tick', cfg),
      [t('off', cfg), t('vib', cfg), t('sound', cfg), t('both', cfg)],
      ['off', 'vib', 'sound', 'both'],
      t('hintTick', cfg),
    )

    pad(root, 568)
    this.text(0, 536, 32, 20, soundEnabled() ? t('soundOn', cfg) : t('soundOff', cfg), 0x6f7276)

    this.mark(false)
    // 上方鍵: 轉 = 換列, 壓 = 換該列的值 (和點那一列同一個 handler)
    bindKeys({
      onStep: (d) => {
        const n = this.rows.length
        this.sel = (this.sel + d + n) % n
        this.mark()
      },
      onConfirm: () => this.rows[this.sel].press(),
    })
  },

  onDestroy() {
    if (this.timer) clearInterval(this.timer)
    unbindKeys()
  },

  // BUTTON 的底色建立後改不了 (prop.MORE / NORMAL_COLOR / BACKGROUND_COLOR 實測皆無效),
  // 所以換列時把每一列重建一次: 選中的用 START 的紅底。
  mark(animate = true) {
    this.rows.forEach((r) => {
      if (!r.widget) return
      hmUI.deleteWidget(r.widget)
      r.widget = null
    })
    this.rows.forEach((r, i) => {
      r.widget = this.root.createWidget(hmUI.widget.BUTTON, {
        ...ROW,
        y: r.y,
        normal_color: i === this.sel ? 0xd94a3d : 0x2c2c30,
        press_color: i === this.sel ? 0xa8342a : 0x50505a,
        text: `${r.title}: ${r.label()}`,
        color: 0xffffff,
        text_size: 26,
        click_func: r.press,
      })
    })
    this.reveal(animate)
  },

  // 選取的那列 (含說明) 若超出安全範圍才捲, 換算在 utils/scroll.js。
  reveal(animate = true) {
    const to = revealOffset(this.rows[this.sel], this.offset)
    const from = this.offset
    this.offset = to
    if (!animate || from === to) {
      scrollTo({ y: -to })
      return
    }
    // 韌體不吃 scrollTo 的 animConfig (模擬器實測直接被忽略), 所以自己補間:
    // 分 6 格、easeout 收尾, 一格約 30ms, 全程約 180ms。
    if (this.timer) clearInterval(this.timer)
    let i = 0
    this.timer = setInterval(() => {
      i += 1
      const e = 1 - Math.pow(1 - i / 6, 3)
      scrollTo({ y: -Math.round(from + (to - from) * e) })
      if (i >= 6) {
        clearInterval(this.timer)
        this.timer = null
      }
    }, 30)
  },

  text(x, y, h, size, str, color = 0xffffff) {
    return this.root.createWidget(hmUI.widget.TEXT, {
      x,
      y,
      w: 480,
      h,
      text: str,
      color,
      text_size: size,
      align_h: hmUI.align.CENTER_H,
      align_v: hmUI.align.CENTER_V,
    })
  },

  // 一般設定列: [標題: 值] 一顆按鈕, 點一下就換下一個值
  row(y, key, title, labels, values, onPick) {
    const cfg = this.cfg
    const index = () => Math.max(0, values.indexOf(cfg[key]))
    const r = { y, key, title, label: () => labels[index()], widget: null }
    r.press = () => {
      cfg[key] = values[(index() + 1) % values.length]
      save(cfg)
      // 只改字不重建: 重建會刪掉正在處理這次點擊的那顆 widget
      r.widget.setProperty(hmUI.prop.TEXT, `${title}: ${r.label()}`)
      if (onPick) onPick()
    }
    this.rows.push(r)
    return r
  },

  // 提示區的列: 下面多一行說明它什麼時候生效
  alertRow(y, key, title, labels, values, hint, onPick) {
    const btn = this.row(y, key, title, labels, values, onPick)
    btn.hint = true
    this.text(0, y + 84, 32, 20, hint, 0x777b80)
    return btn
  },
})

function soundEnabled() {
  try {
    return new SystemSounds().getEnabled()
  } catch (e) {
    return false
  }
}
