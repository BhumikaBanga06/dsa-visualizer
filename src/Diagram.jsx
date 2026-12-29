export default function Diagram({ s }) {
  if (s.g) return <svg className="diagram" viewBox="0 0 400 220" role="img" aria-label={s.msg}>
    <defs><marker id="tip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" /></marker></defs>
    {s.g.e.map(([a, b, w]) => {
      const [x1, y1] = s.g.n[a], [x2, y2] = s.g.n[b], len = Math.hypot(x2 - x1, y2 - y1), k = 21 / len
      return <g key={`${a}-${b}`}><line x1={x1 + (x2 - x1) * k} y1={y1 + (y2 - y1) * k} x2={x2 - (x2 - x1) * k} y2={y2 - (y2 - y1) * k} markerEnd={s.arrows ? 'url(#tip)' : undefined} />
        {w && <text className="weight" x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 4}>{w}</text>}</g>
    })}
    {s.g.n.map(([x, y, label], i) => <g key={i} className={`node ${s.on[i] ?? ''}`}><circle cx={x} cy={y} r="20" /><text x={x} y={y + 5}>{label}</text></g>)}
  </svg>
  if (s.spans) return <svg className="diagram" viewBox="0 0 400 220" role="img" aria-label={s.msg}>
    {s.spans.map(([a, b], i) => {
      const out = i >= s.split, y = out ? 180 : 10 + i * 38
      return <g key={i} className={`node ${out ? 'b' : s.on[i] ?? ''}`}><rect x={a * 30} y={y} width={(b - a) * 30} height="28" rx="14" /><text x={(a + b) * 15} y={y + 19}>{a}–{b}</text></g>
    })}
  </svg>
  return <div className="diagram" role="img" aria-label={s.msg}>
    {s.rows.map((row, r) => <ol className="cells" key={r}>{row.map((v, c) => <li key={c} className={s.on[r * row.length + c] ?? ''}><b>{v}</b></li>)}</ol>)}
  </div>
}
