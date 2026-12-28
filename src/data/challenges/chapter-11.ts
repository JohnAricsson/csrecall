import type { ChallengeQuestion } from "@/lib/challengeTypes";

/**
 * Chapter 11 Quick Challenges — Software Engineering Practices এবং Core Concepts (`chapter-11`)
 * 100% derived from src/data/chapters/chapter-11.json. Covers all 23 learnable topics (23 questions).
 */
export const CHAPTER_11_CHALLENGES: ChallengeQuestion[] = [
  {
    id: "ch11-crisis-q1",
    chapterId: "chapter-11",
    topicId: "topic-software-engineering-crisis",
    type: "true-false",
    stars: 4,
    question: "Software Engineering সম্পর্কে এই statement-টি কি সঠিক?",
    statement: "দেরি হয়ে যাওয়া (delayed) software project-এ নতুন আরও বেশি developer যোগ করলেই project সবসময় দ্রুত শেষ হয়।",
    isTrue: false,
    explanation:
      "ভুল! নতুন মানুষের onboarding/training এবং communication overhead বাড়ায় delayed project আরও ধীর হয়ে যেতে পারে।",
  },
  {
    id: "ch11-sdlc-q1",
    chapterId: "chapter-11",
    topicId: "topic-sdlc-lifecycle",
    type: "arrange-steps",
    stars: 5,
    question: "SDLC-এর ধাপগুলো সঠিক ক্রমে সাজাও:",
    steps: [
      "Requirements (চাহিদা ও constraint বোঝা)",
      "Design (System ও DB architecture পরিকল্পনা)",
      "Coding ও Testing",
      "Deployment ও Maintenance (সবচেয়ে দীর্ঘ ধাপ)",
    ],
    explanation:
      "SDLC ধাপ: Requirements → Design → Coding → Testing → Deployment → Maintenance (Deployment-এ শেষ হয় না, Maintenance সবচেয়ে দীর্ঘ)।",
  },
  {
    id: "ch11-models-q1",
    chapterId: "chapter-11",
    topicId: "topic-process-models-comparison",
    type: "match-pairs",
    stars: 4,
    question: "SDLC Process Model-গুলোর সাথে তাদের মূল বৈশিষ্ট্য মেলাও:",
    pairs: [
      { left: "Waterfall", right: "সোজা ক্রমানুসারী; পরিবর্তনশীল requirement-এ পেছনে ফেরা কঠিন" },
      { left: "V-Model", right: "প্রতিটি development ধাপের সাথে একটি matching testing ধাপ" },
      { left: "Prototyping", right: "অস্পষ্ট বা কনফিউজিং আইডিয়া আগে মডেল বানিয়ে পরিষ্কার করা" },
    ],
    explanation:
      "Waterfall fixed requirements-এর জন্য, V-Model প্রতিটি ধাপে testing মেলায়, আর Prototyping অস্পষ্ট requirement ক্লিয়ার করে।",
  },
  {
    id: "ch11-agile-q1",
    chapterId: "chapter-11",
    topicId: "topic-waterfall-vs-agile",
    type: "true-false",
    stars: 5,
    question: "Agile সম্পর্কে এই দাবিটি কি সত্য?",
    statement: "Agile অনুসরণ করলে কখনোই কোনো documentation লেখা যাবে না।",
    isTrue: false,
    explanation:
      "ভুল! Agile অপ্রয়োজনীয় ভারী কাগজপত্র এড়িয়ে চলে, কিন্তু হালকা ও কার্যকর documentation ঠিকই বজায় রাখে।",
  },
  {
    id: "ch11-scrum-q1",
    chapterId: "chapter-11",
    topicId: "topic-scrum-framework",
    type: "match-pairs",
    stars: 5,
    question: "Scrum-এর ৩টি role-এর সাথে তাদের দায়িত্ব মেলাও:",
    pairs: [
      { left: "Product Owner", right: "Feature priority ও Product Backlog-এর মালিকানা" },
      { left: "Scrum Master", right: "Blocker সরানো ও Scrum প্রক্রিয়া ঠিক রাখা" },
      { left: "Dev Team", right: "Sprint-এ কার্যকর software তৈরি করা" },
    ],
    explanation:
      "Product Owner backlog priority ঠিক করেন (sprint মাঝপথে লক থাকে), Scrum Master blocker সরান, আর Dev Team build করে।",
  },
  {
    id: "ch11-xp-q1",
    chapterId: "chapter-11",
    topicId: "topic-extreme-programming-xp",
    type: "mcq",
    stars: 4,
    question: "Extreme Programming (XP)-এ Test-Driven Development (TDD)-এর প্রথম ধাপ কী?",
    options: [
      "আগে একটি failing automated test লেখা, তারপর সেটি pass করার মতো কোড লেখা",
      "আগে পুরো production app deploy করে শেষে test লেখা",
      "কোনো test ছাড়াই শুধু manual click করা",
      "আগে documentation ছাপানো",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "TDD-তে কোডের আগেই automated test লেখা হয়।",
      2: "TDD automated unit test-এর ওপর ভিত্তি করে চলে।",
      3: "TDD একটি test-first coding cycle।",
    },
    explanation:
      "TDD-তে আগে failing automated test লেখা হয়, তারপর সেটি pass করার কোড ও refactoring করা হয়।",
  },
  {
    id: "ch11-req-q1",
    chapterId: "chapter-11",
    topicId: "topic-requirements-engineering-overview",
    type: "true-false",
    stars: 4,
    question: "Requirements Engineering সম্পর্কে এই কথাটি কি সঠিক?",
    statement: "একটি software requirement-এ সবসময় নির্দিষ্ট কোন framework বা implementation ব্যবহার করতে হবে তা বলে দেওয়া বাধ্যতামূলক।",
    isTrue: false,
    explanation:
      "ভুল! Requirement বলে সিস্টেম কী behavior/constraint দেবে; নির্দিষ্ট technical implementation সাধারণত design-এর অংশ।",
  },
  {
    id: "ch11-elic-q1",
    chapterId: "chapter-11",
    topicId: "topic-requirement-elicitation",
    type: "true-false",
    stars: 4,
    question: "Requirement Elicitation সম্পর্কে এই দাবিটি কি সত্য?",
    statement: "সব requirement কেবলমাত্র একজন client-এর কাছ থেকেই সংগ্রহ করা উচিত, আসল end-user বা অন্য stakeholder-দের সাথে কথা বলার দরকার নেই।",
    isTrue: false,
    explanation:
      "ভুল! ভিন্ন stakeholder (end-users, domain experts, managers, dev team) থেকে গুরুত্বপূর্ণ requirement ও constraint উঠে আসে।",
  },
  {
    id: "ch11-fnf-q1",
    chapterId: "chapter-11",
    topicId: "topic-functional-vs-non-functional",
    type: "match-pairs",
    stars: 5,
    question: "Requirement-এর ধরন অনুযায়ী উদাহরণ মেলাও:",
    pairs: [
      { left: "Functional Requirement", right: "User login, payment, search-এর মতো নির্দিষ্ট features" },
      { left: "Non-Functional Requirement", right: "Performance, security, availability, response time" },
    ],
    explanation:
      "Functional = সিস্টেম কী কাজ করবে (features); Non-Functional = কতটা ভালোভাবে করবে (quality & constraints)।",
  },
  {
    id: "ch11-story-q1",
    chapterId: "chapter-11",
    topicId: "topic-user-stories",
    type: "fill-blank",
    stars: 4,
    question: "Agile User Story-র অংশটি পূরণ করো:",
    promptBefore: "User Story বলে user কী চায়, আর কখন feature-টিকে complete বলা যাবে তা নির্ধারণ করে",
    promptAfter: "।",
    options: ["Acceptance Criteria", "Waterfall Chart", "Git Commit", "Stub"],
    correctIndex: 0,
    wrongReasons: {
      1: "Waterfall একটি আলাদা SDLC মডেল।",
      2: "Git commit version control snapshot।",
      3: "Stub হলো testing-এ simulated callee module।",
    },
    explanation:
      "Acceptance Criteria নির্দিষ্ট ও testable শর্ত দেয় যার ভিত্তিতে feature complete হয়েছে কিনা যাচাই করা হয়।",
  },
  {
    id: "ch11-valreq-q1",
    chapterId: "chapter-11",
    topicId: "topic-requirement-analysis-prioritization",
    type: "true-false",
    stars: 4,
    question: "Requirement Validation সম্পর্কে এই statement-টি কি সঠিক?",
    statement: "Requirement Validation এবং তৈরি হয়ে যাওয়া finished application test করা হুবহু একই ধাপ।",
    isTrue: false,
    explanation:
      "ভুল! Requirement Validation implementation শুরুর আগেই হয়, যাতে নিশ্চিত করা যায় যে requirements নিজেরাই সঠিক ও usable।",
  },
  {
    id: "ch11-des-q1",
    chapterId: "chapter-11",
    topicId: "topic-software-design-principles",
    type: "mcq",
    stars: 5,
    question: "ভালো Software Design-এর আদর্শ লক্ষ্য কোনটি?",
    options: [
      "High Cohesion (প্রতিটি module-এর একটাই পরিষ্কার দায়িত্ব) এবং Low Coupling (একে অন্যের ওপর কম নির্ভরতা)",
      "High Coupling এবং Low Cohesion",
      "সব কোড একটি মাত্র ১০,০০০ লাইনের ফাংশনে লেখা",
      "কোনো interface ছাড়া সব global variable শেয়ার করা",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "High coupling থাকলে এক জায়গায় বদলালে domino-effect-এ অন্যত্র bug হয়।",
      2: "এতে cohesion নষ্ট হয় এবং maintenance কঠিন হয়।",
      3: "Global state coupling বাড়িয়ে দেয়।",
    },
    explanation:
      "High Cohesion ও Low Coupling কোডকে maintainable, testable এবং পরিবর্তনের প্রতি সহনশীল করে।",
  },
  {
    id: "ch11-qaqc-q1",
    chapterId: "chapter-11",
    topicId: "topic-software-quality",
    type: "match-pairs",
    stars: 5,
    question: "QA এবং QC-এর পার্থক্য মেলাও:",
    pairs: [
      { left: "Quality Assurance (QA)", right: "Process-oriented · process improve করে defect prevent করা" },
      { left: "Quality Control (QC)", right: "Product-oriented · software test করে defect খুঁজে বের করা" },
    ],
    explanation:
      "QA defect প্রতিরোধে (process) ফোকাস করে, আর QC software যাচাই করে defect খুঁজে বের করে (product)।",
  },
  {
    id: "ch11-vv-q1",
    chapterId: "chapter-11",
    topicId: "topic-verification-vs-validation",
    type: "match-pairs",
    stars: 5,
    question: "Verification ও Validation-এর পার্থক্য মেলাও:",
    pairs: [
      { left: "Verification", right: "Development চলাকালীন কোড, ডিজাইন ও specs চেক করা" },
      { left: "Validation", right: "চূড়ান্ত কার্যকর সফটওয়্যার client-এর আসল চাহিদা মেটাচ্ছে কিনা দেখা" },
    ],
    explanation:
      "Verification দেখে আমরা ঠিকভাবে বানাচ্ছি কিনা, আর Validation দেখে আমরা সঠিক জিনিসটাই বানিয়েছি কিনা।",
  },
  {
    id: "ch11-tstrat-q1",
    chapterId: "chapter-11",
    topicId: "topic-testing-strategies-levels",
    type: "mcq",
    stars: 4,
    question: "Integration Testing-এ `Driver` এবং `Stub`-এর পার্থক্য কী?",
    options: [
      "Driver caller module হিসেবে কাজ করে; Stub called (callee) module simulate করে",
      "Driver database চালায়; Stub শুধু CSS টেস্ট করে",
      "দুটোই হুবহু একই জিনিস",
      "Stub শুধু production server-এ ব্যবহৃত হয়",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "এরা integration testing-এ missing modules simulate করার dummy components।",
      2: "Driver call করে (top), আর Stub call গ্রহণ করে (bottom)।",
      3: "Stub testing-এ ব্যবহৃত হয়, production-এ নয়।",
    },
    explanation:
      "Testing শুরু হয় Unit → Integration → System → UAT। Integration-এ Driver = caller, আর Stub = callee।",
  },
  {
    id: "ch11-bb-q1",
    chapterId: "chapter-11",
    topicId: "topic-black-box-techniques",
    type: "true-false",
    stars: 4,
    question: "Boundary Value Analysis সম্পর্কে এই দাবিটি কি সত্য?",
    statement: "Boundary Value Analysis মূলত input range-এর মাঝখানের random value-গুলোর ওপর ফোকাস করে।",
    isTrue: false,
    explanation:
      "ভুল! Boundary Value Analysis ঠিক boundary, তার একটু নিচে এবং একটু ওপরের মানগুলোর ওপর ফোকাস করে যেখানে সবচেয়ে বেশি bug হয়।",
  },
  {
    id: "ch11-sev-q1",
    chapterId: "chapter-11",
    topicId: "topic-test-case-bug-basics",
    type: "match-pairs",
    stars: 5,
    question: "Bug Tracking-এ Severity এবং Priority-র পার্থক্য মেলাও:",
    pairs: [
      { left: "Severity", right: "Bug-টি সিস্টেমে কতটা ক্ষতি/প্রভাব (impact) ফেলছে" },
      { left: "Priority", right: "Bug-টি কত দ্রুত (urgency) fix করা দরকার" },
    ],
    explanation:
      "Severity প্রভাব (impact) মাপে, আর Priority কত তাড়াতাড়ি সমাধান করতে হবে (urgency) তা নির্ধারণ করে।",
  },
  {
    id: "ch11-smk-q1",
    chapterId: "chapter-11",
    topicId: "topic-test-types-smoke-regression",
    type: "match-pairs",
    stars: 5,
    question: "Smoke, Sanity এবং Regression Testing-এর কাজ মেলাও:",
    pairs: [
      { left: "Smoke Testing", right: "নতুন build আরও টেস্ট করার মতো stable কিনা দেখা" },
      { left: "Sanity Testing", right: "নির্দিষ্ট একটি fix বা change ঠিকমতো কাজ করছে কিনা দেখা" },
      { left: "Regression Testing", right: "নতুন পরিবর্তনে পুরোনো feature ভেঙে গেছে কিনা দেখা" },
    ],
    explanation:
      "Smoke = build check, Sanity = specific fix check, Regression = পুরোনো functionality অক্ষত আছে কিনা check।",
  },
  {
    id: "ch11-wb-q1",
    chapterId: "chapter-11",
    topicId: "topic-white-vs-black-box",
    type: "mcq",
    stars: 4,
    question: "White-Box Testing এবং Black-Box Testing-এর মূল পার্থক্য কী?",
    options: [
      "White-Box ভেতরের কোড/path/branch পরীক্ষা করে; Black-Box কোড না দেখে শুধু input-output পরীক্ষা করে",
      "White-Box শুধু light mode-এ হয়; Black-Box শুধু dark mode-এ হয়",
      "Black-Box-এ কখনো test case লাগে না",
      "White-Box-এ কখনো automated test ব্যবহার করা যায় না",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "এগুলো testing methodology, UI color theme নয়।",
      2: "Black-Box-এ Equivalence Partitioning ও BVA দিয়ে test case লেখা হয়।",
      3: "Unit test-সহ বহু automated test White-Box পদ্ধতিতে লেখা হয়।",
    },
    explanation:
      "White-Box internal code structure/branches টেস্ট করে, আর Black-Box কোড না দেখেই functional input-output যাচাই করে।",
  },
  {
    id: "ch11-git-q1",
    chapterId: "chapter-11",
    topicId: "topic-git-basics-concepts",
    type: "true-false",
    stars: 5,
    question: "Git এবং GitHub সম্পর্কে এই statement-টি কি সঠিক?",
    statement: "Git ব্যবহার করে commit করার জন্য সবসময় internet ও GitHub থাকা বাধ্যতামূলক।",
    isTrue: false,
    explanation:
      "ভুল! Git একটি distributed version control system যা আপনার কম্পিউটারে সম্পূর্ণ অফলাইনে কাজ করে; GitHub হলো cloud hosting platform।",
  },
  {
    id: "ch11-cicd-q1",
    chapterId: "chapter-11",
    topicId: "topic-cicd-fundamentals",
    type: "mcq",
    stars: 5,
    question: "Continuous Delivery এবং Continuous Deployment-এর মধ্যে মূল পার্থক্য কী?",
    options: [
      "Continuous Delivery-তে production deploy-এ manual approval লাগে; Continuous Deployment স্বয়ংক্রিয়ভাবে deploy করে দেয়",
      "Continuous Delivery-তে কোনো automated test থাকে না",
      "দুটোই হুবহু একই জিনিস",
      "Continuous Deployment শুধু local laptop-এ চলে",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "দুটোতেই CI pipeline-এর automated build ও test থাকে।",
      2: "Production release manual বনাম automatic — এটাই মূল পার্থক্য।",
      3: "এটি production server/cloud-এ স্বয়ংক্রিয় release করে।",
    },
    explanation:
      "CI build/test automate করে; Continuous Delivery release-ready রাখে (manual click), আর Continuous Deployment নিজে থেকেই production-এ ship করে।",
  },
  {
    id: "ch11-debt-q1",
    chapterId: "chapter-11",
    topicId: "topic-architecture-debt-practices",
    type: "true-false",
    stars: 4,
    question: "Microservices Architecture সম্পর্কে এই দাবিটি কি সত্য?",
    statement: "প্রতিটি নতুন ছোট application একদম প্রথম দিন থেকেই Microservices দিয়ে শুরু করা উচিত।",
    isTrue: false,
    explanation:
      "ভুল! Microservices distributed network-এর জটিলতা বাড়ায়; বেশিরভাগ নতুন app একটি clean modular monolith হিসেবে শুরু করা ভালো।",
  },
  {
    id: "ch11-prin-q1",
    chapterId: "chapter-11",
    topicId: "topic-software-principles",
    type: "true-false",
    stars: 5,
    question: "DRY Principle সম্পর্কে এই statement-টি কি সঠিক?",
    statement: "DRY মানে দেখতে একরকম যেকোনো দুটি code block পেলেই তাদের business rule আলাদা হলেও জোর করে একত্র করে ফেলা উচিত।",
    isTrue: false,
    explanation:
      "ভুল! DRY তখনই প্রযোজ্য যখন দুটি কোড হুবহু একই business rule represent করে; নিছক কাকতালীয় মিল একত্র করলে অপ্রয়োজনীয় coupling তৈরি হয়।",
  },
];
