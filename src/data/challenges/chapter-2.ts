import type { ChallengeQuestion } from "@/lib/challengeTypes";

/**
 * Chapter 2 Quick Challenges — Data Structures, Graphs ও Hashing (`ch-2`)
 * 100% derived from src/data/chapters/chapter-2.json (zero edits to chapter JSON).
 * Covers all 31 learnable topics across all 7 interactive question types.
 */
export const CHAPTER_2_CHALLENGES: ChallengeQuestion[] = [
  // 1. top-ds-overview
  {
    id: "ch2-overview-q1",
    chapterId: "ch-2",
    topicId: "top-ds-overview",
    type: "mcq",
    stars: 4,
    question: "Hash Table সাধারণত কোন ধরনের Data Structure হিসেবে শ্রেণিবদ্ধ হয়?",
    options: [
      "Hash-based data structure (hash function দিয়ে অবস্থান ঠিক করে)",
      "শুধুমাত্র একটি linear linked list",
      "শুধুমাত্র একটি sorted binary tree",
      "কোনো data structure নয়, এটি একটি sorting algorithm",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "Hash Table sequential node chain নয়; hash function দিয়ে সরাসরি bucket ঠিক করে।",
      2: "Tree-এর বদলে hash function দিয়ে key map করা হয়।",
      3: "Hash Table একটি data structure, sorting algorithm নয়।",
    },
    explanation:
      "Hash Table-কে সাধারণত আলাদাভাবে hash-based data structure ধরা হয়, কারণ এটি hash function ব্যবহার করে data কোথায় store হবে তা ঠিক করে।",
  },
  // 2. top-arrays
  {
    id: "ch2-arrays-q1",
    chapterId: "ch-2",
    topicId: "top-arrays",
    type: "true-false",
    stars: 5,
    question: "Array সম্পর্কে এই statement-টি কি সঠিক?",
    statement:
      "Array-তে index access এবং unsorted array-তে value search — দুটোই O(1) সময়ে হয়।",
    isTrue: false,
    explanation:
      "ভুল! Index দিয়ে সরাসরি access করা O(1), কিন্তু linear search দিয়ে কোনো নির্দিষ্ট value খুঁজতে O(n) সময় লাগে।",
  },
  // 3. top-strings
  {
    id: "ch2-strings-q1",
    chapterId: "ch-2",
    topicId: "top-strings",
    type: "output",
    stars: 5,
    question: "এই JavaScript কোডে `console.log(word)` কী প্রিন্ট করবে?",
    language: "javascript",
    code: `let word = "hello";\nword[0] = "y";\nconsole.log(word);`,
    options: ['"hello"', '"yello"', '"y"', "undefined"],
    correctIndex: 0,
    wrongReasons: {
      1: "JavaScript-এ String immutable, তাই `word[0] = 'y'` মূল string পরিবর্তন করে না।",
      2: "এটি পুরো string replace করে না।",
      3: "`word` এখনো valid string `\"hello\"` ধরে রেখেছে।",
    },
    explanation:
      "JavaScript string immutable, তাই index দিয়ে character direct change করা যায় না। নতুন string বানাতে reassign করতে হয় (`word = 'y' + word.slice(1)`)।",
  },
  // 4. top-vector
  {
    id: "ch2-vector-q1",
    chapterId: "ch-2",
    topicId: "top-vector",
    type: "mcq",
    stars: 5,
    question: "C++ `vector::push_back()`-এর Time Complexity সম্পর্কে সঠিক তথ্য কোনটি?",
    options: [
      "Amortized O(1); তবে resize হলে existing elements copy/move করতে O(n) লাগে",
      "সবসময় strictly O(1), কখনোই resize হয় না",
      "সবসময় O(n²)",
      "সবসময় O(log n)",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "Capacity পূর্ণ হলে নতুন বড় array allocate করে O(n) element move করতে হয়।",
      2: "push_back-এ nested loop চলে না।",
      3: "Vector tree-based নয়, dynamic contiguous array।",
    },
    explanation:
      "`vector::push_back()` সাধারণত O(1), কিন্তু capacity শেষ হয়ে resize হলে O(n) element copy/move লাগে — তাই একে amortized O(1) বলা হয়।",
  },
  // 5. top-linked-lists
  {
    id: "ch2-ll-q1",
    chapterId: "ch-2",
    topicId: "top-linked-lists",
    type: "true-false",
    stars: 5,
    question: "Linked List সম্পর্কে এই দাবিটি কি সত্য?",
    statement:
      "Linked List-এ যেকোনো অবস্থানে insertion সবসময় O(1), এমনকি position খুঁজে বের করতে হলেও।",
    isTrue: false,
    explanation:
      "ভুল! Insertion শুধুমাত্র তখনই O(1) যখন target node-এর reference আগে থেকেই জানা থাকে। Position খুঁজে বের করতে traverse করলে O(n) সময় লাগে।",
  },
  // 6. top-stack
  {
    id: "ch2-stack-q1",
    chapterId: "ch-2",
    topicId: "top-stack",
    type: "fill-blank",
    stars: 5,
    question: "সঠিক শব্দটি বেছে নাও:",
    promptBefore:
      "খালি stack-এ `pop()` call করলে সেটি একটি invalid operation, যাকে stack",
    promptAfter: "বলা হয়।",
    options: ["underflow", "overflow", "hashing", "rebalancing"],
    correctIndex: 0,
    wrongReasons: {
      1: "Overflow হয় যখন stack full অবস্থায় নতুন element push করা হয়।",
      2: "Hashing key থেকে index বের করার পদ্ধতি।",
      3: "Rebalancing tree data structure-এ ব্যবহৃত হয়।",
    },
    explanation:
      "খালি stack-এ `pop()` করলে underflow হতে পারে; তাই access বা remove করার আগে stack খালি কিনা check করতে হয়।",
  },
  // 7. top-queue
  {
    id: "ch2-queue-q1",
    chapterId: "ch-2",
    topicId: "top-queue",
    type: "mcq",
    stars: 4,
    question: "Queue কোন নীতিতে কাজ করে?",
    options: [
      "FIFO (First In, First Out — যেটা আগে ঢোকে সেটা আগে বের হয়)",
      "LIFO (Last In, First Out)",
      "সবসময় সবচেয়ে বড় মান আগে বের হয়",
      "Random order-এ বের হয়",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "LIFO হলো Stack-এর নীতি, Queue-এর নয়।",
      2: "এটি Max-Heap / Priority Queue-এর বৈশিষ্ট্য।",
      3: "Queue insertion order strictভাবে মেনে চলে।",
    },
    explanation:
      "Queue-তে যেটা প্রথমে ঢোকে (enqueue), সেটাই সবার আগে বের হয় (dequeue) — অর্থাৎ FIFO।",
  },
  // 8. top-circular-queue
  {
    id: "ch2-cqueue-q1",
    chapterId: "ch-2",
    topicId: "top-circular-queue",
    type: "mcq",
    stars: 4,
    question: "সাধারণ array-based queue-এর বদলে Circular Queue কেন ব্যবহার করা হয়?",
    options: [
      "Dequeue-এর পর সামনে তৈরি হওয়া ফাঁকা জায়গাগুলো efficiently পুনরায় ব্যবহার করতে",
      "Element-গুলোকে স্বয়ংক্রিয়ভাবে sort করে রাখতে",
      "O(1) সময়ে যেকোনো value search করতে",
      "Memory ছাড়াই data রাখতে",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "Circular Queue sorting করে না।",
      2: "Value search করতে এখনো O(n) লাগে।",
      3: "Fixed-size array বা buffer-এ memory লাগেই।",
    },
    explanation:
      "Circular Queue শেষ index থেকে আবার শুরুতে wrap-around করে, ফলে dequeue-এর পর সামনের ফাঁকা জায়গা efficiently reuse হয়।",
  },
  // 9. top-stack-vs-queue
  {
    id: "ch2-sq-q1",
    chapterId: "ch-2",
    topicId: "top-stack-vs-queue",
    type: "match-pairs",
    stars: 5,
    question: "Stack ও Queue-এর নীতি এবং ব্যবহার মেলাও:",
    pairs: [
      { left: "Stack", right: "LIFO নীতি · DFS-এ ব্যবহৃত হয়" },
      { left: "Queue", right: "FIFO নীতি · BFS-এ ব্যবহৃত হয়" },
    ],
    explanation:
      "Stack কাজ করে LIFO নীতিতে (DFS-এ ব্যবহৃত), আর Queue কাজ করে FIFO নীতিতে (BFS-এ ব্যবহৃত)।",
  },
  // 10. top-trees
  {
    id: "ch2-trees-q1",
    chapterId: "ch-2",
    topicId: "top-trees",
    type: "true-false",
    stars: 5,
    question: "Standard Tree সম্পর্কে এই statement-টি কি সত্য?",
    statement: "একটি standard Tree data structure-এ এক বা একাধিক cycle থাকতে পারে।",
    isTrue: false,
    explanation:
      "ভুল! Tree হলো parent-child relationship-এর hierarchical structure; একটি standard tree-তে কখনোই cycle থাকে না।",
  },
  // 11. top-binary-tree
  {
    id: "ch2-bt-q1",
    chapterId: "ch-2",
    topicId: "top-binary-tree",
    type: "fill-blank",
    stars: 4,
    question: "শূন্যস্থান পূরণ করো:",
    promptBefore: "একটি Binary Tree-তে প্রতিটি node-এর সর্বোচ্চ",
    promptAfter: "টি child (left ও right) থাকতে পারে।",
    options: ["২", "৩", "১", "অসীম"],
    correctIndex: 0,
    wrongReasons: {
      1: "সর্বোচ্চ ৩টি child হলে সেটি ternary tree হতো।",
      2: "১টি child হলে সেটি linked list-এর মতো হয়ে যেত।",
      3: "অসীম সংখ্যক child সাধারণ N-ary tree-তে হয়, Binary Tree-তে নয়।",
    },
    explanation:
      "Binary Tree-তে প্রতিটি node-এর সর্বোচ্চ ২টি child (left ও right) থাকে; এটি BST, Heap এবং Expression Tree-এর ভিত্তি।",
  },
  // 12. top-bst
  {
    id: "ch2-bst-q1",
    chapterId: "ch-2",
    topicId: "top-bst",
    type: "true-false",
    stars: 5,
    question: "Binary Search Tree (BST) সম্পর্কে এই কথাটি কি সবসময় সত্য?",
    statement: "BST-তে search operation সবসময় O(log n) সময়েই শেষ হয়।",
    isTrue: false,
    explanation:
      "ভুল! Balanced BST-তে search O(log n), কিন্তু skewed BST হলে এটি linked list-এর মতো হয়ে worst-case O(n) সময় নেয়।",
  },
  // 13. top-tree-traversals
  {
    id: "ch2-trav-q1",
    chapterId: "ch-2",
    topicId: "top-tree-traversals",
    type: "match-pairs",
    stars: 5,
    question: "Tree Traversal-গুলোর কাজের সাথে জোড়া মেলাও:",
    pairs: [
      { left: "Inorder", right: "Valid BST-তে sorted output দেয়" },
      { left: "Preorder", right: "Root সবার আগে visit করে" },
      { left: "Postorder", right: "Root সবার শেষে visit করে" },
      { left: "Level Order", right: "Level বাই level explore করে" },
    ],
    explanation:
      "Inorder valid BST-কে sorted দেয়, Preorder root আগে, Postorder root শেষে এবং Level Order level ধরে চলে।",
  },
  // 14. top-heaps
  {
    id: "ch2-heaps-q1",
    chapterId: "ch-2",
    topicId: "top-heaps",
    type: "mcq",
    stars: 5,
    question: "Heap-এ min/max element access এবং insert/delete-এর Time Complexity যথাক্রমে কত?",
    options: [
      "Access O(1), Insert/Delete O(log n)",
      "Access O(log n), Insert/Delete O(1)",
      "দুটোই O(n)",
      "দুটোই O(1)",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "Root-এই min/max থাকে তাই access O(1), আর heapify করতে O(log n) লাগে।",
      2: "Complete Binary Tree হওয়ার কারণে height O(log n), O(n) নয়।",
      3: "Insert/delete-এর পর heap property ঠিক করতে O(log n) লাগে।",
    },
    explanation:
      "Heap হলো Complete Binary Tree যা O(1) সময়ে min/max (root) দেয় এবং O(log n) সময়ে insert/delete করে।",
  },
  // 15. top-priority-queue
  {
    id: "ch2-pq-q1",
    chapterId: "ch-2",
    topicId: "top-priority-queue",
    type: "true-false",
    stars: 5,
    question: "Heap / Priority Queue সম্পর্কে এই দাবিটি কি সত্য?",
    statement: "একটি Heap-এর ভেতরের সব element সম্পূর্ণভাবে sorted অবস্থায় থাকে।",
    isTrue: false,
    explanation:
      "ভুল! Heap সব data sort করে রাখে না—শুধুমাত্র parent-child heap property নিশ্চিত করে যাতে top priority element দ্রুত পাওয়া যায়।",
  },
  // 16. top-graphs-intro
  {
    id: "ch2-graphs-q1",
    chapterId: "ch-2",
    topicId: "top-graphs-intro",
    type: "fill-blank",
    stars: 4,
    question: "শূন্যস্থান পূরণ করো:",
    promptBefore: "Graph হলো Vertices (nodes) এবং",
    promptAfter: "(connections)-এর সমন্বয়, যা নেটওয়ার্ক ও ম্যাপ মডেল করতে ব্যবহৃত হয়।",
    options: ["Edges", "Buckets", "Stacks", "Pointers"],
    correctIndex: 0,
    wrongReasons: {
      1: "Buckets Hash Table-এ ব্যবহৃত হয়।",
      2: "Stack আলাদা linear data structure।",
      3: "Pointer memory address নির্দেশ করে, graph connection-কে Edge বলা হয়।",
    },
    explanation:
      "Graph তৈরি হয় Vertices (nodes) এবং তাদের সংযোগকারী Edges দিয়ে।",
  },
  // 17. top-adj-matrix
  {
    id: "ch2-adjm-q1",
    chapterId: "ch-2",
    topicId: "top-adj-matrix",
    type: "mcq",
    stars: 5,
    question: "Sparse graph-এর জন্য Adjacency Matrix কেন সাধারণত ভালো পছন্দ নয়?",
    options: [
      "Edge কম থাকলেও এটি পুরো O(V²) memory দখল করে রাখে",
      "এতে কোনো edge আছে কিনা check করা যায় না",
      "এটি undirected graph store করতে পারে না",
      "এটি সবসময় O(V³) space নেয়",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "Matrix-এ edge lookup বরং O(1) সময়ে খুব fast হয়।",
      2: "Undirected graph-এ symmetricভাবে `matrix[u][v] = matrix[v][u] = 1` রাখা যায়।",
      3: "V×V টেবিলের space O(V²), O(V³) নয়।",
    },
    explanation:
      "Adjacency Matrix দ্রুত O(1) edge check দেয়, কিন্তু V×V সাইজের কারণে sparse graph-এও O(V²) memory খরচ করে।",
  },
  // 18. top-adj-list
  {
    id: "ch2-adjl-q1",
    chapterId: "ch-2",
    topicId: "top-adj-list",
    type: "mcq",
    stars: 5,
    question: "Sparse Graph-এর জন্য Adjacency List-এর Space Complexity কত?",
    options: ["O(V + E)", "O(V²)", "O(1)", "O(E²)"],
    correctIndex: 0,
    wrongReasons: {
      1: "O(V²) হলো Adjacency Matrix-এর space complexity।",
      2: "সব vertex ও edge store করতে V ও E-এর ওপর নির্ভরশীল memory লাগে।",
      3: "প্রতিটি edge কেবল তার endpoint-এর list-এ থাকে, E² নয়।",
    },
    explanation:
      "Adjacency List প্রতিটি vertex-এর প্রতিবেশীদের list রাখে, তাই Sparse Graph-এ এটি মাত্র O(V + E) space নেয়।",
  },
  // 19. top-adj-matrix-vs-list
  {
    id: "ch2-adjcmp-q1",
    chapterId: "ch-2",
    topicId: "top-adj-matrix-vs-list",
    type: "match-pairs",
    stars: 4,
    question: "Graph-এর ধরন অনুযায়ী সঠিক representation মেলাও:",
    pairs: [
      { left: "Dense Graph", right: "Adjacency Matrix বেশি উপযোগী" },
      { left: "Sparse Graph", right: "Adjacency List (O(V + E) space)" },
    ],
    explanation:
      "Dense graph-এ Matrix এবং Sparse graph-এ Adjacency List বেশি কার্যকর।",
  },
  // 20. top-graph-visited
  {
    id: "ch2-visited-q1",
    chapterId: "ch-2",
    topicId: "top-graph-visited",
    type: "true-false",
    stars: 5,
    question: "Graph Traversal সম্পর্কে এই statement-টি কি সঠিক?",
    statement:
      "Cyclic graph-এ `visited` array ব্যবহার করা optional; এটি না থাকলেও traversal স্বাভাবিকভাবেই শেষ হয়ে যাবে।",
    isTrue: false,
    explanation:
      "ভুল! Graph-এ cycle থাকলে `visited` tracking ছাড়া traversal বারবার একই node-গুলোতে ঘুরতে থাকবে এবং infinite loop তৈরি হবে।",
  },
  // 21. top-bfs
  {
    id: "ch2-bfs-q1",
    chapterId: "ch-2",
    topicId: "top-bfs",
    type: "arrange-steps",
    stars: 5,
    question: "BFS (Breadth-First Search) কাজ করার সঠিক ধাপগুলো সাজাও:",
    steps: [
      "Starting node-কে visited mark করে Queue-তে enqueue করো",
      "Queue থেকে সামনের (front) node-টি dequeue করো",
      "ওই node-এর সব unvisited neighbor-কে visited mark করে Queue-তে দাও",
      "Queue খালি না হওয়া পর্যন্ত level by level প্রক্রিয়াটি চালাও",
    ],
    explanation:
      "BFS একটি Queue ব্যবহার করে এবং starting node থেকে level by level explore করে (unweighted graph-এ shortest path দেয়)।",
  },
  // 22. top-dfs
  {
    id: "ch2-dfs-q1",
    chapterId: "ch-2",
    topicId: "top-dfs",
    type: "true-false",
    stars: 5,
    question: "DFS সম্পর্কে এই দাবিটি কি সত্য?",
    statement:
      "DFS (Depth-First Search) সবসময় একটি explicit Stack ব্যবহার করেই লিখতে হয়; Recursion দিয়ে করা যায় না।",
    isTrue: false,
    explanation:
      "ভুল! DFS explicit Stack অথবা Recursion—যেকোনো একটি ব্যবহার করেই O(V + E) সময়ে implement করা যায়।",
  },
  // 23. top-bfs-vs-dfs
  {
    id: "ch2-bfsdfs-q1",
    chapterId: "ch-2",
    topicId: "top-bfs-vs-dfs",
    type: "match-pairs",
    stars: 5,
    question: "কোন সমস্যার জন্য কোন Traversal বেছে নেবে?",
    pairs: [
      { left: "BFS", right: "Unweighted graph-এ shortest path ও level-order exploration" },
      { left: "DFS", right: "গভীর exploration, cycle detection ও topological problem" },
    ],
    explanation:
      "কোনোটাই সবক্ষেত্রে সেরা নয়—unweighted shortest path-এ BFS, আর গভীর exploration/cycle detection-এ DFS উপযোগী।",
  },
  // 24. top-hashing-fundamentals
  {
    id: "ch2-hash-q1",
    chapterId: "ch-2",
    topicId: "top-hashing-fundamentals",
    type: "true-false",
    stars: 5,
    question: "Hashing সম্পর্কে এই statement-টি কি সঠিক?",
    statement:
      "Hash Table যেকোনো অবস্থাতেই (worst-case-এও) strictly O(1) lookup নিশ্চিত করে।",
    isTrue: false,
    explanation:
      "ভুল! O(1) হলো average-case performance। Collision অনেক বেশি হলে worst-case lookup O(n) পর্যন্ত slow হয়ে যেতে পারে।",
  },
  // 25. top-hashmap-vs-hashset
  {
    id: "ch2-mapset-q1",
    chapterId: "ch-2",
    topicId: "top-hashmap-vs-hashset",
    type: "mcq",
    stars: 5,
    question: "HashMap-এর বদলে কখন HashSet ব্যবহার করা সবচেয়ে উপযুক্ত?",
    options: [
      "যখন শুধু কোনো element আছে কিনা (membership check) বা duplicate খুঁজতে হয় এবং extra value লাগে না",
      "যখন প্রতিটি key-এর সাথে একটি count বা object value রাখতে হয়",
      "যখন সবসময় sorted order দরকার হয়",
      "যখন duplicate element বারবার সংরক্ষণ করতে হয়",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "Key-value pair (যেমন count) রাখতে হলে HashMap লাগে।",
      2: "HashSet সাধারণত sorted order guarantee করে না।",
      3: "HashSet কেবল unique values রাখে, duplicate রাখে না।",
    },
    explanation:
      "HashMap key-value রাখে, আর HashSet শুধু unique values রাখে—তাই membership checking ও duplicate detection-এ HashSet আদর্শ।",
  },
  // 26. top-cpp-containers
  {
    id: "ch2-cppc-q1",
    chapterId: "ch-2",
    topicId: "top-cpp-containers",
    type: "match-pairs",
    stars: 4,
    question: "C++ container-গুলোর পেছনের structure ও complexity মেলাও:",
    pairs: [
      { left: "unordered_map / unordered_set", right: "Hash Table · গড়ে O(1)" },
      { left: "map / set", right: "Red-Black Tree · O(log n) sorted order" },
    ],
    explanation:
      "C++-এ `unordered_map`/`unordered_set` Hash Table দিয়ে গড়ে O(1), আর `map`/`set` Red-Black Tree দিয়ে O(log n) সময়ে sorted order রাখে।",
  },
  // 27. top-pattern-frequency-counter
  {
    id: "ch2-freq-q1",
    chapterId: "ch-2",
    topicId: "top-pattern-frequency-counter",
    type: "output",
    stars: 5,
    question: "এই Frequency Counter কোডে `freq.get(3)` কী return করবে?",
    language: "javascript",
    code: `const arr = [1, 2, 2, 3, 3, 3];\nconst freq = new Map();\nfor (const num of arr) {\n  freq.set(num, (freq.get(num) || 0) + 1);\n}\nconsole.log(freq.get(3));`,
    options: ["3", "2", "1", "undefined"],
    correctIndex: 0,
    wrongReasons: {
      1: "2 আছে দুবার, কিন্তু 3 আছে তিনবার।",
      2: "1 আছে একবার, 3 নয়।",
      3: "3 array-তে উপস্থিত থাকায় Map-এ তার count 3 হিসেবে store হয়েছে।",
    },
    explanation:
      "Frequency Counter একবার O(n) traverse করেই প্রতিটি সংখ্যার count Map-এ জমা করে; এখানে `3` তিনবার আছে।",
  },
  // 28. top-pattern-two-sum
  {
    id: "ch2-twosum-q1",
    chapterId: "ch-2",
    topicId: "top-pattern-two-sum",
    type: "spot-bug",
    stars: 5,
    question: "Two Sum-এ একই element দুবার ব্যবহার হয়ে যাওয়ার bug কোন লাইনের ক্রমে আছে? সেই লাইনটি tap করো:",
    language: "javascript",
    codeLines: [
      "function twoSum(nums, target) {",
      "  const map = new Map();",
      "  for (let i = 0; i < nums.length; i++) {",
      "    map.set(nums[i], i); // Added BEFORE checking complement!",
      "    const comp = target - nums[i];",
      "    if (map.has(comp)) return [map.get(comp), i];",
      "  }",
      "}",
    ],
    bugLineIndex: 3,
    explanation:
      "বর্তমান element যোগ করার আগেই complement চেক করতে হয়। আগে `map.set(nums[i], i)` করলে `target = 6, nums[i] = 3`-এর ক্ষেত্রে একই index দুবার return হয়ে যায়!",
  },
  // 29. top-pattern-duplicate-detection
  {
    id: "ch2-dup-q1",
    chapterId: "ch-2",
    topicId: "top-pattern-duplicate-detection",
    type: "output",
    stars: 4,
    question: "এই Duplicate Detection ফাংশনে `hasDuplicate([4, 2, 7, 2])` কী return করবে?",
    language: "javascript",
    code: `function hasDuplicate(arr) {\n  const set = new Set();\n  for (const num of arr) {\n    if (set.has(num)) return true;\n    set.add(num);\n  }\n  return false;\n}\nconsole.log(hasDuplicate([4, 2, 7, 2]));`,
    options: ["true", "false", "2", "undefined"],
    correctIndex: 0,
    wrongReasons: {
      1: "দ্বিতীয়বার `2` পাওয়ার সাথে সাথে `set.has(2)` true হয়।",
      2: "ফাংশনটি boolean return করে, সংখ্যা নয়।",
      3: "সব path-এই explicit boolean return আছে।",
    },
    explanation:
      "HashSet দিয়ে O(n) গড় সময়ে duplicate শনাক্ত করা যায়—দ্বিতীয়বার `2` এলেই `set.has(2)` true ফেরত দেয়।",
  },
  // 30. top-pattern-char-frequency
  {
    id: "ch2-charf-q1",
    chapterId: "ch-2",
    topicId: "top-pattern-char-frequency",
    type: "mcq",
    stars: 4,
    question: "Character Frequency Counting কীভাবে দুটি string anagram কিনা তা যাচাই করতে সাহায্য করে?",
    options: [
      "দুটি string-এ একই characters হুবহু একই frequency-তে থাকলে তারা anagram হয়",
      "শুধু string-এর length সমান হলেই anagram প্রমাণ হয়",
      "শুধু প্রথম অক্ষর মিললেই anagram হয়",
      "Character frequency দিয়ে anagram চেক করা যায় না",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "`ab` এবং `cd`-এর length সমান হলেও এরা anagram নয়।",
      2: "সব character-এর count মিলতে হয়, শুধু প্রথম অক্ষর নয়।",
      3: "Map দিয়ে O(n) সময়ে character frequency মিলিয়েই anagram চেক করা হয়।",
    },
    explanation:
      "দুটি string তখনই anagram হয় যখন তাদের মধ্যে একই characters হুবহু একই frequency-তে থাকে।",
  },
  // 31. top-hashing-cheatsheet
  {
    id: "ch2-cheat-q1",
    chapterId: "ch-2",
    topicId: "top-hashing-cheatsheet",
    type: "fill-blank",
    stars: 5,
    question: "Problem-solving pattern-টি সম্পূর্ণ করো:",
    promptBefore:
      "Frequency counting, pair lookup (Two Sum), বা duplicate detection দেখলেই HashMap/HashSet ব্যবহার করে O(n²) থেকে গড়ে",
    promptAfter: "-এ নামিয়ে আনা যায়।",
    options: ["O(n)", "O(n³)", "O(2ⁿ)", "O(n! )"],
    correctIndex: 0,
    wrongReasons: {
      1: "O(n³) আরও ধীর, দ্রুততর নয়।",
      2: "O(2ⁿ) exponential time, hashing-এর ফল নয়।",
      3: "O(n!) factorial time, যা অনেক ধীর।",
    },
    explanation:
      "Nested loop-এর O(n²) সময়কে HashMap/HashSet ব্যবহার করে এক pass-এ গড়ে O(n)-এ নামিয়ে আনা যায়।",
  },
];
