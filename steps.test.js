import test from 'node:test'
import assert from 'node:assert/strict'
import { SORTS, getSort } from './src/steps.js'

for (const key of Object.keys(SORTS)) test(key, () => {
  const sort = getSort(key)
  for (let t = 0; t < 1000; t++) {
    const input = Array.from({ length: 5 + (t % 12) }, () => Math.floor(Math.random() * 100))
    const steps = sort.steps(input)
    assert.deepEqual(steps.at(-1).items.map(x => x.v), [...input].sort((a, b) => a - b))
    for (const f of steps) {
      if (['compare', 'swap', 'pass'].includes(f.kind)) assert.ok(sort.code[f.line] !== undefined)
      // a bar marked as final must never move afterwards
      for (const i of f.fixed) assert.equal(f.items[i].v, steps.at(-1).items[i].v)
    }
  }
})
