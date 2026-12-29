import json,subprocess
C=[] # title, idea, code body, mistake, your turn
def c(*a): C.append(a)
c('Your first program','A program is a list of instructions, run from top to bottom. main() is where it starts. cout prints.',r'''int main() {
  int marks = 72;              // int: a box that holds a whole number
  marks = marks + 5;           // take the old value, add 5, put it back
  cout << "Marks: " << marks;  // << sends things to the screen
}''','Forgetting the ; at the end of a line.','Change 72 to your own number and predict the output first.')
c('Decisions and loops','if chooses a path. for repeats. i is the counter: it starts at 1, runs while i <= 5, and i++ adds one.',r'''int main() {
  int sum = 0;
  for (int i = 1; i <= 5; i++) {
    if (i % 2 == 1) sum += i;  // % is remainder: 1 means odd
  }
  cout << sum;                 // 1 + 3 + 5
}''','Writing = (assign) where you meant == (compare).','Add only the even numbers instead.')
c('Functions and &','A function is a named job. Without & it gets a copy. With & it changes your original.',r'''void copyIt(int x)  { x = 100; }
void changeIt(int& x) { x = 100; }
int main() {
  int a = 1, b = 1;
  copyIt(a);
  changeIt(b);
  cout << a << " " << b;
}''','Passing a big vector without & copies all of it on every call.','Write a function that doubles a number in place.')
c('vector: your main tool','A row of boxes that can grow. Positions start at 0.',r'''int main() {
  vector<int> a = {30, 10, 20};
  a.push_back(5);                  // add at the end: 30 10 20 5
  a.pop_back();                    // remove the last one
  sort(a.begin(), a.end());        // smallest to biggest
  cout << a[0] << " " << a.size() << "\n";
  for (int x : a) cout << x << " "; // "for each x in a"
}''','Reading a[a.size()]. The last box is a[a.size() - 1].','Use reverse(a.begin(), a.end()) and print again.')
c('unordered_map and unordered_set','A map remembers a value for each key, like counting votes. A set only remembers whether something exists.',r'''int main() {
  unordered_map<char, int> votes;
  for (char c : string("abaca")) votes[c]++; // missing keys start at 0
  cout << votes['a'] << "\n";

  unordered_set<int> seen = {4, 7};
  cout << seen.count(7) << seen.count(9);    // 1 = yes, 0 = no
}''','Using votes[key] just to check: it creates the key. Use votes.count(key).','Count the letters of your name.')
c('stack and queue','A stack is a pile of plates: last in, first out. A queue is a ticket line: first in, first out.',r'''int main() {
  stack<int> s;  queue<int> q;
  for (int i = 1; i <= 3; i++) { s.push(i); q.push(i); }
  cout << s.top() << " " << q.front();
}''','Calling top() or front() when it is empty. Check empty() first.','pop() once from each and print again.')
c('Recursion','A function that calls itself on a smaller problem. It needs a stopping point, called the base case.',r'''int sum(int n) {
  if (n == 0) return 0;      // base case: stop
  return n + sum(n - 1);     // 3 + sum(2) → 3 + 2 + 1 + 0
}
int main() { cout << sum(3); }''','No base case: it runs until the program crashes.','Write factorial the same way.')
c('Big-O: how slow is it?','Count how the work grows as the input grows. One loop is O(n). A loop inside a loop is O(n²). Halving each time is O(log n).',r'''int main() {
  int n = 100, one = 0, two = 0, half = 0;
  for (int i = 0; i < n; i++) one++;
  for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) two++;
  for (int k = n; k > 1; k /= 2) half++;
  cout << one << " " << two << " " << half;
}''','Thinking two loops one after another is O(n²). It is still O(n).','Set n to 1000 and guess the three numbers.')
c('Kadane: best subarray','At each number ask: extend the old run, or start fresh here?',r'''int main() {
  int best = INT_MIN, run = 0;
  for (int x : {-2, 4, -1, 3, -6}) {
    run = max(x, run + x);    // start fresh or extend
    best = max(best, run);
  }
  cout << best;
}''','Starting best at 0 fails when every number is negative.','Also record where the best run starts.')
c('Backtracking template','Choose, explore, undo. This prints every subset.',r'''string s = "ab", path;
void go(int i) {
  if (i == s.size()) { cout << "{" << path << "} "; return; }
  path += s[i]; go(i + 1);   // choose and explore
  path.pop_back();           // undo
  go(i + 1);                 // skip it
}
int main() { go(0); }''','Forgetting the undo step.','Try s = "abc" and count the subsets.')
c('Dynamic programming','Remember answers so you never solve the same thing twice. 1) Say what dp[i] means. 2) Write how it uses smaller ones. 3) Set the starting values.',r'''int main() {
  vector<int> dp(11);        // dp[i] = i-th Fibonacci number
  dp[1] = 1;
  for (int i = 2; i <= 10; i++) dp[i] = dp[i-1] + dp[i-2];
  cout << dp[10];
}''','Writing code before you can say what dp[i] means.','Do it with just two variables.')
c('Union-Find (groups)','Each group has a leader. Same leader means connected.',r'''int p[10];
int find(int x) { return p[x] == x ? x : p[x] = find(p[x]); }
int main() {
  iota(p, p + 10, 0);        // everyone leads themselves
  p[find(1)] = find(2);      // join 1 and 2
  p[find(2)] = find(3);      // join 2 and 3
  cout << (find(1) == find(3)) << (find(1) == find(4));
}''','Joining x and y directly instead of their leaders.','Count how many groups are left.')
c('Dijkstra: cheapest path','Always expand the closest place next. Weights must not be negative. With no weights, plain BFS is enough; with negative ones, use Bellman-Ford.',r'''int main() {
  vector<pair<int,int>> g[3] = {{{1,4},{2,1}}, {}, {{1,2}}}; // {to, cost}
  vector<int> d(3, INT_MAX); d[0] = 0;
  priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> q;
  q.push({0, 0});            // {distance, node}
  while (q.size()) {
    auto [du, u] = q.top(); q.pop();
    if (du > d[u]) continue; // old entry
    for (auto [v, w] : g[u])
      if (du + w < d[v]) { d[v] = du + w; q.push({d[v], v}); }
  }
  cout << d[1];
}''','Using it when an edge is negative.','Add an edge and predict the new distance.')
c('GCD and the prime sieve','GCD repeats a remainder. The sieve crosses out multiples to find primes.',r'''int main() {
  cout << __gcd(48, 18) << "\n";
  vector<bool> comp(31);
  for (int i = 2; i <= 30; i++)
    if (!comp[i]) { cout << i << " "; for (int j = i*i; j <= 30; j += i) comp[j] = true; }
}''','Treating 1 as a prime.','Count the primes up to 100.')
out=[]
for t,idea,body,bad,task in C:
    src='#include <bits/stdc++.h>\nusing namespace std;\n'+body
    open('/tmp/x.cpp','w').write(src)
    subprocess.run(['g++','-std=c++17','/tmp/x.cpp','-o','/tmp/x'],check=True)
    r=subprocess.run(['/tmp/x'],capture_output=True,text=True).stdout
    out.append(dict(t=t,idea=idea,code=src,out=r,bad=bad,task=task))
json.dump(out,open('src/cards.json','w'))
print([o['out'] for o in out])
