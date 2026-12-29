import { useState } from 'react'
import { usePlayer } from './Player.jsx'

const it = (id, label, x, y, cls = '') => ({ id, label, x, y, cls })
const slot = i => 20 + i * 62
const cells = (vals, hot = {}) => vals.map(([id, v, i]) => it(id, v, slot(i), 70, hot[id]))
const base = [['a', 5, 0], ['b', 8, 1], ['c', 3, 2], ['d', 6, 3]]
const bucket = (n, k = 0) => [248 + k * 62, 8 + n * 40]

const LESSONS = {
  array: {
    idea: 'An array is a row of equal-sized seats, side by side in memory. Knowing the start and the seat number, you can jump straight to any seat.',
    rows: [['Read or write by index', 'O(1)'], ['Search by value, unsorted', 'O(n)'], ['Insert or delete in the middle', 'O(n)'], ['Add at the end (dynamic array)', 'O(1) amortised']],
    traps: ['Off by one: the last index is n − 1.', 'Inserting at the front inside a loop quietly makes it O(n²).'],
    ops: {
      'Read a[2]': [
        [cells(base), 'Four integers, 4 bytes each, starting at address 100.'],
        [cells(base, { c: 'a' }), 'address = 100 + 2 × 4 = 108. One calculation, no searching.']],
      'Insert 9 at index 1': [
        [[...cells(base), it('n', 9, slot(1), 10, 'a')], 'No space at index 1. Everything after it must move.'],
        [[...cells([...base.slice(0, 3), ['d', 6, 4]], { d: 'a' }), it('n', 9, slot(1), 10)], 'Move 6 one seat right.'],
        [[...cells([base[0], base[1], ['c', 3, 3], ['d', 6, 4]], { c: 'a' }), it('n', 9, slot(1), 10)], 'Move 3.'],
        [[...cells([base[0], ['b', 8, 2], ['c', 3, 3], ['d', 6, 4]], { b: 'a' }), it('n', 9, slot(1), 10)], 'Move 8.'],
        [cells([base[0], ['n', 9, 1], ['b', 8, 2], ['c', 3, 3], ['d', 6, 4]], { n: 'b' }), 'Drop 9 in. 3 moves for 1 insert: O(n).']],
      'Delete index 0': [
        [cells(base, { a: 'a' }), 'Remove 5.'],
        [cells(base.slice(1)), 'A hole is left at the front.'],
        [cells([['b', 8, 0], ['c', 3, 1], ['d', 6, 2]], { b: 'b', c: 'b', d: 'b' }), 'Everyone shifts left to close it: O(n).']],
    },
  },
  hash: {
    idea: 'A hash map turns a key into a bucket number with a hash function, so it can go to the right bucket without scanning everything. In C++ this is unordered_map (key and value) or unordered_set (key only). Here the function is key % 5.',
    rows: [['Insert, find, delete (average)', 'O(1)'], ['The same, if every key collides', 'O(n)'], ['Keeps keys sorted?', 'No'], ['Extra space', 'O(n)']],
    traps: ['A set stores keys only. A map stores a value with each key.', 'In two sum, check for the partner before storing the current number.'],
    ops: (() => {
      const k = (id, v, pos, cls) => it(id, v, ...pos, cls)
      const a = k('12', 12, bucket(2)), b = k('25', 25, bucket(0))
      return {
        'Insert keys': [
          [[k('12', 12, [10, 80], 'a')], 'Store 12. Where should it go?'],
          [[k('12', 12, [125, 80], 'a')], '12 % 5 = 2, so bucket 2.'],
          [[a, k('25', 25, [125, 80], 'a')], '25 % 5 = 0.'],
          [[a, b, k('7', 7, [125, 80], 'a')], '7 % 5 = 2. Bucket 2 is already taken: a collision.'],
          [[a, b, k('7', 7, bucket(2, 1), 'b')], 'Chaining: keep both in bucket 2, one after the other.']],
        'Find 7': [
          [[a, b, k('7', 7, bucket(2, 1)), k('q', '7?', [125, 80], 'a')], '7 % 5 = 2. Only bucket 2 needs checking.'],
          [[{ ...a, cls: 'a' }, b, k('7', 7, bucket(2, 1)), k('q', '7?', [160, 88])], 'First in the chain is 12. Not it.'],
          [[a, b, k('7', 7, bucket(2, 1), 'b'), k('q', '7?', [160, 88])], 'Next is 7. Found after 2 checks.']],
      }
    })(),
  },
}

export default function Deep({ id }) {
  const L = LESSONS[id]
  const [op, setOp] = useState(Object.keys(L.ops)[0])
  const frames = L.ops[op]
  const { at, go, controls } = usePlayer(frames.length)
  const [items, msg] = frames[at]

  return <section className="deep">
    <p className="when">{L.idea}</p>
    <div className="stage">
      <div className="options">{Object.keys(L.ops).map(k => <button key={k} aria-pressed={k === op} onClick={() => { setOp(k); go(0) }}>{k}</button>)}</div>
      <svg className="diagram art" viewBox="0 0 440 210" role="img" aria-label={msg}>
        {id === 'array' ? [0, 1, 2, 3, 4, 5].map(i => <g key={i}>
          <rect className="seat" x={slot(i)} y="70" width="56" height="56" rx="8" />
          <text x={slot(i) + 28} y="146">index {i}</text>
          <text className="faint" x={slot(i) + 28} y="164">@{100 + i * 4}</text>
        </g>) : <>
          <path className="machine" d="M100 62h106l24 38-24 38H100z" />
          <text x="156" y="55">key % 5</text>
          {[0, 1, 2, 3, 4].map(n => <g key={n}><rect className="seat" x="245" y={5 + n * 40} width="190" height="36" rx="8" /><text x="232" y={28 + n * 40}>{n}</text></g>)}
        </>}
        {items.map(x => <g key={x.id} className={`tile ${x.cls}`} style={{ transform: `translate(${x.x}px, ${x.y}px)` }}>
          <rect width="56" height={id === 'array' ? 56 : 30} rx="8" />
          <text x="28" y={id === 'array' ? 34 : 20}>{x.label}</text>
        </g>)}
      </svg>
      <p className="now" aria-live="polite">{msg}</p>
      {controls}
    </div>
    <div className="facts">
      <table className="panel"><caption>What it costs</caption><tbody>{L.rows.map(([a, b]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td></tr>)}</tbody></table>
      <div className="panel"><h2>Common mistakes</h2>{L.traps.map(t => <p key={t}>{t}</p>)}</div>
    </div>
  </section>
}
