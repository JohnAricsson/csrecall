import type { ChallengeQuestion } from "@/lib/challengeTypes";

/**
 * Chapter 8 Quick Challenges — AI, Data Science & Machine Learning (`chapter-8`)
 * 100% derived from src/data/chapters/chapter-8.json. Covers all 19 learnable topics (19 questions).
 */
export const CHAPTER_8_CHALLENGES: ChallengeQuestion[] = [
  {
    id: "ch8-aiml-q1",
    chapterId: "chapter-8",
    topicId: "topic-ai-ml-dl",
    type: "true-false",
    stars: 5,
    question: "AI ও Machine Learning সম্পর্কে এই statement-টি কি সঠিক?",
    statement: "সব AI সিস্টেমই বাধ্যতামূলকভাবে Machine Learning-এর ওপর ভিত্তি করে তৈরি।",
    isTrue: false,
    explanation:
      "ভুল! প্রচলিত rule-based systems-ও Machine Learning ছাড়াই AI হতে পারে। ML হলো AI-এর একটি subset, আর Deep Learning হলো ML-এর অংশ।",
  },
  {
    id: "ch8-dik-q1",
    chapterId: "chapter-8",
    topicId: "topic-data-info-knowledge",
    type: "arrange-steps",
    stars: 4,
    question: "Data থেকে Knowledge-এ পৌঁছানোর সঠিক hierarchy সাজাও:",
    steps: [
      "Data (কোনো processing ছাড়া raw facts)",
      "Information (context ও structure যোগ করা processed data)",
      "Knowledge (Information থেকে বের করা actionable insights)",
    ],
    explanation:
      "Hierarchy হলো: Data → Information → Knowledge। Raw facts-এ context যোগ হলে Information এবং insights বের করলে Knowledge হয়।",
  },
  {
    id: "ch8-sup-q1",
    chapterId: "chapter-8",
    topicId: "topic-supervised-unsupervised",
    type: "true-false",
    stars: 5,
    question: "Clustering সম্পর্কে এই দাবিটি কি সত্য?",
    statement: "K-Means Clustering হলো একটি Supervised Learning কৌশল, কারণ এতে আগে থেকেই labels দেওয়া থাকে।",
    isTrue: false,
    explanation:
      "ভুল! Clustering (যেমন K-Means) একটি Unsupervised Learning কৌশল—এতে আগে থেকে কোনো correct label থাকে না, model নিজেই group/pattern খোঁজে।",
  },
  {
    id: "ch8-feat-q1",
    chapterId: "chapter-8",
    topicId: "topic-features-targets",
    type: "match-pairs",
    stars: 4,
    question: "ML Dataset-এর ২টি মূল অংশ মেলাও:",
    pairs: [
      { left: "Features", right: "Model-কে দেওয়া input variables" },
      { left: "Label / Target", right: "যে মান বা category model-কে predict করতে হবে" },
    ],
    explanation:
      "Feature হলো input (একাধিক থাকতে পারে), আর Label/Target হলো output যা predict করতে হয়।",
  },
  {
    id: "ch8-regcls-q1",
    chapterId: "chapter-8",
    topicId: "topic-regression-classification",
    type: "true-false",
    stars: 5,
    question: "Logistic Regression সম্পর্কে এই statement-টি কি সঠিক?",
    statement: "নামে 'Regression' থাকায় Logistic Regression মূলত continuous সংখ্যা predict করার (regression) জন্য ব্যবহৃত হয়।",
    isTrue: false,
    explanation:
      "ভুল! নামে Regression থাকলেও Logistic Regression মূলত Classification (বিশেষ করে binary classification ও probability) এর জন্য ব্যবহৃত হয়।",
  },
  {
    id: "ch8-split-q1",
    chapterId: "chapter-8",
    topicId: "topic-dataset-splits",
    type: "mcq",
    stars: 5,
    question: "Test dataset ব্যবহার করে বারবার model-এর hyperparameter tune করা উচিত নয় কেন?",
    options: [
      "এতে model পরোক্ষভাবে test data-র জন্য optimize হয়ে যায়, ফলে final evaluation আর নির্ভরযোগ্য থাকে না",
      "Test data কখনোই সংখ্যা ধারণ করে না",
      "Test data ব্যবহার করলে training speed কমে যায়",
      "Test data শুধু unsupervised learning-এ লাগে",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "Test data আসল feature ও label ধারণ করে।",
      2: "সমস্যা speed নয়, unbiased final evaluation নষ্ট হয়ে যাওয়া।",
      3: "Supervised model evaluation-এ test set অত্যন্ত জরুরি।",
    },
    explanation:
      "Train = শেখানো, Validation = tune করা, Test = চূড়ান্ত unbiased exam। তাই tuning-এ Validation ব্যবহার করে Test শেষে একবারই ব্যবহার করতে হয়।",
  },
  {
    id: "ch8-overfit-q1",
    chapterId: "chapter-8",
    topicId: "topic-overfitting-underfitting",
    type: "mcq",
    stars: 5,
    question: "একটি model-এর training accuracy ৯৯% কিন্তু validation/test accuracy মাত্র ৬২% — এটি কিসের লক্ষণ?",
    options: [
      "Overfitting (training data মুখস্থ করে ফেলেছে, নতুন data-তে generalize করতে পারছে না)",
      "Underfitting (training data-ও শিখতে পারেনি)",
      "Perfect Generalization",
      "Data Scaling",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "Underfitting-এ training ও test দুটোতেই accuracy খারাপ হয়।",
      2: "Generalization ভালো হলে validation/test accuracy-ও বেশি হতো।",
      3: "Scaling একটি preprocessing ধাপ, performance gap নয়।",
    },
    explanation:
      "Training accuracy খুব বেশি কিন্তু unseen validation/test-এ খারাপ ফলাফল মানে Overfitting। বেশি data, regularization বা dropout দিয়ে এটি কমানো যায়।",
  },
  {
    id: "ch8-algos-q1",
    chapterId: "chapter-8",
    topicId: "topic-common-algorithms",
    type: "match-pairs",
    stars: 5,
    question: "ML Algorithm-গুলোর সাথে তাদের বৈশিষ্ট্য মেলাও:",
    pairs: [
      { left: "Linear Regression", right: "Continuous numerical মান predict করে (যেমন price)" },
      { left: "KNN", right: "কাছাকাছি similar data points দেখে prediction দেয়" },
      { left: "Random Forest", right: "একাধিক Decision Trees-এর prediction একসাথে মেলায়" },
    ],
    explanation:
      "Linear Regression সংখ্যা predict করে, KNN প্রতিবেশী দেখে, আর Random Forest অনেকগুলো Decision Tree মিলিয়ে robust prediction দেয়।",
  },
  {
    id: "ch8-hier-q1",
    chapterId: "chapter-8",
    topicId: "topic-clustering-association",
    type: "true-false",
    stars: 4,
    question: "Hierarchical Clustering সম্পর্কে এই দাবিটি কি সত্য?",
    statement: "K-Means-এর মতো Hierarchical Clustering শুরু করার আগেও অবশ্যই cluster সংখ্যা K আগে থেকেই ঠিক করে দিতে হয়।",
    isTrue: false,
    explanation:
      "ভুল! Hierarchical Clustering একটি সম্পূর্ণ dendrogram tree বানায় এবং পরে যেকোনো distance level-এ cut করে cluster সংখ্যা বেছে নেওয়া যায়।",
  },
  {
    id: "ch8-eval-q1",
    chapterId: "chapter-8",
    topicId: "topic-model-evaluation",
    type: "mcq",
    stars: 5,
    question: "রোগ নির্ণয় (disease screening) বা fraud detection-এ কোনো positive case মিস হয়ে গেলে বড় ক্ষতি হয় — এক্ষেত্রে কোন metric-টি বেশি গুরুত্বপূর্ণ?",
    options: [
      "Recall (আসল positive-গুলোর মধ্যে কতটা ধরতে পেরেছে)",
      "শুধুমাত্র raw Accuracy",
      "শুধুমাত্র dataset-এর row সংখ্যা",
      "শুধুমাত্র training time",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "Imbalanced data-তে (যেমন ৯৯% healthy) শুধু Accuracy দেখে ধোঁকা খেতে হয়।",
      2: "Row সংখ্যা model quality মাপার metric নয়।",
      3: "Training time false negative কমায় না।",
    },
    explanation:
      "Positive case মিস করা (False Negative) ঝুঁকিপূর্ণ হলে Recall বেশি গুরুত্বপূর্ণ; আর False Positive ক্ষতিকর হলে Precision বেশি গুরুত্বপূর্ণ।",
  },
  {
    id: "ch8-prep-q1",
    chapterId: "chapter-8",
    topicId: "topic-data-preprocessing",
    type: "mcq",
    stars: 5,
    question: "যেসব categorical feature-এর নিজস্ব কোনো ক্রম (order) নেই (যেমন: Red, Blue, Green), সেগুলোর জন্য Label Encoding-এর বদলে কোনটি বেশি নিরাপদ?",
    options: [
      "One-Hot Encoding (কৃত্রিম order তৈরি করে না)",
      "সব category মুছে দেওয়া",
      "সবগুলোকে একই সংখ্যা 0 দেওয়া",
      "Standard Deviation দিয়ে ভাগ করা",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "গুরুত্বপূর্ণ feature মুছে দিলে তথ্য হারিয়ে যায়।",
      2: "সবগুলো 0 দিলে model পার্থক্য বুঝতে পারবে না।",
      3: "Text category-কে সরাসরি সংখ্যা দিয়ে ভাগ করা যায় না।",
    },
    explanation:
      "Label Encoding কৃত্রিম ক্রম (0 < 1 < 2) তৈরি করতে পারে; তাই unordered category-র জন্য One-Hot Encoding নিরাপদ।",
  },
  {
    id: "ch8-scale-q1",
    chapterId: "chapter-8",
    topicId: "topic-feature-scaling",
    type: "true-false",
    stars: 5,
    question: "Feature Scaling ও Data Leakage সম্পর্কে এই statement-টি কি সঠিক?",
    statement: "Train এবং Test split করার আগেই পুরো dataset-এ একসাথে scaler fit করা উচিত।",
    isTrue: false,
    explanation:
      "ভুল! এতে Test data-র তথ্য Training-এ leak (data leakage) হয়ে যায়। আগে split করে শুধু Training set-এ scaler fit করতে হয়, তারপর Test-এ transform করতে হয়।",
  },
  {
    id: "ch8-stats-q1",
    chapterId: "chapter-8",
    topicId: "topic-descriptive-stats-exploration",
    type: "fill-blank",
    stars: 4,
    question: "শূন্যস্থান পূরণ করো:",
    promptBefore: "Dataset-এ extreme outliers বা heavy skewness থাকলে central location বোঝাতে Mean-এর চেয়ে",
    promptAfter: "অনেক বেশি নির্ভরযোগ্য।",
    options: ["Median", "Range", "Max", "Sum"],
    correctIndex: 0,
    wrongReasons: {
      1: "Range (max - min) outlier-এ মারাত্মক প্রভাবিত হয় এবং এটি spread মাপে।",
      2: "Max নিজেই outlier হতে পারে।",
      3: "Sum central value নয়।",
    },
    explanation:
      "Outlier-এর কারণে Mean সহজেই সরে যায়, কিন্তু মাঝখানের মান (Median) outlier-এর প্রতি অনেক বেশি robust।",
  },
  {
    id: "ch8-viz-q1",
    chapterId: "chapter-8",
    topicId: "topic-multivariate-visualization",
    type: "mcq",
    stars: 4,
    question: "একটি সাধারণ Box Plot-এর তুলনায় Violin Plot কী অতিরিক্ত তথ্য দেখায়?",
    options: [
      "Full kernel density curve — data points কোথায় বেশি ঘন হয়ে আছে তা দেখায়",
      "শুধুমাত্র গড় (mean) সংখ্যা দেখায়",
      "শুধু correlation matrix দেখায়",
      "কোনো অতিরিক্ত তথ্য দেখায় না",
    ],
    correctIndex: 0,
    wrongReasons: {
      1: "Box Plot-ও summary stats দেয়; Violin Plot পুরো density shape যোগ করে।",
      2: "Correlation matrix heatmap দিয়ে দেখানো হয়।",
      3: "Violin Plot distribution + density দুটোই দেখায়।",
    },
    explanation:
      "Box Plot শুধু summary stats দেয়, আর Violin Plot এর সাথে full kernel density distribution-ও দেখায়।",
  },
  {
    id: "ch8-corr-q1",
    chapterId: "chapter-8",
    topicId: "topic-correlation",
    type: "true-false",
    stars: 5,
    question: "Correlation সম্পর্কে এই কথাটি কি সত্য?",
    statement: "দুটি variable-এর মধ্যে শক্তিশালী correlation থাকলেই প্রমাণ হয় যে একটার কারণে আরেকটা ঘটছে (causation)।",
    isTrue: false,
    explanation:
      "ভুল! Correlation শুধু statistical association দেখায়—দুটি জিনিস একসাথে পরিবর্তিত হলেই একটি আরেকটির কারণ (cause & effect) নয়।",
  },
  {
    id: "ch8-nlp-q1",
    chapterId: "chapter-8",
    topicId: "topic-nlp",
    type: "true-false",
    stars: 4,
    question: "NLP সম্পর্কে এই দাবিটি কি সত্য?",
    statement: "NLP (Natural Language Processing) শুধুমাত্র লিখিত text নিয়েই কাজ করে; কথ্য ভাষা (spoken language) নিয়ে কাজ করতে পারে না।",
    isTrue: false,
    explanation:
      "ভুল! Speech recognition ও speech synthesis-এর সাথে যুক্ত হয়ে NLP মানুষের কথ্য ভাষা নিয়েও কাজ করে।",
  },
  {
    id: "ch8-txt-q1",
    chapterId: "chapter-8",
    topicId: "topic-text-preprocessing-nlp",
    type: "true-false",
    stars: 4,
    question: "NLP Stemming সম্পর্কে এই statement-টি কি সঠিক?",
    statement: "Stemming সবসময়ই একটি সঠিক (valid) ইংরেজি dictionary শব্দ তৈরি করে।",
    isTrue: false,
    explanation:
      "ভুল! Stemming অন্ধভাবে suffix কেটে ফেলে (যেমন `university` → `univers`), যা valid dictionary শব্দ নাও হতে পারে।",
  },
  {
    id: "ch8-tfidf-q1",
    chapterId: "chapter-8",
    topicId: "topic-tfidf-vectorization",
    type: "true-false",
    stars: 4,
    question: "TF-IDF সম্পর্কে এই দাবিটি কি সত্য?",
    statement: "Standard TF-IDF vectorization বাক্যের word order এবং grammar সম্পূর্ণভাবে সংরক্ষণ করে।",
    isTrue: false,
    explanation:
      "ভুল! TF-IDF হলো একটি bag-of-words পদ্ধতি—এটি document-এ শব্দের count (TF) ও rarity (IDF) মাপে, কিন্তু word order বা grammar সংরক্ষণ করে না।",
  },
  {
    id: "ch8-pipe-q1",
    chapterId: "chapter-8",
    topicId: "topic-ml-pipeline",
    type: "true-false",
    stars: 5,
    question: "ML Pipeline সম্পর্কে এই কথাটি কি সঠিক?",
    statement: "Model production-এ deploy করলেই Machine Learning-এর কাজ স্থায়ীভাবে শেষ হয়ে যায়।",
    isTrue: false,
    explanation:
      "ভুল! Real-world data ও behavior সময়ের সাথে বদলায়, তাই deployment-এর পরও model monitor ও প্রয়োজনে retrain করতে হয়।",
  },
];
