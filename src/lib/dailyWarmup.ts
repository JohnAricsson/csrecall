export interface DailyWarmupItem {
  id: string;
  chapterId: string;
  chapterNumber: number;
  chapterTitle: string;
  topicId: string;
  prompt: string;
  code?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

/**
 * Validated CSE daily warmup pool strictly sourced from guest-accessible
 * Chapters 1 & 2 (never exposes restricted Chapter 3–12 content).
 */
export const DAILY_WARMUP_POOL: DailyWarmupItem[] = [
  {
    id: "warmup-const-mutation",
    chapterId: "chapter-1",
    chapterNumber: 1,
    chapterTitle: "Programming Concepts ও OOP",
    topicId: "topic-2",
    prompt: "JavaScript-এ নিচের কোডের আউটপুট কী হবে?",
    code: 'const user = { name: "Rahim" };\nuser.name = "Karim";\nconsole.log(user.name);',
    options: [
      '"Karim" প্রিন্ট হবে',
      "TypeError: Assignment to constant variable",
      '"Rahim" প্রিন্ট হবে',
      "undefined প্রিন্ট হবে",
    ],
    correctIndex: 0,
    explanation:
      "const কেবল variable-এ নতুন reference assign করা আটকায়; object-এর ভেতরের property mutate করা যায়।",
  },
  {
    id: "warmup-stack-vs-heap",
    chapterId: "chapter-1",
    chapterNumber: 1,
    chapterTitle: "Programming Concepts ও OOP",
    topicId: "topic-17",
    prompt: "Function call frame এবং local variable সাধারণত কোথায় store হয়?",
    options: [
      "Heap memory-তে",
      "Stack memory-তে",
      "Hard disk cache-এ",
      "Static data segment-এ",
    ],
    correctIndex: 1,
    explanation:
      "Stack memory LIFO নীতিতে কাজ করে এবং function call frame ও local variable দ্রুত allocate/free করে।",
  },
  {
    id: "warmup-pre-post-inc",
    chapterId: "chapter-1",
    chapterNumber: 1,
    chapterTitle: "Programming Concepts ও OOP",
    topicId: "topic-9",
    prompt: "নিচের C++ / JS কোডে b-এর মান কত হবে?",
    code: "let a = 5;\nlet b = a++;",
    options: ["b = 6, a = 6", "b = 5, a = 6", "b = 5, a = 5", "b = 6, a = 5"],
    correctIndex: 1,
    explanation:
      "Post-increment (a++) আগে বর্তমান মান (5) ব্যবহার করে b-তে বসায়, তারপর a-কে বাড়িয়ে 6 করে।",
  },
  {
    id: "warmup-array-lookup",
    chapterId: "ch-2",
    chapterNumber: 2,
    chapterTitle: "DATA STRUCTURES, GRAPHS এবং HASHING",
    topicId: "top-arrays",
    prompt: "একটি unsorted Array-তে index দিয়ে lookup এবং value দিয়ে search-এর Time Complexity যথাক্রমে কত?",
    options: [
      "O(1) এবং O(1)",
      "O(n) এবং O(1)",
      "O(1) এবং O(n)",
      "O(log n) এবং O(n)",
    ],
    correctIndex: 2,
    explanation:
      "Contiguous memory-র কারণে index দিয়ে direct access O(1), কিন্তু unsorted array-তে value খুঁজতে পুরোটা scan করতে হয় — O(n)।",
  },
  {
    id: "warmup-stack-lifo",
    chapterId: "ch-2",
    chapterNumber: 2,
    chapterTitle: "DATA STRUCTURES, GRAPHS এবং HASHING",
    topicId: "top-stack",
    prompt: "একটি Stack-এ ক্রমান্বয়ে 10, 20, 30 push করে একবার pop() করলে কোন মানটি বের হবে?",
    options: ["10", "20", "30", "Stack empty হয়ে যাবে"],
    correctIndex: 2,
    explanation:
      "Stack হলো Last In, First Out (LIFO) Data Structure — সবার শেষে ঢোকা 30 সবার আগে pop হবে।",
  },
  {
    id: "warmup-bfs-queue",
    chapterId: "ch-2",
    chapterNumber: 2,
    chapterTitle: "DATA STRUCTURES, GRAPHS এবং HASHING",
    topicId: "top-bfs",
    prompt: "Unweighted Graph-এ দুটি node-এর মধ্যে shortest path বের করতে কোন traversal ব্যবহৃত হয়?",
    options: [
      "Depth-First Search (DFS)",
      "Breadth-First Search (BFS)",
      "Postorder Traversal",
      "Binary Search",
    ],
    correctIndex: 1,
    explanation:
      "BFS Queue ব্যবহার করে level-by-level এগোয়, তাই unweighted graph-এ প্রথমবার target-এ পৌঁছালেই সেটি shortest path নিশ্চিত করে।",
  },
  {
    id: "warmup-bst-inorder",
    chapterId: "ch-2",
    chapterNumber: 2,
    chapterTitle: "DATA STRUCTURES, GRAPHS এবং HASHING",
    topicId: "top-tree-traversals",
    prompt: "একটি valid Binary Search Tree (BST)-এর কোন traversal সবসময় ascending sorted order দেয়?",
    options: ["Preorder", "Inorder", "Postorder", "Level-order"],
    correctIndex: 1,
    explanation:
      "BST-তে Left < Root < Right নিয়ম মেনে চলায় Inorder (Left → Root → Right) traversal সবসময় ছোট থেকে বড় ক্রমে মান দেয়।",
  },
  {
    id: "warmup-shallow-copy",
    chapterId: "chapter-1",
    chapterNumber: 1,
    chapterTitle: "Programming Concepts ও OOP",
    topicId: "topic-20",
    prompt: "Shallow Copy এবং Deep Copy-র মূল পার্থক্য কী?",
    options: [
      "Shallow copy nested object-এর reference share করে, Deep copy পুরোপুরি আলাদা copy বানায়",
      "Shallow copy কেবল primitive data-র জন্য কাজ করে",
      "Deep copy সবসময় Shallow copy-র চেয়ে দ্রুত",
      "দুটোই হুবহু একই কাজ করে",
    ],
    correctIndex: 0,
    explanation:
      "Shallow copy কেবল top-level property কপি করে, ভেতরের nested object-এর reference শেয়ার করে। Deep copy সব level আলাদাভাবে কপি করে।",
  },
];

/**
 * Deterministic daily challenge selector for a given UTC/local YYYY-MM-DD key.
 */
export function getDailyWarmup(dateStr?: string): {
  dateKey: string;
  item: DailyWarmupItem;
} {
  const key = dateStr ?? new Date().toISOString().split("T")[0]!;
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  const index = hash % DAILY_WARMUP_POOL.length;
  return {
    dateKey: key,
    item: DAILY_WARMUP_POOL[index]!,
  };
}
