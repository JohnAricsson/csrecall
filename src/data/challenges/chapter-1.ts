import type { ChallengeQuestion } from "@/lib/challengeTypes";

/**
 * Chapter 1 Pilot Quick Challenges — Programming Concepts ও OOP
 * 100% derived from src/data/chapters/chapter-1.json (zero modified/deleted chapter JSON lines).
 * Covers all 25 learnable topics across all 7 interactive question types.
 */
export const CHAPTER_1_CHALLENGES: ChallengeQuestion[] = [
  // ── topic-1: VARIABLES, REFERENCES ও POINTERS ────────────────────────────
  {
    id: "ch1-t1-q1",
    chapterId: "chapter-1",
    topicId: "topic-1",
    type: "mcq",
    stars: 5,
    question: "Pointer variable মূলত কী store করে?",
    options: [
      "অন্য variable-এর memory address",
      "সবসময় একটি integer value",
      "শুধু string-এর length",
      "CPU register-এর নাম",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "Pointer নিজে value রাখে না; যেকোনো type-এর variable-এর address রাখতে পারে।",
      2: "String length আলাদা property বা function দিয়ে পাওয়া যায়, pointer address রাখে।",
      3: "Pointer RAM-এর memory address ধরে রাখে, register-এর নাম নয়।",
    },
    explanation:
      "Variable data রাখার জন্য নাম দেওয়া একটি memory location, আর Pointer সেই variable-এর value না, তার memory address ধরে রাখে।",
  },
  {
    id: "ch1-t1-q2",
    chapterId: "chapter-1",
    topicId: "topic-1",
    type: "true-false",
    stars: 5,
    question: "এই statement-টি কি সঠিক নাকি Trap?",
    statement:
      "Null বা uninitialized pointer dereference করলে নিরাপদে 0 return করে।",
    isTrue: false,
    explanation:
      "ভুল! Null বা invalid pointer dereference করলে undefined behavior তৈরি হয় এবং program crash করতে পারে। কখনোই nullptr dereference করা উচিত নয়।",
  },

  // ── topic-2: VALUE VS REFERENCE ──────────────────────────────────────────
  {
    id: "ch1-t2-q1",
    chapterId: "chapter-1",
    topicId: "topic-2",
    type: "output",
    stars: 5,
    question: "এই JavaScript কোডের output কী হবে?",
    language: "javascript",
    code: `let a = 10;\nlet b = a;\nb = 20;\nconsole.log(a, b);`,
    options: ["10 20", "20 20", "10 10", "undefined 20"],
    correctIndex: 0,
    wrongReasons: {
      1: "Primitive (number) copy করলে আলাদা value তৈরি হয়; b বদলালে a বদলায় না।",
      2: "b = 20 assign করা হয়েছে, তাই b-এর মান 20 হবে।",
      3: "a আগে থেকেই 10 হিসেবে initialized আছে।",
    },
    explanation:
      "Primitive copy করলে আলাদা value হয়, তাই b = 20 করলে a-এর মান 10-ই থাকে।",
  },
  {
    id: "ch1-t2-q2",
    chapterId: "chapter-1",
    topicId: "topic-2",
    type: "true-false",
    stars: 5,
    question: "এই JavaScript statement-টি কি সত্য?",
    statement:
      "const দিয়ে declare করা object-এর property (`user.name = 'Alice'`) কখনোই change করা যায় না।",
    isTrue: false,
    explanation:
      "ভুল! const শুধু variable-এর reassignment আটকায় (`user = {}` error দেয়), কিন্তু object-কে immutable করে না—`user.name = 'Alice'` বৈধ।",
  },

  // ── topic-18: PASS BY VALUE VS PASS BY REFERENCE ─────────────────────────
  {
    id: "ch1-t18-q1",
    chapterId: "chapter-1",
    topicId: "topic-18",
    type: "output",
    stars: 5,
    question: "এই C++ কোডে `cout << a` কী প্রিন্ট করবে?",
    language: "cpp",
    code: `void change(int x) {\n  x = 20;\n}\nint a = 10;\nchange(a);\ncout << a;`,
    options: ["10", "20", "0", "Compile Error"],
    correctIndex: 0,
    wrongReasons: {
      1: "এখানে `int x` pass by value—তাই x হলো a-এর copy; আসল a পরিবর্তন হয় না।",
      2: "a-কে 10 হিসেবে initialize করা হয়েছে।",
      3: "Syntax সম্পূর্ণ বৈধ; শুধু copy modify হয়েছে।",
    },
    explanation:
      "Pass by value-তে function-এ variable-এর একটি copy যায়। আসল variable modify করতে হলে pass by reference (`int& x`) ব্যবহার করতে হয়।",
  },

  // ── topic-3: DIRECT MEMORY MANAGEMENT ────────────────────────────────────
  {
    id: "ch1-t3-q1",
    chapterId: "chapter-1",
    topicId: "topic-3",
    type: "true-false",
    stars: 4,
    question: "Pointer arithmetic সম্পর্কে এই দাবিটি কি সঠিক?",
    statement:
      "Pointer arithmetic সব জায়গায় নিরাপদ, এমনকি array-এর bounds-এর বাইরে চলে গেলেও।",
    isTrue: false,
    explanation:
      "ভুল! Array-এর element-গুলো sequential memory-তে থাকে, তবে pointer arithmetic অবশ্যই একই array বা valid memory region-এর bounds-এর মধ্যে থাকতে হবে।",
  },

  // ── topic-17: STACK VS HEAP MEMORY ───────────────────────────────────────
  {
    id: "ch1-t17-q1",
    chapterId: "chapter-1",
    topicId: "topic-17",
    type: "match-pairs",
    stars: 5,
    question: "Memory concept-গুলোর সাথে সঠিক কাজের জোড়া মেলাও:",
    pairs: [
      { left: "Stack Memory", right: "Function-call frames ও local data" },
      { left: "Heap Memory", right: "Dynamically allocated data ও objects" },
      {
        left: "Stack Overflow",
        right: "অতিরিক্ত recursion বা গভীর nested call-এ সীমা ছাড়ানো",
      },
    ],
    explanation:
      "Stack মূলত function-call frames ও local data-র জন্য এবং Heap dynamically allocated data-র জন্য ব্যবহৃত হয়। Call stack সীমা ছাড়ালে stack overflow হয়।",
  },

  // ── topic-19: MUTABLE VS IMMUTABLE ───────────────────────────────────────
  {
    id: "ch1-t19-q1",
    chapterId: "chapter-1",
    topicId: "topic-19",
    type: "mcq",
    stars: 4,
    question: "Immutability ব্যবহার করার প্রধান সুবিধা কোনটি?",
    options: [
      "Shared data-তে অপ্রত্যাশিত side effects কমে এবং code বোঝা সহজ হয়",
      "RAM-এ কোনো memory লাগে না",
      "Program সবসময় O(1) সময়ে চলে",
      "সব loop স্বয়ংক্রিয়ভাবে parallel হয়ে যায়",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "Immutable value-র জন্যও memory লাগে, নতুন value তৈরি করতে হয়।",
      2: "Immutability সরাসরি time complexity O(1) করে দেয় না।",
      3: "Parallel execution আলাদা concurrency mechanism-এর ওপর নির্ভর করে।",
    },
    explanation:
      "Mutable data সরাসরি change করা যায়, কিন্তু immutable values বোঝা সহজ হয় এবং data share করা হলে অপ্রত্যাশিত side effects কমাতে সাহায্য করে।",
  },

  // ── topic-20: SHALLOW COPY VS DEEP COPY ──────────────────────────────────
  {
    id: "ch1-t20-q1",
    chapterId: "chapter-1",
    topicId: "topic-20",
    type: "output",
    stars: 5,
    question: "Spread syntax দিয়ে copy করার পর `original.user.name` কী হবে?",
    language: "javascript",
    code: `const original = { user: { name: "Bob" } };\nconst copy = { ...original };\ncopy.user.name = "Alice";\nconsole.log(original.user.name);`,
    options: ['"Alice"', '"Bob"', "undefined", "TypeError"],
    correctIndex: 0,
    wrongReasons: {
      1: "Spread syntax `{ ...original }` shallow copy করে, তাই nested `user` object-এর reference share হয়।",
      2: "`original.user.name` এখনো valid string আছে।",
      3: "const object-এর nested property mutate করা বৈধ, কোনো TypeError হয় না।",
    },
    explanation:
      "Spread syntax shallow copy তৈরি করে, তাই nested object (`user`) একই reference share করে। Deep copy-তে nested data-ও আলাদা copy হয়।",
  },

  // ── topic-9: PRE-INCREMENT VS POST-INCREMENT ─────────────────────────────
  {
    id: "ch1-t9-q1",
    chapterId: "chapter-1",
    topicId: "topic-9",
    type: "output",
    stars: 5,
    question: "এই C++ কোডে `value` এবং `x`-এর মান কী হবে?",
    language: "cpp",
    code: `int x = 2;\nint value = x++;\ncout << value << " " << x;`,
    options: ["2 3", "3 3", "2 2", "3 2"],
    correctIndex: 0,
    wrongReasons: {
      1: "`++x` হলে আগে বেড়ে 3 হতো; কিন্তু `x++` আগে বর্তমান মান (2) ব্যবহার করে।",
      2: "Expression শেষ হওয়ার পর x এক বেড়ে 3 হয়ে যায়।",
      3: "x++ আগে use করে পরে বাড়ায়, উল্টোটা নয়।",
    },
    explanation:
      "Post-increment (`x++`) আগে বর্তমান value (2) use করে, তারপর x-কে 3 করে। Pre-increment (`++x`) আগে বাড়ায়, পরে use করে।",
  },

  // ── topic-21: FUNCTIONS, PARAMETERS ও ARGUMENTS ──────────────────────────
  {
    id: "ch1-t21-q1",
    chapterId: "chapter-1",
    topicId: "topic-21",
    type: "fill-blank",
    stars: 4,
    question: "শূন্যস্থান পূরণ করো:",
    promptBefore: "Function definition-এ যা লেখা হয় তা হলো Parameter, আর function call-এর সময় pass করা আসল value হলো",
    promptAfter: "।",
    options: ["Argument", "Return type", "Pointer", "Namespace"],
    correctIndex: 0,
    wrongReasons: {
      1: "Return type function কী ফেরত দেবে তা নির্দেশ করে।",
      2: "Pointer memory address ধরে রাখে।",
      3: "Namespace identifier-দের name conflict আটকায়।",
    },
    explanation:
      "Parameter function declaration/definition-এ define করা হয়, আর Argument হলো function call-এর সময় দেওয়া actual value।",
  },

  // ── topic-5: CONTROL FLOW ও LOOPS ────────────────────────────────────────
  {
    id: "ch1-t5-q1",
    chapterId: "chapter-1",
    topicId: "topic-5",
    type: "mcq",
    stars: 5,
    question: "কোন loop-টি condition শুরুতেই false হলেও অন্তত একবার execute হওয়ার নিশ্চয়তা দেয়?",
    options: ["do...while loop", "for loop", "while loop", "for...of loop"],
    correctIndex: 0,
    wrongReasons: {
      1: "for loop শুরুতেই condition check করে; false হলে একবারও চলে না।",
      2: "while loop body চালানোর আগেই condition check করে।",
      3: "Empty iterable হলে for...of একবারও চলে না।",
    },
    explanation:
      "`do...while` loop প্রথমে body একবার execute করে এবং পরে condition check করে, তাই condition false হলেও অন্তত একবার চলে।",
  },

  // ── topic-4: সাধারণ STRING ও ARRAY OPERATIONS ────────────────────────────
  {
    id: "ch1-t4-q1",
    chapterId: "chapter-1",
    topicId: "topic-4",
    type: "true-false",
    stars: 4,
    question: "Built-in string/array method সম্পর্কে এই কথাটি কি সঠিক?",
    statement:
      "সব built-in string এবং array operation (যেমন searching, copying, substring) সবসময় O(1) সময়ে শেষ হয়।",
    isTrue: false,
    explanation:
      "ভুল! Searching, copying, replacing, sorting এবং substring তৈরি করতে সাধারণত O(n) বা তার বেশি operation লাগতে পারে।",
  },

  // ── topic-12: সাধারণ COLLECTION DATA STRUCTURES ──────────────────────────
  {
    id: "ch1-t12-q1",
    chapterId: "chapter-1",
    topicId: "topic-12",
    type: "match-pairs",
    stars: 4,
    question: "Collection type-গুলোর বৈশিষ্ট্য মেলাও:",
    pairs: [
      { left: "List", right: "Ordered ও mutable collection" },
      { left: "Set", right: "Unique elements ও দ্রুত average-case lookup" },
      { left: "Tuple", right: "Ordered ও সাধারণত immutable collection" },
    ],
    explanation:
      "List ordered ও mutable, Set unique elements রাখে ও duplicate খোঁজায় দ্রুত, আর Tuple ordered ও সাধারণত immutable হিসেবে ব্যবহৃত হয়।",
  },

  // ── topic-6: CALLBACK FUNCTIONS ও forEach() ──────────────────────────────
  {
    id: "ch1-t6-q1",
    chapterId: "chapter-1",
    topicId: "topic-6",
    type: "spot-bug",
    stars: 5,
    question: "নিচের JavaScript কোডের কোন লাইনে bug আছে? সেই লাইনে tap করো:",
    language: "javascript",
    codeLines: [
      "const nums = [10, 20, 30];",
      "nums.forEach((n) => {",
      "  if (n === 20) break;",
      "  console.log(n);",
      "});",
    ],
    bugLineIndex: 2,
    explanation:
      "সাধারণ `forEach()` callback-এর ভেতরে `break` বা `continue` ব্যবহার করা যায় না (SyntaxError দেয়)। মাঝপথে থামাতে হলে `for`, `for...of`, `.some()` বা `.find()` ব্যবহার করতে হয়।",
  },

  // ── topic-22: HIGHER-ORDER FUNCTIONS ও ARRAY METHODS ─────────────────────
  {
    id: "ch1-t22-q1",
    chapterId: "chapter-1",
    topicId: "topic-22",
    type: "mcq",
    stars: 5,
    question: "`find()` এবং `filter()` এর মধ্যে মূল পার্থক্য কী?",
    options: [
      "find() প্রথম যে element মেলে শুধু সেটি return করে; filter() শর্ত মেলে এমন সব element-এর নতুন array return করে",
      "find() সবসময় array return করে; filter() একটি boolean return করে",
      "find() original array modify করে; filter() করে না",
      "দুটোই হুবহু একই কাজ করে",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "find() প্রথম matching element (বা undefined) দেয়, আর filter() নতুন array দেয়।",
      2: "কোনোটিই original array-কে mutate করে না।",
      3: "Return value ভিন্ন—একটি single element, অন্যটি array।",
    },
    explanation:
      "`find()` প্রথম matching element-টি return করে, আর `filter()` শর্ত মেলে এমন সব element নিয়ে নতুন array return করে।",
  },
  {
    id: "ch1-t22-q2",
    chapterId: "chapter-1",
    topicId: "topic-22",
    type: "fill-blank",
    stars: 5,
    question: "সঠিক array method বেছে নাও:",
    isCode: true,
    promptBefore: "const doubled = [1, 2, 3].",
    promptAfter: "((x) => x * 2); // [2, 4, 6]",
    options: ["map", "forEach", "filter", "find"],
    correctIndex: 0,
    wrongReasons: {
      1: "`forEach()` side effects-এর জন্য; এটি নতুন array return করে না (`undefined` দেয়)।",
      2: "`filter()` condition অনুযায়ী element বাছাই করে, transform করে না।",
      3: "`find()` শুধু প্রথম matching element ফেরত দেয়।",
    },
    explanation:
      "`map()` প্রতিটি element-এর ওপর operation চালিয়ে নতুন array return করে।",
  },

  // ── topic-13: RECURSION ──────────────────────────────────────────────────
  {
    id: "ch1-t13-q1",
    chapterId: "chapter-1",
    topicId: "topic-13",
    type: "arrange-steps",
    stars: 5,
    question: "`factorial(3)` execute হওয়ার সঠিক ধাপগুলো সাজাও:",
    steps: [
      "factorial(3) কল হয়ে 3 * factorial(2) এর জন্য অপেক্ষা করে",
      "factorial(2) কল হয়ে 2 * factorial(1) এর জন্য অপেক্ষা করে",
      "factorial(0) Base Case-এ পৌঁছে 1 return করে",
      "কলগুলো উল্টো পথে ফিরে এসে 3 * 2 * 1 = 6 return করে",
    ],
    explanation:
      "Recursion-এ function ছোট problem নিয়ে নিজেকে call করে, Base Case (`n == 0`) এ গিয়ে থামে, এবং তারপর call stack unwind হয়ে ফলাফল দেয়।",
  },
  {
    id: "ch1-t13-q2",
    chapterId: "chapter-1",
    topicId: "topic-13",
    type: "spot-bug",
    stars: 5,
    question: "নিচের Python recursion function-এ কোন লাইনের ঘাটতির কারণে crash হবে? সেই buggy লাইনটি tap করো:",
    language: "python",
    codeLines: [
      "def factorial(n):",
      "    # Base case missing here!",
      "    return n * factorial(n - 1)",
    ],
    bugLineIndex: 1,
    explanation:
      "Recursion-এ Base Case (`if n == 0: return 1`) না থাকলে function নিজেকে অসীমভাবে call করতে থাকে, ফলে stack overflow / RecursionError ঘটে।",
  },

  // ── topic-7: TIME COMPLEXITY ─────────────────────────────────────────────
  {
    id: "ch1-t7-q1",
    chapterId: "chapter-1",
    topicId: "topic-7",
    type: "true-false",
    stars: 5,
    question: "Time Complexity নিয়ে এই statement-টি কি সঠিক?",
    statement:
      "একটি function-এ পরপর (consecutive) দুটি `for (i = 0; i < n; i++)` loop থাকলে Time Complexity O(n²) হয়।",
    isTrue: false,
    explanation:
      "ভুল! পরপর দুটি loop থাকলে O(n) + O(n) = O(2n) = O(n) হয়। একটির ভেতরে আরেকটি (nested loop) থাকলে O(n²) হতে পারে।",
  },

  // ── topic-8: SPACE COMPLEXITY ────────────────────────────────────────────
  {
    id: "ch1-t8-q1",
    chapterId: "chapter-1",
    topicId: "topic-8",
    type: "mcq",
    stars: 4,
    question: "শুধু `int sum = 0;` দিয়ে একটি n-size loop-এ যোগফল বের করলে Auxiliary (extra) Space Complexity কত?",
    options: ["O(1)", "O(n)", "O(log n)", "O(n²)"],
    correctIndex: 0,
    wrongReasons: {
      1: "এখানে n-এর সাথে বাড়ে এমন কোনো নতুন array বা recursion stack তৈরি করা হয়নি।",
      2: "কোনো divide-and-conquer stack নেই; শুধু fixed সংখ্যক variable আছে।",
      3: "কোনো 2D matrix বা nested allocation নেই।",
    },
    explanation:
      "Input ছাড়া algorithm-টি শুধু fixed সংখ্যক variable (`sum`, `i`) ব্যবহার করছে, তাই auxiliary space হলো O(1)।",
  },

  // ── topic-10: OBJECT-ORIENTED PROGRAMMING CONCEPTS ───────────────────────
  {
    id: "ch1-t10-q1",
    chapterId: "chapter-1",
    topicId: "topic-10",
    type: "mcq",
    stars: 5,
    question: "Encapsulation-এর মূল লক্ষ্য কী?",
    options: [
      "Access নিয়ন্ত্রণ করা এবং object-এর valid state রক্ষা করা",
      "শুধু সব variable-কে global করে দেওয়া",
      "Class ছাড়া শুধু function লেখা",
      "Multiple inheritance বাধ্যতামূলক করা",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "Global variable access control নষ্ট করে, encapsulation-এর বিপরীত।",
      2: "এটি procedural programming, OOP encapsulation নয়।",
      3: "Multiple inheritance বরং Diamond Problem-এর মতো ambiguity তৈরি করতে পারে।",
    },
    explanation:
      "Encapsulation মানে শুধু সব variable private করা নয়—এর মূল লক্ষ্য access নিয়ন্ত্রণ করা এবং getters/setters দিয়ে object-এর valid state রক্ষা করা।",
  },

  // ── topic-23: CONSTRUCTOR ও DESTRUCTOR ───────────────────────────────────
  {
    id: "ch1-t23-q1",
    chapterId: "chapter-1",
    topicId: "topic-23",
    type: "true-false",
    stars: 5,
    question: "Constructor ও Destructor সম্পর্কে এই statement-টি কি সঠিক?",
    statement:
      "C++-এ Constructor-এর return type হিসেবে `void` লেখা যায় এবং একটি class-এ একাধিক Destructor overload করা যায়।",
    isTrue: false,
    explanation:
      "ভুল! Constructor-এর কোনো return type থাকে না—এমনকি `void`-ও না। আর একটি class-এ মাত্র একটিই Destructor থাকতে পারে; এটি overload করা যায় না।",
  },

  // ── topic-24: ACCESS MODIFIERS ───────────────────────────────────────────
  {
    id: "ch1-t24-q1",
    chapterId: "chapter-1",
    topicId: "topic-24",
    type: "match-pairs",
    stars: 5,
    question: "Access Modifier-গুলোর সাথে সঠিক scope মেলাও:",
    pairs: [
      { left: "public", right: "যেকোনো জায়গা থেকে accessible" },
      { left: "private", right: "শুধু নিজের class-এর ভেতরে controlled access" },
      { left: "protected", right: "নিজের class এবং derived (child) class-এ accessible" },
    ],
    explanation:
      "Access modifiers class member-গুলোর access নিয়ন্ত্রণ করে encapsulation নিশ্চিত করতে সাহায্য করে।",
  },

  // ── topic-25: VIRTUAL FUNCTIONS ও DYNAMIC BINDING ────────────────────────
  {
    id: "ch1-t25-q1",
    chapterId: "chapter-1",
    topicId: "topic-25",
    type: "output",
    stars: 5,
    question: "এই C++ polymorphism কোড কী প্রিন্ট করবে?",
    language: "cpp",
    code: `class Animal {\npublic:\n  virtual void sound() { cout << "Animal"; }\n};\nclass Dog : public Animal {\npublic:\n  void sound() override { cout << "Dog"; }\n};\nAnimal* a = new Dog();\na->sound();`,
    options: ["Dog", "Animal", "AnimalDog", "Compile Error"],
    correctIndex: 0,
    wrongReasons: {
      1: "`virtual` keyword থাকার কারণে runtime-এ আসল object (`Dog`)-এর method কল হয়।",
      2: "শুধু overridden `Dog::sound()` কল হয়, base-টা নিজে থেকে কল হয় না।",
      3: "Base pointer দিয়ে derived object hold করা বৈধ polymorphism।",
    },
    explanation:
      "`virtual` keyword dynamic binding চালু করে, যাতে base-class pointer-এর মাধ্যমে runtime-এ আসল derived object (`Dog`)-এর overridden method execute হয়।",
  },

  // ── topic-26: ABSTRACT CLASS VS INTERFACE ────────────────────────────────
  {
    id: "ch1-t26-q1",
    chapterId: "chapter-1",
    topicId: "topic-26",
    type: "fill-blank",
    stars: 5,
    question: "সঠিক OOP concept-টি বসাও:",
    promptBefore: "Shared implementation রাখতে পারে Abstract class, আর মূলত behavior-এর contract define করে",
    promptAfter: "।",
    options: ["Interface", "Destructor", "Pointer", "Loop"],
    correctIndex: 0,
    wrongReasons: {
      1: "Destructor object destroy হওয়ার সময় cleanup করে।",
      2: "Pointer memory address রাখে।",
      3: "Loop repetition control করে।",
    },
    explanation:
      "Abstract class shared implementation রাখতে পারে এবং সরাসরি instantiate করা যায় না; Interface মূলত behavior-এর contract define করে।",
  },

  // ── topic-27: ERROR ও EXCEPTION HANDLING ─────────────────────────────────
  {
    id: "ch1-t27-q1",
    chapterId: "chapter-1",
    topicId: "topic-27",
    type: "arrange-steps",
    stars: 4,
    question: "`try-catch` Exception Handling কাজ করার সঠিক ধাপগুলো সাজাও:",
    steps: [
      "try ব্লকের ভেতরে সম্ভাব্য error-প্রবণ code execute হয়",
      "Unexpected runtime situation তৈরি হলে একটি exception throw হয়",
      "স্বাভাবিক flow থেমে control সরাসরি matching catch ব্লকে যায়",
      "catch ব্লক safely error handle করে program-কে crash থেকে বাঁচায়",
    ],
    explanation:
      "Exception handling error-handling logic-কে স্বাভাবিক program flow থেকে আলাদা রাখে এবং unexpected runtime situation safely handle করে।",
  },

  // ── topic-11: LIBRARY VS NAMESPACE ───────────────────────────────────────
  {
    id: "ch1-t11-q1",
    chapterId: "chapter-1",
    topicId: "topic-11",
    type: "mcq",
    stars: 3,
    question: "Library এবং Namespace-এর মূল পার্থক্য কী?",
    options: [
      "Library reusable feature/functionality দেয়, আর Namespace identifier organize করে name conflict আটকায়",
      "Namespace feature দেয়, আর Library শুধু comment রাখে",
      "দুটোই শুধু C++-এ আছে এবং একই কাজ করে",
      "Namespace ছাড়া কোনো program compile হয় না",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "উল্টোটা—Library functionality দেয়, Namespace শুধু naming organize করে।",
      2: "এগুলোর কাজ সম্পূর্ণ আলাদা এবং অনেক language-এই রয়েছে।",
      3: "ছোট program namespace ছাড়াও compile হতে পারে।",
    },
    explanation:
      "Library feature দেয়, আর Namespace নিজে functionality দেয় না—এটি identifiers organize করে name conflict আটকায়।",
  },

  // ── topic-28: সাধারণ PROGRAMMING PITFALLS ────────────────────────────────
  {
    id: "ch1-t28-q1",
    chapterId: "chapter-1",
    topicId: "topic-28",
    type: "spot-bug",
    stars: 5,
    question: "এই array traversal কোডে off-by-one bug কোন লাইনে আছে? সেই লাইনে tap করো:",
    language: "javascript",
    codeLines: [
      "const arr = [10, 20, 30];",
      "for (let i = 0; i <= arr.length; i++) {",
      "  console.log(arr[i]);",
      "}",
    ],
    bugLineIndex: 1,
    explanation:
      "`i <= arr.length` ব্যবহার করায় শেষ iteration-এ `arr[3]` (`undefined`) অ্যাক্সেস হচ্ছে—এটাই off-by-one error। সঠিক শর্ত হলো `i < arr.length`।",
  },
];
