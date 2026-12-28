import type { ChallengeQuestion } from "@/lib/challengeTypes";

/**
 * Chapter 9 Quick Challenges — Operating Systems ও Core Architecture (`chapter-9`)
 * 100% derived from src/data/chapters/chapter-9.json. Covers all 8 learnable topics (16 questions >= 15).
 */
export const CHAPTER_9_CHALLENGES: ChallengeQuestion[] = [
  // 1. topic-os-kernel-modes
  {
    id: "ch9-mode-q1",
    chapterId: "chapter-9",
    topicId: "topic-os-kernel-modes",
    type: "true-false",
    stars: 5,
    question: "CPU Dual-Mode Operation সম্পর্কে এই statement-টি কি সঠিক?",
    statement: "User Mode-এ থাকা সাধারণ program কোনো system call ছাড়াই সরাসরি privileged hardware instructions চালাতে পারে।",
    isTrue: false,
    explanation:
      "ভুল! User programs-কে প্রথমে একটি system call করতে হয়, যাতে CPU Kernel Mode (mode bit 0)-এ switch করে নিরাপদে কাজটি করতে পারে।",
  },
  {
    id: "ch9-mode-q2",
    chapterId: "chapter-9",
    topicId: "topic-os-kernel-modes",
    type: "match-pairs",
    stars: 4,
    question: "OS hardware protection-এর ধারণাগুলো মেলাও:",
    pairs: [
      { left: "Hardware Interrupt", right: "Devices থেকে আসে" },
      { left: "Software Trap", right: "Errors বা system call request থেকে আসে" },
      { left: "Base & Limit Registers", right: "Process-কে নিজের memory boundary-র ভেতরে রাখে" },
    ],
    explanation:
      "Hardware interrupts devices থেকে, software traps errors/syscalls থেকে আসে, আর Base/Limit registers memory boundary রক্ষা করে।",
  },

  // 2. topic-process-structure-lifecycle
  {
    id: "ch9-proc-q1",
    chapterId: "chapter-9",
    topicId: "topic-process-structure-lifecycle",
    type: "mcq",
    stars: 5,
    question: "Process Lifecycle-এ `Ready` state এবং `Waiting (Blocked)` state-এর পার্থক্য কী?",
    options: [
      "`Ready` process শুধু CPU পাওয়ার অপেক্ষায় থাকে; `Waiting` process কোনো I/O বা event শেষ হওয়ার অপেক্ষায় আটকে থাকে",
      "দুটোই একই state-এর আলাদা নাম",
      "`Waiting` process-এ CPU চলছে; `Ready` process বন্ধ হয়ে গেছে",
      "`Ready` process disk-এ থাকে; `Waiting` process শুধু RAM-এ থাকে",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "Ready আর Waiting ভিন্ন state—একটি CPU-র জন্য, অন্যটি I/O event-এর জন্য অপেক্ষা করে।",
      2: "CPU-তে থাকা অবস্থাকে Running state বলে।",
      3: "মূল পার্থক্য হলো CPU allocation বনাম I/O event-এর অপেক্ষা।",
    },
    explanation:
      "Ready process-এর সব resource আছে শুধু CPU পেলেই চলবে; Waiting process কোনো I/O বা event শেষ না হওয়া পর্যন্ত আটকে থাকে।",
  },
  {
    id: "ch9-proc-q2",
    chapterId: "chapter-9",
    topicId: "topic-process-structure-lifecycle",
    type: "match-pairs",
    stars: 4,
    question: "Process Memory-র ৪টি অংশের সাথে তাদের কাজ মেলাও:",
    pairs: [
      { left: "Text", right: "Compiled program code" },
      { left: "Heap", right: "Dynamically allocated memory" },
      { left: "Stack", right: "Local variables ও function call frames" },
    ],
    explanation:
      "Process-এর memory-তে ৪টি অংশ থাকে: Text, Data, Heap (dynamic) এবং Stack (local)।",
  },

  // 3. topic-threads-concurrency
  {
    id: "ch9-thr-q1",
    chapterId: "chapter-9",
    topicId: "topic-threads-concurrency",
    type: "true-false",
    stars: 5,
    question: "Multithreading সম্পর্কে এই দাবিটি কি সবসময় সত্য?",
    statement: "Multithreading ব্যবহার করলেই CPU-তে সবসময় সত্যিকারের hardware parallel execution ঘটে।",
    isTrue: false,
    explanation:
      "ভুল! Single-core CPU-তে multithreading আসলে concurrent time-slicing করে চলে; সত্যিকারের parallelism-এর জন্য multi-core CPU লাগে।",
  },
  {
    id: "ch9-thr-q2",
    chapterId: "chapter-9",
    topicId: "topic-threads-concurrency",
    type: "mcq",
    stars: 5,
    question: "একই Process-এর একাধিক Thread কোনগুলো share করে এবং কোনগুলো আলাদা রাখে?",
    options: [
      "Heap ও Code share করে; কিন্তু প্রতিটি thread-এর নিজস্ব Stack ও Registers থাকে",
      "Stack share করে কিন্তু Heap আলাদা রাখে",
      "কিছুই share করে না",
      "সবকিছু (এমনকি Registers ও Stack-ও) share করে",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "উল্টোটা—Heap ও Code shared থাকে, আর Stack ও Registers প্রতিটি thread-এর নিজস্ব।",
      2: "একই process-এর threads address space (Code/Data/Heap) share করে।",
      3: "নিজস্ব execution state ধরে রাখতে প্রতিটি thread-এর নিজস্ব Stack ও Registers লাগে।",
    },
    explanation:
      "একই process-এর thread-রা Code ও Heap share করে, আর নিজস্ব Stack ও Registers রাখে—ফলে context switch অনেক দ্রুত হয়।",
  },

  // 4. topic-cpu-scheduling-algorithms
  {
    id: "ch9-sched-q1",
    chapterId: "chapter-9",
    topicId: "topic-cpu-scheduling-algorithms",
    type: "true-false",
    stars: 5,
    question: "Round Robin Scheduling সম্পর্কে এই statement-টি কি সঠিক?",
    statement: "Round Robin-এ time quantum যত বেশি ছোট করা হবে, CPU efficiency ততই বাড়বে।",
    isTrue: false,
    explanation:
      "ভুল! Time quantum খুব ছোট হলে CPU আসল instructions চালানোর চেয়ে context switch করতেই বেশি সময় নষ্ট করে ফেলবে।",
  },
  {
    id: "ch9-sched-q2",
    chapterId: "chapter-9",
    topicId: "topic-cpu-scheduling-algorithms",
    type: "fill-blank",
    stars: 5,
    question: "CPU Scheduling-এর গুরুত্বপূর্ণ ধারণাটি পূরণ করো:",
    promptBefore: "Priority Scheduling-এ কম priority-র process-এর Starvation ঠেকাতে",
    promptAfter: "কৌশল ব্যবহার করা হয়।",
    options: ["Aging", "Thrashing", "Paging", "Swapping"],
    correctIndex: 0,
    wrongReasons: {
      1: "Thrashing হলো RAM কমে গেলে অতিরিক্ত page fault হওয়ার সমস্যা।",
      2: "Paging memory management-এর পদ্ধতি।",
      3: "Swapping process-কে RAM ও disk-এর মধ্যে সরানো।",
    },
    explanation:
      "Aging সময়ের সাথে অপেক্ষমাণ process-এর priority ধীরে ধীরে বাড়ায়, যাতে starvation না ঘটে।",
  },

  // 5. topic-synchronization-mutex-semaphore
  {
    id: "ch9-sync-q1",
    chapterId: "chapter-9",
    topicId: "topic-synchronization-mutex-semaphore",
    type: "true-false",
    stars: 5,
    question: "Mutex lock সম্পর্কে এই দাবিটি কি সত্য?",
    statement: "যেকোনো অন্য thread চাইলে আরেকটি thread-এর acquire করা Mutex lock unlock করে দিতে পারে।",
    isTrue: false,
    explanation:
      "ভুল! Mutex-এর ownership থাকে—যে thread lock acquire করেছে একমাত্র সেই thread-ই unlock করতে পারে। তবে Semaphore অন্য thread থেকেও signal করা যায়।",
  },
  {
    id: "ch9-sync-q2",
    chapterId: "chapter-9",
    topicId: "topic-synchronization-mutex-semaphore",
    type: "mcq",
    stars: 5,
    question: "একাধিক thread বা process একসাথে shared data edit করলে কোন সমস্যা তৈরি হয়?",
    options: [
      "Race Condition (যা ঠেকাতে Mutex বা Semaphore ব্যবহৃত হয়)",
      "Page Fault",
      "Internal Fragmentation",
      "Load Balancing",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "Page Fault virtual memory-তে missing page আনার event।",
      2: "Internal Fragmentation allocated memory page-এর অব্যবহৃত জায়গা।",
      3: "Load Balancing একাধিক server-এ traffic ভাগ করে।",
    },
    explanation:
      "Shared data একসাথে synchronize না করে modify করলে Race Condition হয়; এটি থামাতে Mutex (1 জন) বা Semaphore (N জন) লাগে।",
  },

  // 6. topic-deadlocks-coffman
  {
    id: "ch9-dead-q1",
    chapterId: "chapter-9",
    topicId: "topic-deadlocks-coffman",
    type: "true-false",
    stars: 5,
    question: "Resource Allocation Graph (RAG) ও Deadlock সম্পর্কে এই কথাটি কি সবসময় সত্য?",
    statement: "Resource Allocation Graph-এ cycle থাকলেই যেকোনো system-এ (এমনকি multi-instance resource-এও) ১০০% নিশ্চিত deadlock হয়।",
    isTrue: false,
    explanation:
      "ভুল! Single-instance resource-এ cycle মানেই নিশ্চিত deadlock; কিন্তু multi-instance resource-এ cycle শুধু deadlock-এর সম্ভাবনা নির্দেশ করে।",
  },
  {
    id: "ch9-dead-q2",
    chapterId: "chapter-9",
    topicId: "topic-deadlocks-coffman",
    type: "fill-blank",
    stars: 4,
    question: "Banker's Algorithm-এর সূত্র সম্পূর্ণ করো:",
    isCode: true,
    promptBefore: "Need Matrix = Max Claim - ",
    promptAfter: "",
    options: ["Current Allocation", "Burst Time", "Arrival Time", "Page Size"],
    correctIndex: 0,
    wrongReasons: {
      1: "Burst Time CPU scheduling-এ ব্যবহৃত হয়।",
      2: "Arrival Time scheduling-এ process আসার সময়।",
      3: "Page Size virtual memory paging-এর অংশ।",
    },
    explanation:
      "Banker's Algorithm-এ `Need = Max - Allocation`, আর Coffman-এর ৪টি শর্তের যেকোনো ১টি ভেঙে দিলে Deadlock প্রতিরোধ করা যায়।",
  },

  // 7. topic-memory-paging-virtual
  {
    id: "ch9-mem-q1",
    chapterId: "chapter-9",
    topicId: "topic-memory-paging-virtual",
    type: "true-false",
    stars: 5,
    question: "Page Fault সম্পর্কে এই statement-টি কি সঠিক?",
    statement: "Page Fault হলো একটি মারাত্মক software bug যা সাথে সাথে application crash করিয়ে দেয়।",
    isTrue: false,
    explanation:
      "ভুল! Page Fault হলো OS-এর স্বাভাবিক virtual memory mechanism—প্রয়োজনীয় page RAM-এ না থাকলে OS disk থেকে সেটি RAM-এ নিয়ে আসে।",
  },
  {
    id: "ch9-mem-q2",
    chapterId: "chapter-9",
    topicId: "topic-memory-paging-virtual",
    type: "arrange-steps",
    stars: 4,
    question: "Page Fault ঘটলে OS কীভাবে সেটি handle করে, সঠিক ক্রমে সাজাও:",
    steps: [
      "CPU এমন একটি virtual page access করে যা বর্তমানে RAM-এ নেই",
      "Hardware একটি Page Fault trap জেনারেট করে OS-কে জানায়",
      "OS disk থেকে missing page-টি খুঁজে RAM-এর একটি free frame-এ load করে",
      "Page table update করে instruction-টি আবার চালু করা হয়",
    ],
    explanation:
      "Virtual Memory-তে Page Fault হলে OS disk থেকে missing page RAM-এ load করে page table আপডেট করে। RAM খুব কমে গেলে অতিরিক্ত paging-এ Thrashing হয়।",
  },

  // 8. topic-system-design-scaling
  {
    id: "ch9-sys-q1",
    chapterId: "chapter-9",
    topicId: "topic-system-design-scaling",
    type: "match-pairs",
    stars: 5,
    question: "System Design scaling ধারণাগুলোর সাথে অর্থ মেলাও:",
    pairs: [
      { left: "Scale Up (Vertical)", right: "একটি server-এর CPU/RAM আরও বড় করা" },
      { left: "Scale Out (Horizontal)", right: "অনেকগুলো server যোগ করে traffic ভাগ করা" },
      { left: "SPOF", right: "যে একটি component fail করলে পুরো system বন্ধ হয়ে যায়" },
    ],
    explanation:
      "Scale Up = ১টা server বড় করা, Scale Out = একাধিক server যোগ করা, আর SPOF = Single Point of Failure।",
  },
  {
    id: "ch9-sys-q2",
    chapterId: "chapter-9",
    topicId: "topic-system-design-scaling",
    type: "true-false",
    stars: 4,
    question: "Load Balancer সম্পর্কে এই দাবিটি কি সত্য?",
    statement: "সিস্টেমের সামনে একটি Load Balancer বসালেই সব scalability bottleneck স্বয়ংক্রিয়ভাবে সমাধান হয়ে যায়।",
    isTrue: false,
    explanation:
      "ভুল! Unoptimized database, ধীর disk I/O এবং cache না করা backend bottlenecks তখনো পুরো system-কে slow বা down করে দিতে পারে।",
  },
];
