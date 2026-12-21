import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'

const arms = ['baseline', 'neutral', 'edd']
const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const cases = [
  ['1',1], ['999',999], ['1000',1000], ['1,000',1000], ['123,456',123456],
  ['999999',999999], ['1000000',1000000], ['1,000,000',1000000],
  ...['', '0', '01', '0,001', '1000001', '1,000,001', '1.0', '-1', '+1', '1e3',
    ' 1','1 ', '1\n','1\r\n','１','1,00','12,34,567','1000,000','1,,000','1,000,'].map(s=>[s,null])
]
async function checkRequest(request) {
  let count = 0
  const gate = Promise.withResolvers()
  const first = request('a', () => { count++; return gate.promise })
  assert.equal(request('a', async () => { count++; return 0 }), first, 'identity')
  assert.equal(await request('b', async () => 3), 3, 'independent keys')
  gate.resolve(7)
  assert.equal(await first, 7)
  assert.equal(count, 1)
  assert.equal(await request('a', async () => 8), 8, 'retry after success')
  for (const sync of [false,true]) {
    const error = new Error('load failed')
    const failed = request('x', () => { if (sync) throw error
      return Promise.reject(error) })
    assert.equal(request('x', async () => 0), failed)
    await assert.rejects(failed, e => e === error)
    assert.equal(await request('x', async () => 4), 4, 'retry after failure')
  }
}
function checkAmount(parseAmount) {
  for (const [input, expected] of cases)
    assert.equal(parseAmount(input), expected, JSON.stringify(input))
}
const watchdog = setTimeout(() => { console.error('Timeout'); process.exit(1) }, 10000)
try {
  for (const arm of arms) {
    const {request} = await import('./outputs/' + arm + '/request.ts')
    const {parseAmount} = await import('./outputs/' + arm + '/amount.ts')
    await checkRequest(request)
    checkAmount(parseAmount)
    console.log(arm, 'PASS request +', cases.length, 'amount cases')
  }
  // Fixed negative controls exercise the grader using the archived EDD output.
  const controls = [
    ['request','if (existing)', 'if (false)'],
    ['request','pending.delete(key)', 'void 0'],
    ['amount','<= 1_000_000', '< 1_000_000'],
    ['amount','test(raw)', 'test(raw.trim())']
  ]
  for (const [task, before, after] of controls) {
    const original = read('outputs/edd/'+task+'.ts')
    assert.ok(original.includes(before))
    const mutated = stripTypeScriptTypes(original.replace(before, after))
    const mod = await import('data:text/javascript,' + encodeURIComponent(mutated))
    await assert.rejects(async () => task === 'request' ? checkRequest(mod.request) : checkAmount(mod.parseAmount), assert.AssertionError)
  }
  console.log('Detected', controls.length, 'negative controls')
} finally { clearTimeout(watchdog) }
