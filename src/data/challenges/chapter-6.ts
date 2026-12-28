import type { ChallengeQuestion } from "@/lib/challengeTypes";

/**
 * Chapter 6 Quick Challenges — MERN, React, Node.js এবং Next.js (`ch-6`)
 * 100% derived from src/data/chapters/chapter-6.json. Covers all 12 learnable topics (16 questions >= 15).
 */
export const CHAPTER_6_CHALLENGES: ChallengeQuestion[] = [
  {
    id: "ch6-spa-q1",
    chapterId: "ch-6",
    topicId: "top-react-intro-spa",
    type: "true-false",
    stars: 5,
    question: "React সম্পর্কে এই দাবিটি কি সত্য?",
    statement: "React হলো একটি full-stack framework এবং এটি ব্যবহার করলেই যেকোনো app স্বয়ংক্রিয়ভাবে SPA হয়ে যায়।",
    isTrue: false,
    explanation:
      "ভুল! React মূলত UI তৈরির একটি JavaScript library। SPA ও routing নির্ভর করে app structure এবং React Router বা Next.js-এর মতো tool-এর ওপর।",
  },
  {
    id: "ch6-pillars-q1",
    chapterId: "ch-6",
    topicId: "top-react-architectural-pillars",
    type: "fill-blank",
    stars: 4,
    question: "JSX syntax সম্পূর্ণ করো:",
    isCode: true,
    promptBefore: "return <h1>Welcome,",
    promptAfter: "!</h1>;",
    options: ["{name}", "{{name}}", "${name}", "[name]"],
    correctIndex: 0,
    wrongReasons: {
      1: "Double braces `{{}}` JSX-এ object literal pass করতে ব্যবহৃত হয় (যেমন inline style)।",
      2: "`${name}` template literal-এর ভেতরে কাজ করে, সরাসরি JSX-এ নয়।",
      3: "Square brackets JSX expression evaluate করে না।",
    },
    explanation:
      "JSX-এর ভেতর single curly braces `{}` দিয়ে যেকোনো JavaScript expression লেখা যায়।",
  },
  {
    id: "ch6-state-q1",
    chapterId: "ch-6",
    topicId: "top-state-vs-props",
    type: "spot-bug",
    stars: 5,
    question: "React-এ state update করার ভুল লাইনটি tap করো:",
    language: "jsx",
    codeLines: [
      "function Counter() {",
      "  let [count, setCount] = useState(0);",
      "  function inc() {",
      "    count = count + 1; // Direct mutation!",
      "  }",
      "  return <button onClick={inc}>{count}</button>;",
      "}",
    ],
    bugLineIndex: 3,
    explanation:
      "সরাসরি `count = count + 1` assign করলে React state পরিবর্তনের খবর পায় না। Setter function (`setCount`) ব্যবহার করতে হয়।",
  },
  {
    id: "ch6-state-q2",
    chapterId: "ch-6",
    topicId: "top-state-vs-props",
    type: "match-pairs",
    stars: 5,
    question: "React-এ State এবং Props-এর পার্থক্য মেলাও:",
    pairs: [
      { left: "State", right: "নিজের component-এর পরিবর্তনশীল data" },
      { left: "Props", right: "Parent থেকে child-এ পাঠানো read-only data" },
    ],
    explanation:
      "State component-এর অভ্যন্তরীণ data, আর Props parent থেকে child-এ যাওয়া read-only data।",
  },
  {
    id: "ch6-hooks-q1",
    chapterId: "ch-6",
    topicId: "top-react-hooks",
    type: "mcq",
    stars: 5,
    question: "Dependency array ছাড়াই `useEffect`-এর ভেতর data fetch করে state update করলে কী ঘটে?",
    options: [
      "প্রতিটি render-এর পর effect আবার চলে ও state update করে, ফলে infinite render loop তৈরি হতে পারে",
      "Effect শুধু একবারই চলে",
      "API call কখনোই হয় না",
      "React স্বয়ংক্রিয়ভাবে একটি empty dependency array বসিয়ে নেয়",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "শুধু একবার চালাতে হলে empty dependency array `[]` দিতে হয়।",
      2: "Effect প্রথম render-এর পরেই চলে এবং বারবার চলতে থাকে।",
      3: "React নিজে থেকে dependency array যোগ করে না।",
    },
    explanation:
      "Dependency array না থাকলে প্রতি render-এর পর `useEffect` চলে—state update হলে আবার render হয়, ফলে infinite loop তৈরি হয়।",
  },
  {
    id: "ch6-hooks-q2",
    chapterId: "ch-6",
    topicId: "top-react-hooks",
    type: "true-false",
    stars: 5,
    question: "React list keys সম্পর্কে এই statement-টি কি সঠিক?",
    statement: "Item reorder, insert বা delete হয় এমন dynamic list-এ array index-কে `key` হিসেবে ব্যবহার করা সবসময় নিরাপদ।",
    isTrue: false,
    explanation:
      "ভুল! Dynamic list-এ item বদলালে index বদলে যায়, ফলে React ভুল item-এর সাথে state যুক্ত করে ফেলতে পারে। Stable unique ID ব্যবহার করা উচিত।",
  },
  {
    id: "ch6-node-q1",
    chapterId: "ch-6",
    topicId: "top-nodejs-fundamentals",
    type: "true-false",
    stars: 5,
    question: "Node.js সম্পর্কে এই দাবিটি কি সঠিক?",
    statement: "CPU-intensive ভারী synchronous calculation-এর জন্য Node.js-এর main thread সবচেয়ে ভালো পছন্দ।",
    isTrue: false,
    explanation:
      "ভুল! CPU-heavy synchronous কাজ Node.js-এর single main thread block করে দেয়। এর জন্য worker threads বা আলাদা service উপযুক্ত।",
  },
  {
    id: "ch6-exp-q1",
    chapterId: "ch-6",
    topicId: "top-express-routing-middleware",
    type: "mcq",
    stars: 5,
    question: "Express middleware যদি `next()` কল না করে এবং কোনো response-ও (`res.send`/`res.json`) না পাঠায়, তবে কী হয়?",
    options: [
      "Request-টি অনির্দিষ্টকালের জন্য ঝুলে (hang/unresolved) থাকে",
      "Express নিজে থেকেই পরবর্তী route handler-এ চলে যায়",
      "স্বয়ংক্রিয়ভাবে HTTP 200 OK পাঠিয়ে দেয়",
      "Server সাথে সাথে restart হয়ে যায়",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "`next()` কল না করলে execution পরের middleware-এ যায় না।",
      2: "Explicitly response না পাঠালে 200 OK যায় না।",
      3: "Server crash না করে request-টি hang করে রাখে।",
    },
    explanation:
      "Middleware-এ হয় `next()` কল করে পরের ধাপে যেতে হয়, নাহয় client-কে response পাঠাতে হয়।",
  },
  {
    id: "ch6-exp-q2",
    chapterId: "ch-6",
    topicId: "top-express-routing-middleware",
    type: "arrange-steps",
    stars: 4,
    question: "Express-এ একটি HTTP request প্রক্রিয়া হওয়ার সঠিক ক্রম সাজাও:",
    steps: [
      "Client থেকে HTTP request Express server-এ আসে",
      "Middleware (যেমন logger বা auth check) request inspect করে এবং next() কল করে",
      "Matching route handler (যেমন app.get('/users')) execute হয়",
      "Handler res.json() দিয়ে client-কে response পাঠায়",
    ],
    explanation:
      "Middleware request ও route handler-এর মাঝখানে processing/security checkpoint হিসেবে কাজ করে।",
  },
  {
    id: "ch6-mongo-q1",
    chapterId: "ch-6",
    topicId: "top-mongodb-mongoose-async-npm",
    type: "match-pairs",
    stars: 4,
    question: "SQL ও MongoDB/Mongoose-এর সমতুল্য ধারণা মেলাও:",
    pairs: [
      { left: "SQL Table", right: "MongoDB Collection" },
      { left: "SQL Row", right: "MongoDB Document" },
      { left: "Mongoose", right: "Node.js-এর জন্য ODM library (MongoDB নয়)" },
    ],
    explanation:
      "MongoDB-তে Table-এর বদলে Collection, Row-এর বদলে Document থাকে; আর Mongoose হলো একটি ODM library।",
  },
  {
    id: "ch6-next-q1",
    chapterId: "ch-6",
    topicId: "top-nextjs-rendering-strategies",
    type: "match-pairs",
    stars: 5,
    question: "Next.js Rendering Strategy-গুলোর কাজের ধরন মেলাও:",
    pairs: [
      { left: "SSR", right: "প্রতিটি request-এর সময় server-এ HTML বানায়" },
      { left: "SSG", right: "Build-এর সময় আগে থেকেই static HTML বানায়" },
      { left: "ISR", right: "Deployment-এর পরও নির্দিষ্ট সময় পর static page regenerate করে" },
    ],
    explanation:
      "SSR request-time, SSG build-time, আর ISR static speed-এর সাথে background regeneration সুবিধা দেয়।",
  },
  {
    id: "ch6-rsc-q1",
    chapterId: "ch-6",
    topicId: "top-server-client-components-hydration",
    type: "true-false",
    stars: 5,
    question: "Next.js App Router সম্পর্কে এই statement-টি কি সঠিক?",
    statement: "App Router-এর default component-এ `'use client'` ছাড়াই `useState` এবং `onClick` ব্যবহার করা যায়।",
    isTrue: false,
    explanation:
      "ভুল! App Router-এ component ডিফল্টভাবে Server Component হয়; `useState` বা `onClick` লাগলে ফাইলের শুরুতে `'use client'` দিতে হয়।",
  },
  {
    id: "ch6-rsc-q2",
    chapterId: "ch-6",
    topicId: "top-server-client-components-hydration",
    type: "fill-blank",
    stars: 5,
    question: "শূন্যস্থান পূরণ করো:",
    promptBefore: "Server থেকে পাঠানো static HTML-কে browser-এ JavaScript যুক্ত করে interactive করার প্রক্রিয়াকে",
    promptAfter: "বলে।",
    options: ["Hydration", "Compilation", "Normalization", "Hashing"],
    correctIndex: 0,
    wrongReasons: {
      1: "Compilation হলো source code অনুবাদ করা।",
      2: "Normalization হলো database schema design-এর ধারণা।",
      3: "Hashing key-কে fixed value-তে map করে।",
    },
    explanation:
      "Hydration-এর মাধ্যমে server-rendered HTML browser-এ interactive React component-এ পরিণত হয়।",
  },
  {
    id: "ch6-route-q1",
    chapterId: "ch-6",
    topicId: "top-nextjs-routing",
    type: "mcq",
    stars: 4,
    question: "Next.js App Router-এ dynamic route parameter (যেমন `/chapter/1`) তৈরি করতে ফোল্ডারের নাম কীভাবে দেওয়া হয়?",
    options: ["`[id]`", "`{id}`", "`(id)`", "`$id`"],
    correctIndex: 0,
    wrongReasons: {
      1: "Curly braces folder dynamic segment নয়।",
      2: "Parentheses `(group)` হলো Route Group, যা URL-এ আসে না।",
      3: "`$id` Next.js-এর dynamic segment syntax নয়।",
    },
    explanation:
      "Next.js-এ file-based routing-এ dynamic segment-এর জন্য square brackets `[id]` ব্যবহার করা হয়।",
  },
  {
    id: "ch6-rest-q1",
    chapterId: "ch-6",
    topicId: "top-rest-api-http-methods",
    type: "mcq",
    stars: 5,
    question: "HTTP Status Code `401` এবং `403`-এর মধ্যে পার্থক্য কী?",
    options: [
      "`401` মানে authentication নেই বা invalid; `403` মানে authenticated কিন্তু permission নেই",
      "`401` মানে server crash; `403` মানে page not found",
      "দুটোর অর্থই হুবহু এক",
      "`401` মানে success; `403` মানে redirect",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "Server error হলো 5xx এবং Not Found হলো 404।",
      2: "401 Unauthorized (auth missing/invalid), 403 Forbidden (permission denied)।",
      3: "2xx হলো success, 3xx হলো redirect।",
    },
    explanation:
      "`401` = authentication invalid/missing, আর `403` = user authenticated হলেও ওই resource-এ access করার permission নেই।",
  },
  {
    id: "ch6-rh-q1",
    chapterId: "ch-6",
    topicId: "top-nextjs-route-handlers",
    type: "mcq",
    stars: 4,
    question: "Next.js App Router-এ Express ছাড়াই backend API endpoint বানানোর built-in উপায় কোনটি?",
    options: [
      "Route Handlers (`export async function GET() / POST()`)",
      "শুধুমাত্র CSS Modules",
      "শুধুমাত্র `public/index.html`",
      "React `useEffect` hook",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "CSS Modules শুধু styling-এর জন্য।",
      2: "Static HTML backend API execute করে না।",
      3: "`useEffect` client-side hook, API endpoint নয়।",
    },
    explanation:
      "Next.js App Router-এ `route.ts`-এ `GET`/`POST` Route Handlers লিখে Express ছাড়াই API তৈরি করা যায়।",
  },
];
