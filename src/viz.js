// Frames for diagram lessons. g: nodes [x,y,label] + edges [from,to,label]. on: {index:'a' (current) | 'b' (done)}
const F = (d, on, line, msg) => ({ ...d, on, line, msg })
const TREE = [[200,28],[100,95],[300,95],[50,165],[150,165],[250,165],[350,165]]
const tree = l => ({ g: { n: TREE.slice(0, l.length).map((p, i) => [...p, l[i]]), e: l.slice(1).map((_, i) => [i >> 1, i + 1]) } })
const done = v => Object.fromEntries(v.map(i => [i, 'b']))

export default {
  list: ['You must rewire nodes without extra space.', 'prev = None\nwhile cur:\n  nxt = cur.next\n  cur.next = prev\n  prev, cur = cur, nxt', () => {
    const n = [1,2,3,4,5].map((v, i) => [40 + i * 80, 100, v])
    return [0,1,2,3,4,5].map(k => F({ arrows: true, g: { n, e: [0,1,2,3].map(i => i + 1 < k ? [i + 1, i] : [i, i + 1]).filter((_, i) => i !== k - 1) } },
      { ...done([...Array(k).keys()]), ...(k < 5 && { [k]: 'a' }) }, k < 5 ? 3 : 4, k < 5 ? `Point node ${k + 1} back to the one before it.` : 'Every arrow is flipped. 5 is the new head.'))
  }],
  tree: ['The answer for a node depends on its children, or you go level by level.', 'q = deque([root])\nwhile q:\n  node = q.popleft()\n  visit(node)\n  q.extend(children(node))', () =>
    [8,3,10,1,6,9,14].map((v, i, a) => F(tree(a), { ...done([...Array(i).keys()]), [i]: 'a' }, 3, `Level order (BFS): visit ${v}.`))],
  trie: ['Many words share prefixes, or you search by prefix.', 'node = root\nfor ch in word:\n  if ch not in node:\n    node[ch] = {}\n  node = node[ch]\nnode["end"] = True', () => {
    const g = { n: [[200,25,'•'],[130,80,'c'],[130,135,'a'],[80,190,'t'],[180,190,'r'],[280,80,'d'],[280,135,'o']], e: [[0,1],[1,2],[2,3],[2,4],[0,5],[5,6]] }
    return [['cat',[0,1,2,3]],['car',[0,1,2,4]],['do',[0,5,6]]].flatMap(([w, path]) => path.map((p, i) => F({ g }, { ...done(path.slice(0, i)), [p]: 'a' }, i ? 4 : 0, `Insert "${w}": ${i ? `follow or create "${w[i - 1]}"` : 'start at the root'}.`)))
  }],
  heap: ['You keep needing the smallest or largest item.', 'a.append(x)\ni = len(a) - 1\nwhile i and a[(i-1)//2] > a[i]:\n  swap(i, (i-1)//2)\n  i = (i-1)//2', () => {
    const a = [], s = []
    for (const x of [9,7,8,3,5,1]) {
      a.push(x); let i = a.length - 1
      s.push(F(tree([...a]), { [i]: 'a' }, 0, `Add ${x} at the next free spot.`))
      while (i && a[(i - 1) >> 1] > a[i]) { const p = (i - 1) >> 1; [a[i], a[p]] = [a[p], a[i]]; i = p; s.push(F(tree([...a]), { [i]: 'a' }, 3, `${x} is smaller than its parent, so it moves up.`)) }
    }
    return s
  }],
  back: ['You must list every subset, arrangement or path.', 'def go(i, path):\n  if i == len(a):\n    res.append(path); return\n  go(i + 1, path + [a[i]])\n  go(i + 1, path)', () => {
    const labels = ['{}','1','{}','12','1','2','{}']
    return [[0,3,'Start with nothing.'],[1,3,'Take 1.'],[3,3,'Take 2.'],[4,4,'Undo, then skip 2.'],[2,4,'Back at the top: skip 1.'],[5,3,'Take 2.'],[6,4,'Skip 2.']].map(([i, line, msg], k, all) =>
      F(tree(labels), { ...done(all.slice(0, k).map(x => x[0])), [i]: 'a' }, line, msg))
  }],
  graph: ['Things are connected: grids, courses, friends.', 'def dfs(u):\n  seen.add(u)\n  for v in adj[u]:\n    if v not in seen:\n      dfs(v)', () => {
    const g = { n: [[50,100,'A'],[140,35,'B'],[140,165,'C'],[260,35,'D'],[260,165,'E'],[350,100,'F']], e: [[0,1],[0,2],[1,3],[2,4],[3,4],[3,5]] }
    const order = [0,1,3,4,2,5]
    return order.map((u, i) => F({ g }, { ...done(order.slice(0, i)), [u]: 'a' }, 1, `DFS visits ${g.n[u][2]}, going as deep as it can first.`))
  }],
  adv: ['You need the cheapest path or the cheapest way to connect everything.', 'd, u = heappop(pq)\nfor v, w in adj[u]:\n  if d + w < dist[v]:\n    dist[v] = d + w\n    heappush(pq, (d + w, v))', () => {
    const g = { n: [[50,100,'A'],[170,35,'B'],[170,165,'C'],[350,100,'D']], e: [[0,1,4],[0,2,1],[2,1,2],[1,3,1],[2,3,6]] }
    return [[0,[],'Dijkstra starts at A with distance 0.'],[0,[],'From A: B = 4, C = 1.'],[2,[0],'C is closest. Via C: B = 3, D = 7.'],[1,[0,2],'B is next. Via B: D = 4.'],[3,[0,2,1],'D is done. Shortest distance is 4.']].map(([u, v, msg], i) => F({ g }, { ...done(v), [u]: 'a' }, i ? 3 : 0, msg))
  }],
  dp: ['The answer is built from answers to smaller versions.', 'dp[0] = dp[1] = 1\nfor i in range(2, n + 1):\n  dp[i] = dp[i-1] + dp[i-2]', () =>
    [2,3,4,5,6].map(i => { const d = [1,1]; for (let k = 2; k <= i; k++) d.push(d[k-1] + d[k-2])
      return F({ rows: [[...d, ...Array(6 - i).fill('')]] }, { [i]: 'a', [i-1]: 'b', [i-2]: 'b' }, 2, `Climbing stairs: ways(${i}) = ${d[i-1]} + ${d[i-2]} = ${d[i]}.`) })],
  dp2: ['Two things change at once: two strings, or a grid.', 'dp = [[1]*cols for _ in range(rows)]\nfor r in range(1, rows):\n  for c in range(1, cols):\n    dp[r][c] = dp[r-1][c] + dp[r][c-1]', () => {
    const d = [[1,1,1,1],[1,'','',''],[1,'','','']], s = []
    for (let r = 1; r < 3; r++) for (let c = 1; c < 4; c++) { d[r][c] = d[r-1][c] + d[r][c-1]; s.push(F({ rows: d.map(x => [...x]) }, { [r*4+c]: 'a', [(r-1)*4+c]: 'b', [r*4+c-1]: 'b' }, 3, `Unique paths: ${d[r-1][c]} from above + ${d[r][c-1]} from the left.`)) }
    return s
  }],
  greedy: ['The best local choice never hurts the final answer.', 'cur = best = a[0]\nfor x in a[1:]:\n  cur = max(x, cur + x)\n  best = max(best, cur)', () => {
    const a = [-2,4,-1,3,-6,2]; let c = a[0], b = a[0]
    return a.map((x, i) => { if (i) { c = Math.max(x, c + x); b = Math.max(b, c) } return F({ rows: [a] }, { [i]: 'a' }, i ? 2 : 0, `Maximum subarray: running sum ${c}, best ${b}.`) })
  }],
  interval: ['You have start and end times that may overlap.', 'a.sort()\nout = [a[0]]\nfor s, e in a[1:]:\n  if s <= out[-1][1]:\n    out[-1][1] = max(out[-1][1], e)\n  else: out.append([s, e])', () => {
    const a = [[1,4],[3,6],[8,10],[9,12]], out = []
    return a.map(([s, e], i) => { const l = out.at(-1), hit = l && s <= l[1]; hit ? (l[1] = Math.max(l[1], e)) : out.push([s, e])
      return F({ spans: [...a, ...out.map(x => [...x])], split: a.length }, { [i]: 'a' }, hit ? 4 : i ? 5 : 1, hit ? `[${s}, ${e}] overlaps, so stretch the last one.` : `[${s}, ${e}] starts a new block.`) })
  }],
  math: ['The trick is in the binary digits.', 'res = 0\nfor x in nums:\n  res ^= x', () => {
    const a = [4,1,2,1,2]; let r = 0
    return a.map((x, i) => { r ^= x; return F({ rows: [a, [...r.toString(2).padStart(3, '0')]] }, { [i]: 'a' }, 2, `Single number: XOR in ${x}, result ${r}. Pairs cancel out.`) })
  }],
}
