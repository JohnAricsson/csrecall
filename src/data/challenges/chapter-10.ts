import type { ChallengeQuestion } from "@/lib/challengeTypes";

/**
 * Chapter 10 Quick Challenges — বেসিক Software Security (`chapter-10`)
 * 100% derived from src/data/chapters/chapter-10.json. Covers all 8 learnable topics (16 questions >= 15).
 */
export const CHAPTER_10_CHALLENGES: ChallengeQuestion[] = [
  // 1. topic-1: CIA Triad
  {
    id: "ch10-cia-q1",
    chapterId: "chapter-10",
    topicId: "topic-1",
    type: "match-pairs",
    stars: 5,
    question: "CIA Triad-এর ৩টি স্তম্ভের সাথে তাদের অর্থ মেলাও:",
    pairs: [
      { left: "Confidentiality", right: "শুধু authorized ব্যক্তিই data দেখতে পারবে" },
      { left: "Integrity", right: "Unauthorized পরিবর্তন ছাড়া data সঠিক থাকবে" },
      { left: "Availability", right: "প্রয়োজনের সময় system চালু ও accessible থাকবে" },
    ],
    explanation:
      "CIA Triad = Confidentiality (গোপনীয়তা), Integrity (নির্ভুলতা) এবং Availability (সচলতা)।",
  },
  {
    id: "ch10-cia-q2",
    chapterId: "chapter-10",
    topicId: "topic-1",
    type: "true-false",
    stars: 5,
    question: "Encryption ও Integrity সম্পর্কে এই statement-টি কি সঠিক?",
    statement: "Data encrypt করলেই স্বয়ংক্রিয়ভাবে তার integrity এবং authenticity নিশ্চিত হয়ে যায়।",
    isTrue: false,
    explanation:
      "ভুল! Encryption মূলত data গোপন রাখে (Confidentiality)। Data বদলানো হয়নি তা যাচাই করতে hashing বা digital signatures লাগে।",
  },

  // 2. topic-2: Web Vulnerabilities
  {
    id: "ch10-vuln-q1",
    chapterId: "chapter-10",
    topicId: "topic-2",
    type: "match-pairs",
    stars: 4,
    question: "Web vulnerability-গুলোর কাজের ধরন মেলাও:",
    pairs: [
      { left: "SQL Injection (SQLi)", right: "ক্ষতিকর database queries চালানো" },
      { left: "Cross-Site Scripting (XSS)", right: "অন্য user-দের browser-এ ক্ষতিকর script inject করা" },
    ],
    explanation:
      "SQLi database-কে টার্গেট করে, আর XSS victim user-এর browser-এ malicious script চালায়।",
  },
  {
    id: "ch10-vuln-q2",
    chapterId: "chapter-10",
    topicId: "topic-2",
    type: "mcq",
    stars: 4,
    question: "Software Security-তে Vulnerability বলতে কী বোঝায়?",
    options: [
      "কোড বা সিস্টেমের দুর্বলতা/ভুল যা কাজে লাগিয়ে attacker ক্ষতি করতে পারে",
      "একটি দ্রুত caching algorithm",
      "শুধুমাত্র network-এর speed কমে যাওয়া",
      "এক ধরনের database index",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "Caching performance বাড়ায়, vulnerability নয়।",
      2: "Network slow হওয়া security flaw নয়।",
      3: "Database index query দ্রুত করে।",
    },
    explanation:
      "Vulnerability হলো কোড বা ডিজাইনের সেই দুর্বলতা যা exploit করে হ্যাকাররা unauthorized access বা ক্ষতি করতে পারে।",
  },

  // 3. topic-3: SQL Injection & Parameterized Queries
  {
    id: "ch10-sqli-q1",
    chapterId: "chapter-10",
    topicId: "topic-3",
    type: "spot-bug",
    stars: 5,
    question: "নিচের backend কোডের কোন লাইনে SQL Injection vulnerability আছে? সেই লাইন tap করো:",
    language: "javascript",
    codeLines: [
      "function findUser(db, userInput) {",
      '  const query = "SELECT * FROM users WHERE email = \'" + userInput + "\'";',
      "  return db.execute(query);",
      "}",
    ],
    bugLineIndex: 1,
    explanation:
      "User input সরাসরি SQL string-এর সাথে concatenate করা মারাত্মক SQLi ঝুঁকি। Parameterized query ব্যবহার করতে হবে যাতে input শুধু data হিসেবে বিবেচিত হয়।",
  },
  {
    id: "ch10-sqli-q2",
    chapterId: "chapter-10",
    topicId: "topic-3",
    type: "true-false",
    stars: 5,
    question: "SQL Injection প্রতিরোধ সম্পর্কে এই দাবিটি কি সত্য?",
    statement: "SQL Injection পুরোপুরি আটকাতে শুধু frontend/backend input validation-ই যথেষ্ট; parameterized query লাগবে না।",
    isTrue: false,
    explanation:
      "ভুল! Parameterized queries হলো SQLi-এর মূল প্রতিরক্ষা; input validation শুধুমাত্র দ্বিতীয় স্তরের (secondary) প্রতিরক্ষা।",
  },

  // 4. topic-4: XSS
  {
    id: "ch10-xss-q1",
    chapterId: "chapter-10",
    topicId: "topic-4",
    type: "true-false",
    stars: 5,
    question: "XSS ও HttpOnly cookie সম্পর্কে এই statement-টি কি সঠিক?",
    statement: "Cookie-তে `HttpOnly` flag চালু করলেই ওয়েবসাইটে XSS attack পুরোপুরি অসম্ভব হয়ে যায়।",
    isTrue: false,
    explanation:
      "ভুল! `HttpOnly` শুধু JavaScript-কে cookie পড়তে বাধা দেয়। Attacker XSS দিয়ে এখনো DOM manipulate করতে বা user-এর হয়ে request পাঠাতে পারে; তাই output encoding অপরিহার্য।",
  },
  {
    id: "ch10-xss-q2",
    chapterId: "chapter-10",
    topicId: "topic-4",
    type: "match-pairs",
    stars: 4,
    question: "XSS-এর ধরনগুলো মেলাও:",
    pairs: [
      { left: "Stored XSS", right: "Malicious script database-এ save হয়ে থাকে" },
      { left: "Reflected XSS", right: "সরাসরি request parameter/URL থেকে ফিরে আসে" },
    ],
    explanation:
      "Stored XSS DB-তে সংরক্ষিত থাকে, আর Reflected XSS request parameter দিয়ে আসে। উভয় ক্ষেত্রেই output escape/encode করতে হয়।",
  },

  // 5. topic-5: CSRF
  {
    id: "ch10-csrf-q1",
    chapterId: "chapter-10",
    topicId: "topic-5",
    type: "true-false",
    stars: 5,
    question: "CSRF সম্পর্কে এই কথাটি কি সঠিক?",
    statement: "`Authorization: Bearer <token>` header-ও browser cookie-র মতোই স্বয়ংক্রিয়ভাবে cross-site request-এ যুক্ত হয়ে CSRF-এর ঝুঁকি তৈরি করে।",
    isTrue: false,
    explanation:
      "ভুল! Browser স্বয়ংক্রিয়ভাবে cookies পাঠায়, কিন্তু cross-site request-এ custom `Authorization` header নিজে থেকে যুক্ত করে না।",
  },
  {
    id: "ch10-csrf-q2",
    chapterId: "chapter-10",
    topicId: "topic-5",
    type: "mcq",
    stars: 5,
    question: "CSRF (Cross-Site Request Forgery) attack মূলত browser-এর কোন আচরণের অপব্যবহার করে?",
    options: [
      "অন্য site থেকে request গেলেও browser স্বয়ংক্রিয়ভাবে target domain-এর cookies পাঠিয়ে দেয়",
      "Browser সব password plain text-এ দেখায়",
      "Browser নিজে থেকেই SQL query চালায়",
      "Browser HTTPS বন্ধ করে দেয়",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "CSRF cookie auto-submission-এর অপব্যবহার করে, password display নয়।",
      2: "Browser SQL query চালায় না।",
      3: "CSRF HTTPS থাকলেও কাজ করতে পারে।",
    },
    explanation:
      "CSRF logged-in user-এর browser থেকে unwanted request পাঠায়; CSRF tokens ও `SameSite` cookies দিয়ে এটি আটকানো হয়।",
  },

  // 6. topic-6: Authentication vs Authorization & Least Privilege
  {
    id: "ch10-authz-q1",
    chapterId: "chapter-10",
    topicId: "topic-6",
    type: "true-false",
    stars: 5,
    question: "Authorization সম্পর্কে এই দাবিটি কি সত্য?",
    statement: "Admin বা Delete বাটন frontend UI-তে লুকিয়ে রাখলেই backend-এ আলাদা করে permission check করার দরকার নেই।",
    isTrue: false,
    explanation:
      "ভুল! Attacker Postman বা cURL দিয়ে সরাসরি API call করতে পারে। Frontend check শুধু UX-এর জন্য; authorization সবসময় backend-এ enforce করতে হবে।",
  },
  {
    id: "ch10-authz-q2",
    chapterId: "chapter-10",
    topicId: "topic-6",
    type: "match-pairs",
    stars: 5,
    question: "Access control-এর ৩টি মূল ধারণা মেলাও:",
    pairs: [
      { left: "Authentication", right: "তুমি কে? (পরিচয় যাচাই — আগে হয়)" },
      { left: "Authorization", right: "তুমি কী করতে পারবে? (permission যাচাই)" },
      { left: "Least Privilege", right: "যতটুকু permission দরকার, শুধু ততটুকুই দেওয়া" },
    ],
    explanation:
      "আগে Authentication (পরিচয়), তারপর Authorization (অনুমতি), এবং সর্বদা Principle of Least Privilege মানা উচিত।",
  },

  // 7. topic-7: Password Hashing, Salts & Hashing vs Encryption
  {
    id: "ch10-hash-q1",
    chapterId: "chapter-10",
    topicId: "topic-7",
    type: "mcq",
    stars: 5,
    question: "Database-এ user password সংরক্ষণ করার সবচেয়ে নিরাপদ পদ্ধতি কোনটি?",
    options: [
      "Unique random salt সহ `bcrypt` বা `Argon2`-এর মতো slow adaptive one-way hashing",
      "Admin-রা যেন recover করতে পারে তাই reversible encryption",
      "দ্রুত করার জন্য `MD5` বা `SHA-1`",
      "Plain text হিসেবে রাখা",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "Password কখনোই reversible encrypt করা উচিত নয়; ভুলে গেলে password reset flow দিতে হয়।",
      2: "MD5/SHA-1 খুব দ্রুত হওয়ায় brute-force করা সহজ।",
      3: "Plain text মারাত্মক নিরাপত্তা ঝুঁকি।",
    },
    explanation:
      "Password সবসময় salt + slow adaptive one-way hashing (`bcrypt`/`Argon2`) দিয়ে রাখতে হয়; Salt DB-তে hash-এর পাশেই থাকে (গোপন key নয়)।",
  },
  {
    id: "ch10-hash-q2",
    chapterId: "chapter-10",
    topicId: "topic-7",
    type: "true-false",
    stars: 4,
    question: "Password Salt সম্পর্কে এই statement-টি কি সঠিক?",
    statement: "Password Salt-কে private encryption key-র মতো database-এর বাইরে সম্পূর্ণ গোপন রাখতে হয়।",
    isTrue: false,
    explanation:
      "ভুল! Salt database-এ hash-এর পাশেই store থাকে। এর কাজ হলো একই password-এর জন্য আলাদা hash তৈরি করে rainbow table attack আটকানো।",
  },

  // 8. topic-8: Cookies, Rate Limiting & Input Validation
  {
    id: "ch10-rate-q1",
    chapterId: "chapter-10",
    topicId: "topic-8",
    type: "fill-blank",
    stars: 5,
    question: "Rate Limiting-এর HTTP status code পূরণ করো:",
    promptBefore: "খুব বেশি login বা API request পাঠিয়ে brute-force abuse আটকাতে Rate Limiting সাধারণত HTTP",
    promptAfter: "status code return করে।",
    options: ["429", "200", "301", "201"],
    correctIndex: 0,
    wrongReasons: {
      1: "200 মানে OK (Success)।",
      2: "301 মানে Permanent Redirect।",
      3: "201 মানে Created।",
    },
    explanation:
      "Rate limiting brute-force আটকাতে `HTTP 429 (Too Many Requests)` return করে।",
  },
  {
    id: "ch10-rate-q2",
    chapterId: "chapter-10",
    topicId: "topic-8",
    type: "true-false",
    stars: 5,
    question: "HTTPS ও Data at Rest সম্পর্কে এই দাবিটি কি সত্য?",
    statement: "HTTPS চালু থাকলেই server-এর database disk-এ সংরক্ষিত data (data at rest) স্বয়ংক্রিয়ভাবে encrypted হয়ে যায়।",
    isTrue: false,
    explanation:
      "ভুল! HTTPS শুধু network দিয়ে যাওয়ার সময় data (data in transit) রক্ষা করে; disk-এ সংরক্ষিত data-র জন্য আলাদা encryption-at-rest লাগে।",
  },
];
