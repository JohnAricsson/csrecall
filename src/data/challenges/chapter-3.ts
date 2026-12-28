import type { ChallengeQuestion } from "@/lib/challengeTypes";

/**
 * Chapter 3 Quick Challenges — Algorithms (`chapter-3`)
 * 100% derived from src/data/chapters/chapter-3.json (zero edits to chapter JSON).
 * Covers all 14 learnable topics with 18 questions (boss pool = 18 >= 15) across all 7 types.
 */
export const CHAPTER_3_CHALLENGES: ChallengeQuestion[] = [
  // 1. topic-1: Linear Search
  {
    id: "ch3-t1-q1",
    chapterId: "chapter-3",
    topicId: "topic-1",
    type: "mcq",
    stars: 5,
    question: "কোন পরিস্থিতিতে Binary Search-এর চেয়ে Linear Search বেশি কার্যকর?",
    options: [
      "যখন data unsorted থাকে, dataset ছোট হয়, বা data linked list-এ থাকে",
      "যখন কোটি সংখ্যক sorted element-এ দ্রুত খুঁজতে হয়",
      "যখন সবসময় O(log n) গ্যারান্টি দরকার",
      "যখন data কেবল hash table-এ থাকে",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "বড় sorted array-তে Binary Search (O(log n)) অনেক বেশি দ্রুত।",
      2: "Linear Search worst-case O(n) নেয়, O(log n) নয়।",
      3: "Hash table-এ average O(1) lookup হয়, linear scan লাগে না।",
    },
    explanation:
      "Linear Search sorted ও unsorted উভয় data-তেই চলে এবং linked list বা ছোট unsorted dataset-এ Binary Search-এর চেয়ে ভালো।",
  },

  // 2. topic-2: Binary Search
  {
    id: "ch3-t2-q1",
    chapterId: "chapter-3",
    topicId: "topic-2",
    type: "true-false",
    stars: 5,
    question: "Binary Search সম্পর্কে এই দাবিটি কি সত্য?",
    statement:
      "Unsorted array-তেও standard Binary Search সঠিকভাবে target খুঁজে বের করতে পারে।",
    isTrue: false,
    explanation:
      "ভুল! Standard Binary Search প্রতি step-এ অর্ধেক data বাদ দেয়, তাই data অবশ্যই sorted থাকতে হয়।",
  },
  {
    id: "ch3-t2-q2",
    chapterId: "chapter-3",
    topicId: "topic-2",
    type: "spot-bug",
    stars: 5,
    question: "বড় index-এ integer overflow-এর ঝুঁকি তৈরি করে এমন লাইনটি tap করো:",
    language: "javascript",
    codeLines: [
      "function binarySearch(arr, target) {",
      "  let low = 0, high = arr.length - 1;",
      "  while (low <= high) {",
      "    const mid = Math.floor((low + high) / 2); // Risky in 32-bit int!",
      "    if (arr[mid] === target) return mid;",
      "    if (arr[mid] < target) low = mid + 1; else high = mid - 1;",
      "  }",
      "  return -1;",
      "}",
    ],
    bugLineIndex: 3,
    explanation:
      "C++/Java-র মতো fixed-width integer language-এ `low + high` overflow করতে পারে। নিরাপদ সূত্র হলো `low + Math.floor((high - low) / 2)`।",
  },

  // 3. topic-3: Bubble Sort
  {
    id: "ch3-t3-q1",
    chapterId: "chapter-3",
    topicId: "topic-3",
    type: "mcq",
    stars: 5,
    question: "Optimized Bubble Sort-এর best-case Time Complexity কীভাবে O(n) হয়?",
    options: [
      "`swapped` flag ব্যবহার করলে প্রথম pass-এ কোনো swap না হলেই loop থেমে যায়",
      "এটি array-কে প্রতিবার অর্ধেক ভাগ করে",
      "এটি সবসময় একটি hash map ব্যবহার করে",
      "Bubble Sort কখনোই O(n) হতে পারে না",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "অর্ধেক ভাগ করা Divide & Conquer (Merge/Quick Sort)-এর বৈশিষ্ট্য।",
      2: "Bubble Sort in-place, কোনো hash map লাগে না।",
      3: "আগে থেকেই sorted array-তে `swapped` flag দিয়ে এক pass-এই O(n)-এ শেষ হয়।",
    },
    explanation:
      "একটি `swapped` flag রাখলে আগে থেকে sorted array-তে প্রথম pass-এ কোনো swap হয় না এবং O(n) সময়েই algorithm থেমে যায়।",
  },

  // 4. topic-4: Selection Sort
  {
    id: "ch3-t4-q1",
    chapterId: "chapter-3",
    topicId: "topic-4",
    type: "true-false",
    stars: 5,
    question: "Selection Sort সম্পর্কে এই statement-টি কি সঠিক?",
    statement:
      "Array আগে থেকেই sorted থাকলে Selection Sort O(n) সময়ে শেষ হয় এবং এটি একটি stable sort।",
    isTrue: false,
    explanation:
      "ভুল! Selection Sort প্রতি pass-এ minimum খুঁজতে বাকি পুরো unsorted অংশ scan করে, তাই best-case-এও O(n²); আর standard implementation-এ এটি unstable।",
  },

  // 5. topic-5: Insertion Sort
  {
    id: "ch3-t5-q1",
    chapterId: "chapter-3",
    topicId: "topic-5",
    type: "mcq",
    stars: 4,
    question: "বাস্তবে (in practice) Insertion Sort কোন ধরনের data-র জন্য সবচেয়ে বেশি কার্যকর?",
    options: [
      "ছোট array অথবা nearly sorted data-র জন্য",
      "লক্ষ লক্ষ সম্পূর্ণ উল্টো (reverse-sorted) element-এর জন্য",
      "শুধুমাত্র unweighted graph-এর জন্য",
      "যেখানে stability একদমই নিষিদ্ধ",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "বড় reverse-sorted array-তে Insertion Sort O(n²) হয়ে slow হয়ে যায়।",
      2: "এটি array/list sorting algorithm, graph algorithm নয়।",
      3: "Insertion Sort বরং একটি stable sorting algorithm।",
    },
    explanation:
      "Insertion Sort ছোট array ও nearly sorted data-তে খুব fast এবং অনেক hybrid sorting algorithm-এর অংশ হিসেবেও ব্যবহৃত হয়।",
  },

  // 6. topic-6: Merge Sort
  {
    id: "ch3-t6-q1",
    chapterId: "chapter-3",
    topicId: "topic-6",
    type: "arrange-steps",
    stars: 5,
    question: "Merge Sort কাজ করার সঠিক ধাপগুলো সাজাও:",
    steps: [
      "Array-কে মাঝখান থেকে বাম ও ডান দুই অর্ধেকে ভাগ করো",
      "বাম অর্ধেক এবং ডান অর্ধেককে recursively Merge Sort করো",
      "দুই sorted অর্ধেক তুলনা করে একটি sorted array-তে merge করো",
    ],
    explanation:
      "Merge Sort Divide & Conquer অনুসরণ করে—ভাগ করে, recursively sort করে, তারপর merge করে সব case-এ guaranteed O(n log n) ও stable ফল দেয়।",
  },

  // 7. topic-7: Quick Sort
  {
    id: "ch3-t7-q1",
    chapterId: "chapter-3",
    topicId: "topic-7",
    type: "mcq",
    stars: 5,
    question: "Quick Sort-এর Time Complexity কখন worst-case O(n²) হয়ে যায়?",
    options: [
      "যখন প্রতিবার সবচেয়ে ছোট বা বড় element pivot হয়ে unbalanced partition তৈরি হয়",
      "যখন প্রতিবার ঠিক মাঝখানের median element pivot হয়",
      "যখন array-তে মাত্র ২টি element থাকে",
      "Quick Sort কখনোই O(n²) হয় না",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "Balanced partition হলে Quick Sort O(n log n) সময়ে চলে।",
      2: "২টি element-এ constant কাজ হয়।",
      3: "Bad pivot selection-এ Quick Sort-এর worst case O(n²)।",
    },
    explanation:
      "বারবার unbalanced partition তৈরি হলে (যেমন sorted array-তে শেষ/প্রথম element pivot নিলে) Quick Sort O(n²) হয়ে যায়।",
  },

  // 8. topic-8: Important Sorting Concepts & Master Comparison
  {
    id: "ch3-t8-q1",
    chapterId: "chapter-3",
    topicId: "topic-8",
    type: "match-pairs",
    stars: 5,
    question: "Sorting algorithm-গুলোকে তাদের stability অনুযায়ী মেলাও:",
    pairs: [
      { left: "Merge Sort ও Insertion Sort", right: "Stable (সমান key-এর order ঠিক রাখে)" },
      { left: "Selection Sort ও Quick Sort", right: "Unstable (standard implementation)" },
      { left: "Merge Sort for Linked List", right: "Random access ছাড়াই pointer দিয়ে efficient split/merge" },
    ],
    explanation:
      "Bubble, Insertion ও Merge Sort stable; Selection ও Quick Sort standardভাবে unstable। Linked List-এ Merge Sort বেশি পছন্দনীয়।",
  },
  {
    id: "ch3-t8-q2",
    chapterId: "chapter-3",
    topicId: "topic-8",
    type: "fill-blank",
    stars: 5,
    question: "Sorting concept-টি পূরণ করো:",
    promptBefore:
      "যে sorting algorithm সমান key থাকা element-গুলোর আগের relative order বজায় রাখে, তাকে",
    promptAfter: "sorting algorithm বলে।",
    options: ["stable", "greedy", "cyclic", "recursive"],
    correctIndex: 0,
    wrongReasons: {
      1: "Greedy local optimal choice-এর কৌশল, stability নয়।",
      2: "Cyclic গ্রাফে cycle-এর সাথে সম্পর্কিত।",
      3: "Quick Sort recursive হয়েও unstable।",
    },
    explanation:
      "একাধিক field অনুযায়ী records sort করতে হলে আগের order ধরে রাখার জন্য stable sorting গুরুত্বপূর্ণ।",
  },

  // 9. topic-9: Greedy Algorithms & Fractional Knapsack
  {
    id: "ch3-t9-q1",
    chapterId: "chapter-3",
    topicId: "topic-9",
    type: "true-false",
    stars: 5,
    question: "Greedy ও Knapsack সম্পর্কে এই statement-টি কি সঠিক?",
    statement:
      "Fractional Knapsack-এর মতো একই Greedy (value/weight ratio) পদ্ধতি দিয়ে 0/1 Knapsack-ও সবসময় optimalভাবে solve করা যায়।",
    isTrue: false,
    explanation:
      "ভুল! 0/1 Knapsack-এ item ভাঙা যায় না—পুরোটা নিতে হবে বা বাদ দিতে হবে; তাই Greedy fail করতে পারে এবং Dynamic Programming ব্যবহৃত হয়।",
  },
  {
    id: "ch3-t9-q2",
    chapterId: "chapter-3",
    topicId: "topic-9",
    type: "output",
    stars: 4,
    question: "Fractional Knapsack-এ capacity = 50 হলে নিচের items থেকে সর্বোচ্চ value কত হবে?",
    language: "javascript",
    code: `// Items: { value, weight } sorted by value/weight ratio\nconst items = [\n  { v: 60, w: 10 },  // ratio 6\n  { v: 100, w: 20 }, // ratio 5\n  { v: 120, w: 30 }, // ratio 4\n];\nlet cap = 50, total = 0;\nfor (const it of items) {\n  const take = Math.min(cap, it.w);\n  total += (it.v / it.w) * take;\n  cap -= take;\n}\nconsole.log(total);`,
    options: ["240", "220", "280", "160"],
    correctIndex: 0,
    wrongReasons: {
      1: "তৃতীয় item-এর 20/30 অংশ নিলে 80 যোগ হয়: 60 + 100 + 80 = 240।",
      2: "মোট weight 60, কিন্তু capacity 50 হওয়ায় সবগুলো পুরো নেওয়া যাবে না।",
      3: "প্রথম ২টি item (weight 30) নেওয়ার পর আরও 20 capacity বাকি থাকে।",
    },
    explanation:
      "Ratio অনুযায়ী প্রথম ২টি (60 + 100, weight 30) এবং তৃতীয়টির 20/30 অংশ (80) নিলে মোট value হয় 240।",
  },

  // 10. topic-10: Minimum Spanning Tree (MST) & Kruskal's Algorithm
  {
    id: "ch3-t10-q1",
    chapterId: "chapter-3",
    topicId: "topic-10",
    type: "mcq",
    stars: 5,
    question: "V সংখ্যক vertex থাকা একটি connected graph-এর MST-তে ঠিক কতটি edge থাকে?",
    options: ["V - 1", "V", "V + 1", "V × (V - 1) / 2"],
    correctIndex: 0,
    wrongReasons: {
      1: "V-টি edge থাকলে অন্তত একটি cycle তৈরি হবে।",
      2: "V + 1 edge cycle ছাড়া থাকা অসম্ভব।",
      3: "এটি complete graph-এর মোট edge সংখ্যা, MST নয়।",
    },
    explanation:
      "একটি MST সব V-টি vertex-কে cycle ছাড়া সংযুক্ত করে, তাই এতে ঠিক V - 1 টি edge থাকে।",
  },
  {
    id: "ch3-t10-q2",
    chapterId: "chapter-3",
    topicId: "topic-10",
    type: "true-false",
    stars: 4,
    question: "MST সম্পর্কে এই দাবিটি কি সত্য?",
    statement: "একটি disconnected graph-এর সব vertex জুড়ে একটি single MST তৈরি করা সম্ভব।",
    isTrue: false,
    explanation:
      "ভুল! Disconnected graph-এ সব vertex একসাথে সংযুক্ত করা যায় না—এটি একটি Minimum Spanning Forest তৈরি করে।",
  },

  // 11. topic-11: Disjoint Set Union (DSU)
  {
    id: "ch3-t11-q1",
    chapterId: "chapter-3",
    topicId: "topic-11",
    type: "mcq",
    stars: 5,
    question: "Kruskal's Algorithm-এ Disjoint Set Union (DSU) কেন এত গুরুত্বপূর্ণ?",
    options: [
      "কোনো নতুন edge যোগ করলে cycle তৈরি হবে কিনা তা দ্রুত check ও component merge করতে",
      "Edge-গুলোকে alphabetical order-এ sort করতে",
      "Negative edge weight দূর করতে",
      "Graph-কে Adjacency Matrix-এ রূপান্তর করতে",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "Edge sorting আলাদাভাবে weight অনুযায়ী করা হয়।",
      2: "Kruskal negative weight-এও কাজ করে; DSU cycle detection-এর জন্য।",
      3: "DSU graph representation বদলায় না, connected components track করে।",
    },
    explanation:
      "DSU দ্রুত যাচাই করে দুটি vertex একই group/component-এ আছে কিনা—যাতে cycle তৈরি না করে Kruskal MST বানাতে পারে।",
  },

  // 12. topic-12: Prim's Algorithm
  {
    id: "ch3-t12-q1",
    chapterId: "chapter-3",
    topicId: "topic-12",
    type: "fill-blank",
    stars: 5,
    question: "Prim's Algorithm-এর complexity সম্পূর্ণ করো:",
    promptBefore: "Binary min-heap ব্যবহার করলে Prim's Algorithm-এর Time Complexity হয়",
    promptAfter: "।",
    options: ["O(E log V)", "O(V + E)", "O(1)", "O(2^V)"],
    correctIndex: 0,
    wrongReasons: {
      1: "O(V + E) হলো BFS/DFS-এর complexity; min-heap extract/decrease-key-তে log V factor লাগে।",
      2: "সব vertex ও edge প্রক্রিয়া করতে constant time যথেষ্ট নয়।",
      3: "Prim's polynomial-time greedy algorithm, exponential নয়।",
    },
    explanation:
      "Binary min-heap ও adjacency list ব্যবহার করলে Prim's Algorithm O(E log V) সময়ে একটি starting vertex থেকে MST বড় করে।",
  },

  // 13. topic-13: Dijkstra's Shortest Path Algorithm
  {
    id: "ch3-t13-q1",
    chapterId: "chapter-3",
    topicId: "topic-13",
    type: "mcq",
    stars: 5,
    question: "Negative edge weights থাকলে Dijkstra's Algorithm কেন fail করতে পারে, এবং এর বদলে কোন algorithm ব্যবহার করা হয়?",
    options: [
      "Finalize করা node-এর distance পরে negative edge দিয়ে আরও কমতে পারে; এর বদলে Bellman-Ford ব্যবহৃত হয়",
      "Dijkstra শুধু tree-তে কাজ করে; এর বদলে Bubble Sort ব্যবহৃত হয়",
      "Negative edge হলে queue overflow হয়; এর বদলে Selection Sort ব্যবহৃত হয়",
      "Dijkstra negative weight-এ কখনোই fail করে না",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "Dijkstra সাধারণ weighted non-negative graph-এ কাজ করে।",
      2: "Sorting algorithm দিয়ে shortest path বের করা হয় না।",
      3: "Negative weight Dijkstra-র greedy finalization assumption ভেঙে দেয়।",
    },
    explanation:
      "Dijkstra ধরে নেয় finalize করা node-এর distance আর কমবে না, যা negative edge ভেঙে দেয়। Bellman-Ford negative weights ও negative cycles handle করে।",
  },

  // 14. topic-14: Dynamic Programming Concepts
  {
    id: "ch3-t14-q1",
    chapterId: "chapter-3",
    topicId: "topic-14",
    type: "mcq",
    stars: 5,
    question: "কোন দুটি বৈশিষ্ট্য থাকলে Dynamic Programming (DP) ব্যবহার করা উপযুক্ত?",
    options: [
      "Overlapping Subproblems এবং Optimal Substructure",
      "শুধুমাত্র Unsorted Array এবং Random Access",
      "Cycle এবং Negative Weight",
      "শুধুমাত্র Constant Space O(1)",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "এগুলো DP-এর শর্ত নয়।",
      2: "এগুলো graph shortest-path-এর বৈশিষ্ট্য।",
      3: "DP বরং আগের subproblem-এর ফলাফল store করতে memory ব্যবহার করে।",
    },
    explanation:
      "Overlapping subproblems (একই subproblem বারবার আসা) এবং optimal substructure থাকলে DP দিয়ে আগের ফলাফল store করে reuse করা হয়।",
  },
];
