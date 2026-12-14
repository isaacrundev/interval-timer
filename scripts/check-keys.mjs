// node scripts/check-keys.mjs — 錶冠/按鍵映射的回歸檢查
import assert from 'node:assert/strict'
import { routeKey } from '../utils/keymap.js'

// 真錶實測: 往上轉 = 下一項, 往下轉 = 上一項
assert.equal(routeKey(40, 1), 1, '往上轉(KEY_DOWN) 應該是下一項')
assert.equal(routeKey(38, 1), -1, '往下轉(KEY_UP) 應該是上一項')
// 按下 = 確定; 按下瞬間的 PRESS(16) 不可觸發(不然一按就跳兩次)
assert.equal(routeKey(13, 1), 'confirm', '旋鈕按下(KEY_SELECT CLICK) 應該是確定')
assert.equal(routeKey(13, 16), 0, '按下的 PRESS 事件不該動作')
// 下方鍵後退與其他鍵必須放行, 不能被吞掉
assert.equal(routeKey(93, 1), 0, '下方鍵(KEY_SHORTCUT) 要放行給系統')
assert.equal(routeKey(36, 1), 0, 'KEY_HOME 不屬於這台的旋鈕, 要放行')

console.log('keymap OK')
