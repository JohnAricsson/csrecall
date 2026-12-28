import type { ChallengeQuestion } from "@/lib/challengeTypes";

/**
 * Chapter 7 Quick Challenges — Computer Networks (`chapter-7`)
 * 100% derived from src/data/chapters/chapter-7.json. Covers all 14 learnable topics (16 questions >= 15).
 */
export const CHAPTER_7_CHALLENGES: ChallengeQuestion[] = [
  {
    id: "ch7-url-q1",
    chapterId: "chapter-7",
    topicId: "topic-1-1",
    type: "arrange-steps",
    stars: 5,
    question: "Browser-এ একটি HTTPS URL টাইপ করলে ঘটে যাওয়া ধাপগুলো সঠিক ক্রমে সাজাও:",
    steps: [
      "Browser URL parse করে এবং IP খুঁজতে DNS lookup চালায়",
      "Client ও Server TCP 3-way handshake (SYN → SYN-ACK → ACK) সম্পন্ন করে",
      "HTTPS-এর জন্য TLS handshake হয়ে encryption ও session key ঠিক হয়",
      "HTTP request যায়, response আসে এবং browser DOM/CSS/JS দিয়ে page render করে",
    ],
    explanation:
      "URL parse → DNS lookup → TCP handshake → TLS handshake (HTTPS) → HTTP request/response → Browser rendering।",
  },
  {
    id: "ch7-url-q2",
    chapterId: "chapter-7",
    topicId: "topic-1-1",
    type: "true-false",
    stars: 5,
    question: "DNS lookup সম্পর্কে এই statement-টি কি সঠিক?",
    statement: "প্রতিটি URL ভিজিটের সময় browser সবসময় বাইরের DNS server-এ network request পাঠায়।",
    isTrue: false,
    explanation:
      "ভুল! Browser বা OS cache-এ আগে থেকেই IP সংরক্ষিত থাকতে পারে। Cache-এ না থাকলেই কেবল network DNS lookup হয়।",
  },
  {
    id: "ch7-layers-q1",
    chapterId: "chapter-7",
    topicId: "topic-2-1",
    type: "mcq",
    stars: 4,
    question: "Network communication-কে একাধিক Layer-এ ভাগ করার প্রধান সুবিধা কী?",
    options: [
      "জটিল communication ছোট ও স্বাধীন মডিউলে ভাগ হয়, ফলে এক লেয়ার বদলালে অন্য লেয়ার ভাঙে না",
      "এটি সবসময় internet-এর গতি ১০ গুণ করে",
      "এতে কোনো hardware cable লাগে না",
      "এটি সব encryption বন্ধ করে দেয়",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "Layering modularity ও maintainability দেয়, সরাসরি ১০× গতি নয়।",
      2: "Physical layer-এ এখনো আসল signal/cable/radio লাগে।",
      3: "Encryption Presentation/TLS layer-এ কাজ করে।",
    },
    explanation:
      "Network Layers জটিল যোগাযোগকে স্বাধীন মডিউলে ভাগ করে, যাতে design, understanding ও maintenance সহজ হয়।",
  },
  {
    id: "ch7-osi-q1",
    chapterId: "chapter-7",
    topicId: "topic-2-2",
    type: "match-pairs",
    stars: 5,
    question: "OSI Model-এর Layer-গুলোর সাথে তাদের মূল কাজ মেলাও:",
    pairs: [
      { left: "Transport Layer", right: "TCP/UDP ও end-to-end data delivery" },
      { left: "Network Layer", right: "IP address দিয়ে network path routing" },
      { left: "Data Link Layer", right: "Local network-এ MAC address দিয়ে যোগাযোগ" },
      { left: "Physical Layer", right: "আসল signal বা raw bits transmit করা" },
    ],
    explanation:
      "OSI Model-এ Transport (TCP/UDP), Network (IP routing), Data Link (MAC), এবং Physical (raw bits) নিজ নিজ দায়িত্ব পালন করে।",
  },
  {
    id: "ch7-tcpip-q1",
    chapterId: "chapter-7",
    topicId: "topic-2-3",
    type: "true-false",
    stars: 4,
    question: "OSI এবং TCP/IP Model সম্পর্কে এই দাবিটি কি সত্য?",
    statement: "আধুনিক Internet বাস্তবে সরাসরি ৭-লেয়ারের OSI Model implement করে চলে।",
    isTrue: false,
    explanation:
      "ভুল! বাস্তব Internet protocol-গুলো সাধারণত ৪-লেয়ারের TCP/IP model দিয়ে ব্যাখ্যা করা হয়; OSI মূলত শেখা ও troubleshooting-এর conceptual reference।",
  },
  {
    id: "ch7-tcpudp-q1",
    chapterId: "chapter-7",
    topicId: "topic-3-1",
    type: "match-pairs",
    stars: 5,
    question: "TCP এবং UDP-এর বৈশিষ্ট্য মেলাও:",
    pairs: [
      { left: "TCP", right: "Connection-oriented, reliable, ordered delivery ও retransmission" },
      { left: "UDP", right: "Connectionless, lightweight, low latency কিন্তু delivery guarantee নেই" },
    ],
    explanation:
      "Data-র নির্ভুলতা জরুরি হলে TCP, আর কম latency বেশি গুরুত্বপূর্ণ হলে (real-time streaming/gaming) UDP ব্যবহৃত হয়।",
  },
  {
    id: "ch7-ip-q1",
    chapterId: "chapter-7",
    topicId: "topic-4-1",
    type: "true-false",
    stars: 4,
    question: "IPv4 এবং IPv6 সম্পর্কে এই statement-টি কি সঠিক?",
    statement: "IPv4 এবং IPv6 কোনো transition mechanism ছাড়াই সরাসরি (natively) একে অপরের সাথে যোগাযোগ করতে পারে।",
    isTrue: false,
    explanation:
      "ভুল! এরা দুটি আলাদা protocol—যোগাযোগের জন্য dual-stack, tunneling বা translation mechanism দরকার হয়।",
  },
  {
    id: "ch7-dns-q1",
    chapterId: "chapter-7",
    topicId: "topic-4-2",
    type: "fill-blank",
    stars: 5,
    question: "শূন্যস্থান পূরণ করো:",
    promptBefore: "Human-readable domain name (যেমন csrecall.xyz)-কে server-এর IP address-এ রূপান্তর করে",
    promptAfter: "।",
    options: ["DNS", "MAC", "CSS", "SQL"],
    correctIndex: 0,
    wrongReasons: {
      1: "MAC হলো local network interface-এর hardware address।",
      2: "CSS webpage style করে।",
      3: "SQL database query language।",
    },
    explanation:
      "DNS (Domain Name System) domain name-কে IP address-এ convert করে।",
  },
  {
    id: "ch7-https-q1",
    chapterId: "chapter-7",
    topicId: "topic-4-3",
    type: "true-false",
    stars: 5,
    question: "HTTPS সম্পর্কে এই দাবিটি কি সত্য?",
    statement: "কোনো ওয়েবসাইটে HTTPS (padlock) থাকলেই সেটি ১০০% বিশ্বস্ত ও malware-মুক্ত বলে নিশ্চিত হওয়া যায়।",
    isTrue: false,
    explanation:
      "ভুল! HTTPS শুধু client ও server-এর মাঝের data TLS দিয়ে encrypt করে; সাইটটি নিজে phishing বা malware-মুক্ত কিনা তার গ্যারান্টি দেয় না।",
  },
  {
    id: "ch7-status-q1",
    chapterId: "chapter-7",
    topicId: "topic-5-1",
    type: "match-pairs",
    stars: 5,
    question: "HTTP Status Code category-গুলোর অর্থ মেলাও:",
    pairs: [
      { left: "2xx", right: "Success" },
      { left: "3xx", right: "Redirect" },
      { left: "4xx", right: "Client Problem" },
      { left: "5xx", right: "Server Problem" },
    ],
    explanation:
      "2xx Success, 3xx Redirect, 4xx Client error (যেমন 401/403/404), এবং 5xx Server error।",
  },
  {
    id: "ch7-macip-q1",
    chapterId: "chapter-7",
    topicId: "topic-6-1",
    type: "mcq",
    stars: 5,
    question: "MAC Address এবং IP Address-এর প্রধান পার্থক্য কী?",
    options: [
      "MAC local network-এ (Data Link Layer) device identify করে; IP বিভিন্ন network-এর মধ্যে routing করে",
      "IP local cable-এ কাজ করে; MAC শুধু Google-এ কাজ করে",
      "MAC address কখনোই software দিয়ে পরিবর্তন করা যায় না",
      "দুটোই একই 32-bit সংখ্যা",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "উল্টোটা—MAC local network-এ, আর IP different network-এর মধ্যে routing-এ ব্যবহৃত হয়।",
      2: "আধুনিক সিস্টেমে MAC randomization ও software-configured MAC সম্ভব।",
      3: "IPv4 32-bit হলেও MAC address 48-bit এবং এদের স্তর আলাদা।",
    },
    explanation:
      "MAC Data Link Layer-এ local device identify করে, আর IP Network Layer-এ ভিন্ন network-এর মধ্যে routing করে।",
  },
  {
    id: "ch7-cookie-q1",
    chapterId: "chapter-7",
    topicId: "topic-7-1",
    type: "mcq",
    stars: 5,
    question: "JWT বা auth token রাখার ক্ষেত্রে LocalStorage-এর তুলনায় `HttpOnly` cookie-র একটি বড় নিরাপত্তা সুবিধা কী?",
    options: [
      "JavaScript `HttpOnly` cookie সরাসরি পড়তে পারে না, তাই XSS-এ token চুরি হওয়া কঠিন হয়",
      "`HttpOnly` cookie-তে কখনোই CSRF হয় না",
      "LocalStorage-এ শুধু সংখ্যা রাখা যায়",
      "`HttpOnly` cookie কখনো expire হয় না",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "Cookie-based auth-এ এখনো সতর্ক CSRF protection ও সঠিক SameSite config দরকার হয়।",
      2: "LocalStorage string হিসেবে যেকোনো data রাখতে পারে।",
      3: "Cookie-তে `Expires` / `Max-Age` দিয়ে expiration সেট করা হয়।",
    },
    explanation:
      "LocalStorage JavaScript দিয়ে পড়া যায় (XSS ঝুঁকি), কিন্তু `HttpOnly` cookie JavaScript-কে সরাসরি token access করতে বাধা দেয়।",
  },
  {
    id: "ch7-cache-q1",
    chapterId: "chapter-7",
    topicId: "topic-8-1",
    type: "mcq",
    stars: 4,
    question: "Browser Cache এবং LocalStorage-এর মূল পার্থক্য কী?",
    options: [
      "Browser Cache asset/response ধরে রেখে speed বাড়ায়; LocalStorage application-এর data store করে",
      "LocalStorage ছবি ও JS ফাইল স্বয়ংক্রিয়ভাবে cache করে",
      "Browser Cache শুধু password store করার জন্য",
      "দুটোই হুবহু একই API",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "Static asset caching Browser Cache-এর কাজ।",
      2: "Password কখনোই browser cache-এ রাখা হয় না।",
      3: "এদের উদ্দেশ্য ও ব্যবস্থাপনা সম্পূর্ণ আলাদা।",
    },
    explanation:
      "Cache বারবার network download কমিয়ে speed বাড়ায়, আর LocalStorage key-value আকারে application data store করে।",
  },
  {
    id: "ch7-getpost-q1",
    chapterId: "chapter-7",
    topicId: "topic-9-1",
    type: "true-false",
    stars: 5,
    question: "HTTP POST সম্পর্কে এই statement-টি কি সঠিক?",
    statement: "Request body-তে data পাঠানো হয় বলে HTTP POST স্বয়ংক্রিয়ভাবে data encrypt ও নিরাপদ করে।",
    isTrue: false,
    explanation:
      "ভুল! POST data স্বয়ংক্রিয়ভাবে encrypt হয় না। Transit-এ data নিরাপদ রাখতে অবশ্যই HTTPS প্রয়োজন।",
  },
  {
    id: "ch7-auth-q1",
    chapterId: "chapter-7",
    topicId: "topic-10-1",
    type: "true-false",
    stars: 5,
    question: "JWT বনাম Session Authentication সম্পর্কে এই দাবিটি কি সত্য?",
    statement: "JWT ব্যবহার করলেই একটি application স্বয়ংক্রিয়ভাবে Session-based auth-এর চেয়ে বেশি নিরাপদ হয়ে যায়।",
    isTrue: false,
    explanation:
      "ভুল! নিরাপত্তা নির্ভর করে implementation-এর ওপর—token storage, expiration, revocation, XSS ও CSRF সব ক্ষেত্রেই উভয়ের নিজস্ব trade-off আছে।",
  },
  {
    id: "ch7-auth-q2",
    chapterId: "chapter-7",
    topicId: "topic-10-1",
    type: "mcq",
    stars: 4,
    question: "Session-based এবং JWT-based auth-এ server কীভাবে user যাচাই করে?",
    options: [
      "Session auth-এ server session ID দিয়ে server-side data খোঁজে; JWT auth-এ server signed token verify করে",
      "Session auth-এ কোনো server-side data থাকে না",
      "JWT-এ কখনোই expiration থাকে না",
      "দুটোতেই browser-এ পুরো database কপি করা হয়",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "Session auth-এ আসল session data server-side-এই থাকে।",
      2: "JWT-এ সাধারণত `exp` claim দিয়ে expiration সেট করা হয়।",
      3: "কখনোই database browser-এ কপি করা হয় না।",
    },
    explanation:
      "Session auth-এ browser শুধু session ID পাঠায় ও server তা lookup করে; JWT auth-এ server token-এর signature ও payload verify করে।",
  },
];
