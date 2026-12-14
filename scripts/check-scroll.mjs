// node scripts/check-scroll.mjs — 設定頁自動捲動的回歸檢查
import assert from 'node:assert/strict'
import { revealOffset, MAX_SCROLL } from '../utils/scroll.js'

const lang = { y: 150 }                              // 第一列, 無說明
const alert = { y: 288, hint: true }                  // 第二列 + 說明
const tick = { y: 412, hint: true }                   // 第三列 + 說明 (初始在畫面外)

// 已經看得見的列不要動
assert.equal(revealOffset(lang, 0), 0, '第一列本來就看得到, 不該捲')
assert.equal(revealOffset(lang, 0), 0)

// 第二列的說明底 404 只超出 4px, 就只捲 4px (不要整頁跳到中央)
assert.equal(revealOffset(alert, 0), 4, '第二列只該微調 4px')

// 第三列 (含說明到 528) 要捲到剛好露出
assert.equal(revealOffset(tick, 0), 528 - 400)
assert.ok(revealOffset(tick, 0) <= MAX_SCROLL)

// 從最底轉回第一列: 直接回頂端, 否則標題會卡在被裁一半的位置
assert.equal(revealOffset(lang, 168), 0, '回到第一列要捲回頂端, 標題才完整')
assert.equal(revealOffset(lang, 128), 0, '從中間回來也一樣回頂端')
// 選到很上面的列時, offset 不可為負
assert.ok(revealOffset({ y: 40 }, 0) >= 0, 'offset 不可為負')

console.log('scroll OK')
