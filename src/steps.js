// Each algorithm records frames; the player only displays them.
// "@c" marks the compare line, "@m" the move line, "@p" the end-of-pass line.
function run(values, algo) {
  const a = values.map((v, id) => ({ id, v })), n = a.length
  const steps = [], fixed = new Set()
  let comparisons = 0, moves = 0
  const add = (kind, text, tags = {}) =>
    steps.push({ kind, text, tags, comparisons, moves, fixed: new Set(fixed), items: a.slice() })
  const t = {
    a, n, fixed,
    val: i => a[i].v,
    cmp(text, tags) { comparisons++; add('compare', text, tags) },
    note(text, tags) { add('compare', text, tags) },
    swap(i, j) { if (i === j) return; [a[i], a[j]] = [a[j], a[i]]; moves++; add('swap', `Swap: ${a[j].v} and ${a[i].v}.`, { [i]: '↔', [j]: '↔' }) },
    move(from, to) { a.splice(to, 0, ...a.splice(from, 1)); moves++; add('swap', `${a[to].v} slides into position ${to}.`, { [to]: '↓' }) },
    pass(text) { add('pass', text) },
  }
  add('start', 'Press play, or go one step at a time.')
  algo(t)
  a.forEach((_, i) => fixed.add(i))
  add('done', `Sorted. Comparisons: ${comparisons}. Moves: ${moves}.`)
  return steps
}

export const SORTS = {
  bubble: { name: 'Bubble', cost: 'O(n²) time, O(1) space', code: `for (int i = 0; i < n - 1; i++) {
  bool swapped = false;
  for (int j = 0; j < n - i - 1; j++) {
    if (a[j] > a[j + 1]) { @c
      swap(a[j], a[j + 1]); @m
      swapped = true;
    }
  }
  if (!swapped) break; @p
}`, algo(t) {
    for (let i = 0; i < t.n - 1; i++) {
      let swapped = false
      for (let j = 0; j < t.n - i - 1; j++) {
        t.cmp(`Is ${t.val(j)} bigger than ${t.val(j + 1)}?`, { [j]: 'j', [j + 1]: 'j+1' })
        if (t.val(j) > t.val(j + 1)) { t.swap(j, j + 1); swapped = true }
      }
      if (!swapped) break
      t.fixed.add(t.n - i - 1); t.pass(`Pass ${i + 1} done.`)
    }
  } },
  selection: { name: 'Selection', cost: 'O(n²) time, O(1) space', code: `for (int i = 0; i < n - 1; i++) {
  int m = i;
  for (int j = i + 1; j < n; j++)
    if (a[j] < a[m]) m = j; @c
  swap(a[i], a[m]); @m
} @p`, algo(t) {
    for (let i = 0; i < t.n - 1; i++) {
      let m = i
      for (let j = i + 1; j < t.n; j++) {
        t.cmp(`Is ${t.val(j)} smaller than the minimum, ${t.val(m)}?`, { [m]: 'min', [j]: 'j' })
        if (t.val(j) < t.val(m)) m = j
      }
      t.swap(i, m); t.fixed.add(i); t.pass(`Position ${i} is locked.`)
    }
  } },
  insertion: { name: 'Insertion', cost: 'O(n²) time, O(1) space', code: `for (int i = 1; i < n; i++) {
  for (int j = i; j > 0; j--) {
    if (a[j - 1] <= a[j]) break; @c
    swap(a[j - 1], a[j]); @m
  }
} @p`, algo(t) {
    for (let i = 1; i < t.n; i++) {
      for (let j = i; j > 0; j--) {
        t.cmp(`Is ${t.val(j - 1)} bigger than ${t.val(j)}?`, { [j - 1]: 'j-1', [j]: 'j' })
        if (t.val(j - 1) <= t.val(j)) break
        t.swap(j - 1, j)
      }
      t.pass(`The first ${i + 1} are in order among themselves.`)
    }
  } },
  merge: { name: 'Merge', cost: 'O(n log n) time, O(n) space', code: `void mergeSort(vector<int>& a, int l, int r) {
  if (l >= r) return;
  int mid = (l + r) / 2;
  mergeSort(a, l, mid);
  mergeSort(a, mid + 1, r);
  vector<int> t;
  int i = l, j = mid + 1;
  while (i <= mid && j <= r)
    t.push_back(a[i] <= a[j] ? a[i++] : a[j++]); @c
  while (i <= mid) t.push_back(a[i++]);
  while (j <= r) t.push_back(a[j++]);
  copy(t.begin(), t.end(), a.begin() + l); @m
} @p`, algo(t) {
    const sort = (l, r) => {
      if (l >= r) return
      let mid = (l + r) >> 1
      sort(l, mid); sort(mid + 1, r)
      let i = l, j = mid + 1
      while (i <= mid && j <= r) {
        t.cmp(`Merging: ${t.val(i)} or ${t.val(j)}?`, { [i]: 'i', [j]: 'j' })
        if (t.val(i) > t.val(j)) { t.move(j, i); mid++; j++ }
        i++
      }
      t.pass(`Positions ${l} to ${r} are merged.`)
    }
    sort(0, t.n - 1)
  } },
  quick: { name: 'Quick', cost: 'O(n log n) average, O(n²) worst', code: `void quickSort(vector<int>& a, int l, int r) {
  if (l >= r) return;
  int pivot = a[r], p = l;
  for (int j = l; j < r; j++)
    if (a[j] < pivot) @c
      swap(a[p++], a[j]); @m
  swap(a[p], a[r]);
  quickSort(a, l, p - 1); @p
  quickSort(a, p + 1, r);
}`, algo(t) {
    const sort = (l, r) => {
      if (l > r) return
      if (l === r) { t.fixed.add(l); return }
      let p = l
      for (let j = l; j < r; j++) {
        t.cmp(`Is ${t.val(j)} smaller than the pivot, ${t.val(r)}?`, { [r]: 'pivot', [j]: 'j' })
        if (t.val(j) < t.val(r)) t.swap(p++, j)
      }
      t.swap(p, r); t.fixed.add(p); t.pass(`Pivot ${t.val(p)} is in its final place.`)
      sort(l, p - 1); sort(p + 1, r)
    }
    sort(0, t.n - 1)
  } },
  heap: { name: 'Heap', cost: 'O(n log n) time, O(1) space', code: `void sift(vector<int>& a, int i, int n) {
  while (2 * i + 1 < n) {
    int c = 2 * i + 1;
    if (c + 1 < n && a[c + 1] > a[c]) c++;
    if (a[i] >= a[c]) return; @c
    swap(a[i], a[c]); @m
    i = c;
  }
}
for (int i = n / 2 - 1; i >= 0; i--) sift(a, i, n);
for (int end = n - 1; end > 0; end--) {
  swap(a[0], a[end]); @p
  sift(a, 0, end);
}`, algo(t) {
    const sift = (i, n) => {
      while (2 * i + 1 < n) {
        let c = 2 * i + 1
        if (c + 1 < n && t.val(c + 1) > t.val(c)) c++
        t.cmp(`Parent ${t.val(i)} vs bigger child ${t.val(c)}.`, { [i]: 'par', [c]: 'kid' })
        if (t.val(i) >= t.val(c)) return
        t.swap(i, c); i = c
      }
    }
    for (let i = (t.n >> 1) - 1; i >= 0; i--) sift(i, t.n)
    for (let end = t.n - 1; end > 0; end--) {
      t.swap(0, end); t.fixed.add(end); t.pass(`${t.val(end)} leaves the heap.`)
      sift(0, end)
    }
  } },
  shell: { name: 'Shell', cost: 'O(n²) worst with these gaps, O(1) space', code: `for (int gap = n / 2; gap > 0; gap /= 2) {
  for (int i = gap; i < n; i++) {
    for (int j = i; j >= gap; j -= gap) {
      if (a[j - gap] <= a[j]) break; @c
      swap(a[j - gap], a[j]); @m
    }
  }
} @p`, algo(t) {
    for (let g = t.n >> 1; g > 0; g >>= 1) {
      for (let i = g; i < t.n; i++)
        for (let j = i; j >= g; j -= g) {
          t.cmp(`Gap ${g}: is ${t.val(j - g)} bigger than ${t.val(j)}?`, { [j - g]: 'j-g', [j]: 'j' })
          if (t.val(j - g) <= t.val(j)) break
          t.swap(j - g, j)
        }
      t.pass(`Gap ${g} done.`)
    }
  } },
  counting: { name: 'Counting', cost: 'O(n + k) time and space', code: `vector<int> count(100, 0);
for (int x : a) count[x]++; @c
int k = 0;
for (int x = 0; x < 100; x++)
  while (count[x]-- > 0)
    a[k++] = x; @m`, algo(t) {
    t.a.forEach((x, i) => t.note(`Count one more ${x.v}.`, { [i]: '+1' }))
    const order = t.a.slice().sort((x, y) => x.v - y.v)
    order.forEach((x, k) => { t.move(t.a.indexOf(x), k); t.fixed.add(k) })
  } },
  radix: { name: 'Radix', cost: 'O(d × (n + 10)) time', code: `for (int e = 1; e < 100; e *= 10) {
  vector<int> b[10];
  for (int x : a) b[(x / e) % 10].push_back(x); @c
  int k = 0;
  for (auto& q : b)
    for (int x : q) a[k++] = x; @m
} @p`, algo(t) {
    for (const e of [1, 10]) {
      const digit = x => Math.floor(x.v / e) % 10
      t.a.forEach((x, i) => t.note(`${x.v} goes to bucket ${digit(x)}.`, { [i]: `b${digit(x)}` }))
      t.a.slice().sort((x, y) => digit(x) - digit(y)).forEach((x, k) => t.move(t.a.indexOf(x), k))
      t.pass(e === 1 ? 'Sorted by ones digit.' : 'Sorted by tens digit.')
    }
  } },
}

export function getSort(key) {
  const s = SORTS[key], lines = {}
  const code = s.code.split('\n').map((line, i) => line.replace(/ @([cmp])$/, (_, k) => { lines[k] = i; return '' }))
  const at = { compare: lines.c, swap: lines.m, pass: lines.p ?? lines.m }
  return { ...s, code, steps: v => run(v, s.algo).map(f => ({ ...f, line: at[f.kind] })) }
}
