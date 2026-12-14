import * as hmUI from '@zos/ui'
import { replace } from '@zos/router'
import { SystemSounds } from '@zos/sensor'
import { load, save } from '../utils/store'
import { t } from '../utils/i18n'
import { screen, pad } from '../utils/screen'
import { bindKeys, unbindKeys } from '../utils/keys'

const ROW = { x: 48, w: 384, h: 72, radius: 36 }

Page({
  build() {
    const cfg = load()
    this.cfg = cfg

    const root = screen()
    this.root = root
    this.w = {}
    this.rows = []
    this.sel = 0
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

    this.mark()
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
    unbindKeys()
  },

  // 選中的那列加 '>' — BUTTON 的底色和字色都是唯讀, 只有 text 能改。
  mark() {
    this.rows.forEach((r, i) => {
      const label = r.labels[Math.max(0, r.values.indexOf(this.cfg[r.key]))]
      r.widget.setProperty(hmUI.prop.TEXT, `${i === this.sel ? '> ' : ''}${r.title}: ${label}`)
    })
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
    const press = () => {
      cfg[key] = values[(index() + 1) % values.length]
      save(cfg)
      this.mark()
      if (onPick) onPick()
    }

    const widget = this.root.createWidget(hmUI.widget.BUTTON, {
      ...ROW,
      y,
      normal_color: 0x2c2c30,
      press_color: 0x50505a,
      text: `${title}: ${labels[index()]}`,
      color: 0xffffff,
      text_size: 26,
      click_func: press,
    })
    this.rows.push({ key, title, labels, values, widget, press })
    return widget
  },

  // 提示區的列: 下面多一行說明它什麼時候生效
  alertRow(y, key, title, labels, values, hint, onPick) {
    const btn = this.row(y, key, title, labels, values, onPick)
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
