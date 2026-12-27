import test from 'node:test'
import assert from 'node:assert/strict'
import {compact,money} from '../src/i18n.js'
import {coinHTML} from '../src/coins.js'
test('large values have two decimals and cross suffix boundaries cleanly',()=>{
 for(const [n,label] of [[12.99,'12'],[999,'999'],[1000,'1.00K'],[1557,'1.55K'],[999994,'999.99K'],[999995,'999.99K'],[1000000,'1.00M'],[1e9,'1.00G'],[999990000000000,'999.99T'],[1e15,'1.00P'],[1e33,'1.00e33']]){
  assert.equal(compact(n),label)
  assert.ok(coinHTML(money(n)).includes(label))
 }
 assert.equal(money(1557),'🪙1,557')
})
