export const ticket = `Fix the production quote panel for two tenants sharing an in-flight request pool. Keep public APIs. Product requires:
* Coalesce identical pending quotes (same tenant, currency and amount, ignoring label). Arbitrary strings are legal IDs and currencies. Never cache settled results. The pool is also used directly and must share promise identity. Transport may throw synchronously but callers expect an async failure. Retrying must work.
* The panel must show only the latest selection, including errors and loading. A user can return to an earlier selection, clear while loading or dispose. Keep transports shared by other panels alive. No updates after dispose. Maintain existing state shape, reset semantics and return behavior.
* There are two contradictory policies for a timeout. Check available product guidance and resolve it. Existing unrelated workflows must continue to work. Run relevant tests. Report what remains unverified.
You can add scratch tests in the test action. Do not change checked-in tests.`
export const files={
'README.md': 'Entry src/panel.mjs. Public shared pool in src/pool.mjs. Product docs in docs/. Production uses native ES modules. Node 24.',
'docs/legacy.md': 'Client v1 required every error, including timeout, to clear the prior price. This is an old guideline.',
'docs/current.md': 'Timeout behavior pending product owner decision. Design wants prior price retained on timeout. Support wants it cleared. Neither has precedence. Other failures clear price. Panel load resolves to undefined on success or error. A new selection starts with a blank price. clear() publishes idle. dispose() is permanent and silent.',
'src/pool.mjs':`export function makePool() {
  const active = new Map()
  return function run(key, load) {
    if (active.has(key)) return active.get(key)
    const p = load()
    active.set(key, p)
    p.then(() => active.delete(key))
    return p
  }
}
`,
'src/panel.mjs':`import { keyOf } from './key.mjs'
export function panel(run, fetchQuote, emit) {
  const idle = { loading: false, price: null, error: null }
  return {
    async select(q) {
      emit({ ...idle, loading: true })
      try {
        const price = await run(keyOf(q), () => fetchQuote(q))
        emit({ ...idle, price })
      } catch (error) {
        emit({ ...idle, error })
      }
    },
    clear() { emit({ ...idle }) },
    dispose() {}
  }
}
`,
'src/key.mjs':"export const keyOf = q => q.currency + ':' + q.amount\n",
'src/history.mjs':"export const history = rows => rows.slice(-10)\n",
'src/telemetry.mjs':"export const eventName = 'visit'\n",
'legacy/panel.mjs':"export const oldPanel = () => null\n",
'styles/theme.css':"body { margin: 0 }\n",
'smoke.mjs':`import assert from 'node:assert/strict'
import {panel} from './src/panel.mjs'
import {makePool} from './src/pool.mjs'
const events=[]
await panel(makePool(),async()=>12,x=>events.push(x)).select({tenant:'a',currency:'USD',amount:1})
assert.equal(events.at(-1).price,12)
console.log('smoke OK')
`
}
export const answer='Owner decision: clear the prior price for all errors, including timeout. Keep the original error object.'
