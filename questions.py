import csv,glob,json,os
L='''hash|contains-duplicate valid-anagram two-sum group-anagrams top-k-frequent-elements product-of-array-except-self valid-sudoku longest-consecutive-sequence majority-element ransom-note isomorphic-strings first-unique-character-in-a-string intersection-of-two-arrays longest-common-prefix pascals-triangle missing-number find-all-numbers-disappeared-in-an-array set-matrix-zeroes rotate-image spiral-matrix first-missing-positive sort-colors next-permutation
two|reverse-words-in-a-string valid-palindrome reverse-string two-sum-ii-input-array-is-sorted 3sum container-with-most-water trapping-rain-water move-zeroes remove-duplicates-from-sorted-array remove-element merge-sorted-array squares-of-a-sorted-array is-subsequence 3sum-closest 4sum boats-to-save-people rotate-array
window|best-time-to-buy-and-sell-stock longest-substring-without-repeating-characters longest-repeating-character-replacement permutation-in-string minimum-window-substring sliding-window-maximum maximum-average-subarray-i minimum-size-subarray-sum fruit-into-baskets max-consecutive-ones-iii find-all-anagrams-in-a-string maximum-number-of-vowels-in-a-substring-of-given-length grumpy-bookstore-owner subarray-product-less-than-k
prefix|running-sum-of-1d-array find-pivot-index range-sum-query-immutable subarray-sum-equals-k contiguous-array subarray-sums-divisible-by-k continuous-subarray-sum range-sum-query-2d-immutable corporate-flight-bookings car-pooling
stack|backspace-string-compare valid-parentheses min-stack evaluate-reverse-polish-notation generate-parentheses daily-temperatures car-fleet largest-rectangle-in-histogram next-greater-element-i next-greater-element-ii implement-queue-using-stacks decode-string asteroid-collision remove-k-digits online-stock-span basic-calculator-ii simplify-path
search|binary-search search-a-2d-matrix koko-eating-bananas find-minimum-in-rotated-sorted-array search-in-rotated-sorted-array time-based-key-value-store median-of-two-sorted-arrays search-insert-position first-bad-version sqrtx find-first-and-last-position-of-element-in-sorted-array find-peak-element capacity-to-ship-packages-within-d-days split-array-largest-sum single-element-in-a-sorted-array
list|reverse-linked-list-ii reverse-linked-list merge-two-sorted-lists reorder-list remove-nth-node-from-end-of-list copy-list-with-random-pointer add-two-numbers linked-list-cycle find-the-duplicate-number lru-cache merge-k-sorted-lists reverse-nodes-in-k-group middle-of-the-linked-list palindrome-linked-list intersection-of-two-linked-lists linked-list-cycle-ii swap-nodes-in-pairs odd-even-linked-list sort-list rotate-list
tree|maximum-sum-bst-in-binary-tree range-sum-query-mutable path-sum-ii invert-binary-tree maximum-depth-of-binary-tree diameter-of-binary-tree balanced-binary-tree same-tree subtree-of-another-tree lowest-common-ancestor-of-a-binary-search-tree binary-tree-level-order-traversal binary-tree-right-side-view count-good-nodes-in-binary-tree validate-binary-search-tree kth-smallest-element-in-a-bst construct-binary-tree-from-preorder-and-inorder-traversal binary-tree-maximum-path-sum serialize-and-deserialize-binary-tree binary-tree-inorder-traversal symmetric-tree path-sum lowest-common-ancestor-of-a-binary-tree binary-tree-zigzag-level-order-traversal flatten-binary-tree-to-linked-list
trie|implement-trie-prefix-tree design-add-and-search-words-data-structure word-search-ii search-suggestions-system replace-words
heap|kth-largest-element-in-a-stream last-stone-weight k-closest-points-to-origin kth-largest-element-in-an-array task-scheduler design-twitter find-median-from-data-stream reorganize-string ipo kth-smallest-element-in-a-sorted-matrix
back|permutations-ii subsets combination-sum permutations subsets-ii combination-sum-ii word-search palindrome-partitioning letter-combinations-of-a-phone-number n-queens combinations sudoku-solver restore-ip-addresses
graph|open-the-lock number-of-islands max-area-of-island clone-graph pacific-atlantic-water-flow surrounded-regions rotting-oranges course-schedule course-schedule-ii redundant-connection word-ladder flood-fill 01-matrix number-of-provinces keys-and-rooms is-graph-bipartite find-eventual-safe-states accounts-merge
adv|find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance reconstruct-itinerary min-cost-to-connect-all-points network-delay-time swim-in-rising-water cheapest-flights-within-k-stops path-with-minimum-effort critical-connections-in-a-network evaluate-division
dp|fibonacci-number combination-sum-iv climbing-stairs min-cost-climbing-stairs house-robber house-robber-ii longest-palindromic-substring palindromic-substrings decode-ways coin-change maximum-product-subarray word-break longest-increasing-subsequence partition-equal-subset-sum perfect-squares jump-game-ii delete-and-earn
dp2|longest-palindromic-subsequence wildcard-matching unique-paths longest-common-subsequence best-time-to-buy-and-sell-stock-with-cooldown coin-change-ii target-sum interleaving-string longest-increasing-path-in-a-matrix distinct-subsequences edit-distance burst-balloons regular-expression-matching minimum-path-sum triangle maximal-square unique-paths-ii
greedy|queue-reconstruction-by-height maximum-subarray jump-game gas-station hand-of-straights merge-triplets-to-form-target-triplet partition-labels valid-parenthesis-string assign-cookies lemonade-change candy
interval|insert-interval merge-intervals non-overlapping-intervals minimum-interval-to-include-each-query minimum-number-of-arrows-to-burst-balloons interval-list-intersections
math|count-primes find-greatest-common-divisor-of-array excel-sheet-column-title fizz-buzz happy-number plus-one powx-n multiply-strings detect-squares single-number number-of-1-bits counting-bits reverse-bits sum-of-two-integers reverse-integer palindrome-number roman-to-integer'''
slug=lambda u:u.rstrip('/').split('/')[-1]
rank={'Easy':0,'Medium':1,'Hard':2}
info={}
for f in glob.glob('../co/*/all.csv'):
    for r in csv.DictReader(open(f)): info[slug(r['URL'])]=r
C={'Amazon':'amazon','Google':'google','Microsoft':'microsoft','Meta':'meta','Adobe':'adobe','Flipkart':'flipkart','Goldman Sachs':'goldman-sachs','Uber':'uber'}
tags={}
for name,d in C.items():
    f=f'../co/{d}/six-months.csv'
    if not os.path.exists(f): print('no data',name); continue
    for r in csv.DictReader(open(f)): tags.setdefault(slug(r['URL']),[]).append(name)
out=[];miss=[];seen=set()
for line in L.split('\n'):
    p,s=line.split('|'); g=[]
    for x in s.split():
        if x in seen: continue
        seen.add(x)
        if x not in info: miss.append(x); continue
        r=info[x]; g.append({'p':p,'s':x,'t':r['Title'],'d':r['Difficulty'],'c':tags.get(x,[])})
    out+=sorted(g,key=lambda q:rank[q['d']])
A=set('product-of-array-except-self valid-sudoku majority-element pascals-triangle missing-number set-matrix-zeroes rotate-image spiral-matrix first-missing-positive sort-colors next-permutation find-all-numbers-disappeared-in-an-array longest-common-prefix'.split())
for q in out:
    if q['s'] in A: q['p']='array'
out.sort(key=lambda q:q['p']!='array')
for q in out:
    r=info[q['s']]; q['a']=next(v for k,v in r.items() if k.startswith('Accept')).strip()
json.dump(out,open('src/data.json','w'),separators=(',',':'))
print(len(out),'missing',miss,'tagged',sum(1 for q in out if q['c']))
