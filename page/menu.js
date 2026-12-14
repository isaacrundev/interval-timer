import * as hmUI from '@zos/ui'
import { push } from '@zos/router'
import { load } from '../utils/store'
import { t, summary } from '../utils/i18n'
import { screen } from '../utils/screen'
import { bindKeys, unbindKeys } from '../utils/keys'

const BTN = {
  x: 92,
  w: 296,
  h: 72,
  radius: 36,
  color: 0xffffff,
  text_size: 32,
}

Page({
  build() {
    const c = load()
    const root = screen()

    root.createWidget(hmUI.widget.TEXT, {
      x: 0,
      y: 56,
      w: 480,
      h: 64,
      text: t('title', c),
      color: 0xffffff,
      text_size: 36,
      align_h: hmUI.align.CENTER_H,
      align_v: hmUI.align.CENTER_V,
    })

    root.createWidget(hmUI.widget.TEXT, {
      x: 0,
      y: 128,
      w: 480,
      h: 40,
      text: summary(c),
      color: 0x8e9196,
      text_size: 26,
      align_h: hmUI.align.CENTER_H,
      align_v: hmUI.align.CENTER_V,
    })

    // 快速開始: 直接用最後一次用的模組, 不進設定
    this.root = root
    this.sel = 0
    this.labels = [t('start', c), t('presets', c), t('settings', c)]
    this.actions = [
      () => push({ url: 'page/timer' }),
      () => push({ url: 'page/index' }),
      () => push({ url: 'page/settings' }),
    ]
    this.items = []
    this.mark()

    // 上方鍵: 轉 = 換選項, 壓 = 確定
    bindKeys({
      onStep: (d) => {
        const n = this.labels.length
        this.sel = (this.sel + d + n) % n
        this.mark()
      },
      onConfirm: () => this.actions[this.sel](),
    })
  },

  // BUTTON 的底色建立後改不了 (prop.MORE / NORMAL_COLOR / BACKGROUND_COLOR 實測皆無效),
  // 所以換選取時整組重建: 選中的那顆用 START 的紅底。
  mark() {
    this.items.forEach((w) => {
      try {
        hmUI.deleteWidget(w)
      } catch (e) {}
    })
    this.items = this.labels.map((label, i) => {
      const on = i === this.sel
      return this.btn(
        this.root,
        176 + i * 86,
        label,
        on ? 0xd94a3d : 0x2c2c30,
        on ? 0xa8342a : 0x50505a,
        this.actions[i],
      )
    })
  },

  onDestroy() {
    unbindKeys()
  },

  btn(root, y, text, normal, press, fn) {
    return root.createWidget(hmUI.widget.BUTTON, {
      ...BTN,
      y,
      text,
      normal_color: normal,
      press_color: press,
      click_func: fn,
    })
  },
})
