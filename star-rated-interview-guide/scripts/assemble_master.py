#!/usr/bin/env python3
"""
Assemble the master CSE-INTERVIEW-500.json dataset from all transformed batches
and new gap-filling questions, resolve remaining cross-batch duplicates,
validate 100% integrity, sort logically by chapter & star priority, and assign
sequential IDs Q001..Q500.
"""

import json
import re
from collections import Counter, defaultdict
from difflib import SequenceMatcher
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
GUIDE_DIR = ROOT / "star-rated-interview-guide"
PROC_DIR = GUIDE_DIR / "source" / "processed-content"
OUT_DIR = GUIDE_DIR / "output"
OUT_DIR.mkdir(parents=True, exist_ok=True)

CHAPTER_ORDER = [
    "Programming Fundamentals",
    "Object-Oriented Programming (OOP)",
    "Data Structures & Algorithms",
    "Database Management Systems (DBMS)",
    "SQL & Database Queries",
    "Operating Systems",
    "Computer Networks",
    "Software Engineering & Software Testing",
    "Web Development & Internet Technologies",
    "Advanced Concepts & Practical Technical Scenarios",
]

DIFF_ORDER = {"Basic": 0, "Intermediate": 1, "Advanced": 2}

FORBIDDEN_LABELS = (
    "interview trap",
    "common mistake",
    "correct answer",
    "trick question",
    "misconception alert",
)

# Confirmed remaining same-concept duplicate existing items to merge into canonical ID
FINAL_DUP_MERGES: dict[str, str] = {
    "ch2:top-vector:trap-vec-1": "ch2:top-vector:q1",
    "ch2:top-linked-lists:trap-ll-1": "ch2:top-linked-lists:q1",
    "ch2:top-bst:trap-bst-1": "ch2:top-bst:q1",
    "ch4:top-flashcards-and-traps:trap-final-3": "ch4:top-accessibility-and-id-class:trap-id-reuse",
    "ch4:top-flashcards-and-traps:trap-final-7": "ch4:top-position-and-z-index:trap-position-absolute",
    "ch4:top-flashcards-and-traps:trap-final-8": "ch4:top-grid-core:trap-grid-replaces-flexbox",
    "ch1:topic-19:q2": "ch1:topic-2:trap-2-1",
    "ch1:topic-16:trap-16-3": "ch1:topic-10:trap-10-1",
}

# Concise quality enrichments for ultra-short (<75 char) inherited answers
ENRICHED_ANSWERS: dict[str, str] = {
    "ch12:top-acid:q1": "ACID-এর পূর্ণরূপ হলো Atomicity (সব কাজ একসাথে সফল হবে নতুবা সব বাতিল), Consistency (database সবসময় valid state-এ থাকবে), Isolation (একই সময় চলা transaction একে অপরকে প্রভাবিত করবে না), এবং Durability (commit করার পর data স্থায়ীভাবে সংরক্ষিত থাকবে)। নির্ভরযোগ্য financial বা banking system-এর জন্য এই চারটি বৈশিষ্ট্য অপরিহার্য।",
    "ch12:top-table-keys:q2": "Foreign Key হলো একটি table-এর এমন একটি column, যা অন্য একটি table-এর Primary Key বা UNIQUE key-কে reference করে দুটি table-এর মধ্যে সম্পর্ক তৈরি করে। এটি referential integrity নিশ্চিত করে, যাতে অস্তিত্বহীন record-এর সাথে ভুল link তৈরি না হয় (যেমন `orders.user_id` অবশ্যই `users.id`-তে থাকতে হবে)।",
    "ch12:top-btree:q1": "B-Tree একটি balanced multi-way search tree, যেখানে keys sorted অবস্থায় থাকে। এর height খুব কম হওয়ায় disk I/O অনেক কমে যায় এবং বড় table-এও `O(log n)` সময়ে দ্রুত searching, exact lookup ও range query (যেমন `BETWEEN`, `>`, `<`) চালানো যায়।",
    "ch12:top-groupby-having:q1": "`WHERE` clause `GROUP BY` হওয়ার আগেই individual row filter করে এবং এতে সাধারণত aggregate function (`COUNT`, `SUM`, `AVG`) ব্যবহার করা যায় না। অন্যদিকে `HAVING` clause group তৈরি হওয়ার পরে সেই group করা ফলাফলের ওপর condition দিয়ে filter করে (যেমন `HAVING COUNT(*) > 1`)।",
    "ch12:top-null:q1": "না, `NULL` মানে কখনোই `0` বা empty string (`''`) নয়। `NULL` নির্দেশ করে যে value-টি missing, unknown, বা এখনো প্রদান করা হয়নি। SQL-এ `NULL` যাচাই করতে `=` নয়, বরং `IS NULL` বা `IS NOT NULL` ব্যবহার করতে হয়।",
    "ch12:top-sql-common-patterns:q1": "একটি column-এ duplicate value খুঁজতে `GROUP BY` ও `HAVING COUNT(*) > 1` ব্যবহার করা হয়। উদাহরণ: `SELECT email, COUNT(*) FROM users GROUP BY email HAVING COUNT(*) > 1;` — এতে যেসব email একাধিকবার আছে শুধু সেগুলোই দেখা যাবে।",
    "ch12:top-sql-common-patterns:q2": "একটি table-এর যেসব record অন্য table-এ match করে না, তা খুঁজতে `LEFT JOIN`-এর সাথে `IS NULL` (anti-join pattern) ব্যবহার করা হয়। উদাহরণ: `SELECT u.* FROM users u LEFT JOIN orders o ON u.id = o.user_id WHERE o.id IS NULL;` — এতে কোনো order না করা user-দের পাওয়া যাবে।",
    "ch12:top-subquery:q1": "Subquery হলো একটি SQL query-র ভেতরে লেখা আরেকটি nested query। এটি সাধারণত `WHERE`, `FROM`, বা `SELECT` clause-এর ভেতরে ব্যবহার করে dynamic condition তৈরি বা intermediate result বের করা হয় (যেমন গড় salary-র বেশি salary পাওয়া employee খোঁজা)।",
    "ch11:topic-git-basics-concepts:trap-git-without-github": "না, Git ব্যবহার করার জন্য GitHub বাধ্যতামূলক নয়। Git হলো একটি local distributed version control tool যা আপনার কম্পিউটারে সম্পূর্ণ offline-এ কাজ করে (commit, branch, merge ইত্যাদি)। GitHub, GitLab বা Bitbucket কেবল remote repository hosting এবং team collaboration-এর সুবিধা দেয়।",
    "ch6:top-nextjs-routing:q1": "সাধারণত না। Next.js-এ built-in file-based routing system (`app/` বা `pages/` folder) থাকে, তাই folder structure অনুযায়ী route ও dynamic route (`[id]`) স্বয়ংক্রিয়ভাবে তৈরি হয়ে যায়। আলাদা করে React Router install করার প্রয়োজন পড়ে না।",
    "ch8:topic-ai-ml-dl:trap-ai-ml-subset": "না, সব AI system Machine Learning ব্যবহার করে না। প্রচলিত rule-based system বা expert system (যেখানে মানুষ স্পষ্ট `if-else` নিয়ম লিখে দেয়) Machine Learning ছাড়াই AI হতে পারে। Machine Learning হলো AI-এর একটি subset, যেখানে computer সরাসরি data থেকে pattern শেখে।",
}

# 7 genuinely new unique replacement/addition questions (1 replaces duplicate new Offset vs Cursor Pagination,
# 6 balance the 6 merged existing duplicate slots so final total = 398 existing + 102 new = EXACTLY 500)
EXTRA_NEW_QUESTIONS = [
    {
        "question": "What are the common strategies for REST API versioning?",
        "answer": "REST API versioning-এর মাধ্যমে পুরোনো client ভেঙে না ফেলে নতুন API পরিবর্তন চালু করা যায়। সবচেয়ে জনপ্রিয় তিনটি পদ্ধতি হলো: URI path versioning (যেমন `/api/v1/users`), query parameter versioning (যেমন `/api/users?version=1`), এবং custom HTTP header versioning (যেমন `Accept: application/vnd.app.v1+json`)। বেশিরভাগ প্রজেক্টে সহজ ও পরিষ্কার হওয়ায় URI versioning বেশি ব্যবহৃত হয়।",
        "stars": 3,
        "difficulty": "Intermediate",
        "chapter": "Advanced Concepts & Practical Technical Scenarios",
        "topic": "API Versioning",
        "source": "new",
        "original_kind": "new",
        "original_source_id": None,
        "merged_source_ids": [],
        "improved": False,
    },
    {
        "question": "What is the difference between a SQL View and a Materialized View?",
        "answer": "একটি সাধারণ SQL View হলো সংরক্ষিত একটি virtual query—যখনই এটি query করা হয়, তখন মূল table থেকে নতুন করে data নিয়ে আসে এবং আলাদা storage নেয় না। অন্যদিকে Materialized View query-এর ফলাফল disk-এ আসল data হিসেবে store করে রাখে, ফলে বারবার ভারী JOIN বা aggregation করার বদলে খুব দ্রুত read করা যায়। তবে মূল table পরিবর্তিত হলে Materialized View-টি মাঝে মাঝে refresh করতে হয়।",
        "stars": 3,
        "difficulty": "Intermediate",
        "chapter": "SQL & Database Queries",
        "topic": "SQL Views",
        "source": "new",
        "original_kind": "new",
        "original_source_id": None,
        "merged_source_ids": [],
        "improved": False,
    },
    {
        "question": "What is Dependency Inversion Principle (DIP) in OOP with a simple example?",
        "answer": "Dependency Inversion Principle (SOLID-এর 'D') অনুযায়ী high-level module কখনোই low-level concrete class-এর ওপর সরাসরি নির্ভর করবে না; বরং উভয়ই abstraction (যেমন interface)-এর ওপর নির্ভর করবে। উদাহরণস্বরূপ, একটি `OrderService` সরাসরি `MySQLDatabase` class-এর ওপর নির্ভর না করে একটি `Database` interface-এর ওপর নির্ভর করলে পরে সহজেই `PostgreSQL` বা mock database বসানো যায়। এতে code flexible, maintainable এবং unit-test friendly হয়।",
        "stars": 4,
        "difficulty": "Intermediate",
        "chapter": "Object-Oriented Programming (OOP)",
        "topic": "SOLID Principles",
        "source": "new",
        "original_kind": "new",
        "original_source_id": None,
        "merged_source_ids": [],
        "improved": False,
    },
    {
        "question": "What is the difference between Stateful and Stateless applications?",
        "answer": "Stateful application প্রতিটি client-এর আগের session তথ্য server-এর memory বা local storage-এ মনে রাখে, তাই একই user-কে পরের request-এও একই server-এ পাঠাতে হয় (sticky session)। অন্যদিকে Stateless application কোনো client state server-এ সংরক্ষণ করে না; প্রতিটি request-এ প্রয়োজনীয় সব তথ্য (যেমন JWT token) সাথে থাকে। ফলে Load Balancer-এর মাধ্যমে যেকোনো server-এ request পাঠানো যায় এবং horizontal scaling অনেক সহজ হয়।",
        "stars": 4,
        "difficulty": "Intermediate",
        "chapter": "Computer Networks",
        "topic": "System Architecture",
        "source": "new",
        "original_kind": "new",
        "original_source_id": None,
        "merged_source_ids": [],
        "improved": False,
    },
    {
        "question": "What is a System Call in an Operating System?",
        "answer": "System Call হলো এমন একটি programming interface, যার মাধ্যমে User Mode-এ চলা কোনো program Operating System-এর kernel-এর কাছে privileged service (যেমন file read/write, process creation, network socket) চায়। নিরাপত্তার কারণে user program সরাসরি hardware access করতে পারে না; তাই `read()`, `write()`, বা `fork()`-এর মতো system call-এর মাধ্যমে trap ঘটিয়ে Kernel Mode-এ কাজটি সম্পন্ন করা হয়। কাজ শেষে নিয়ন্ত্রণ আবার User Mode-এ ফিরে আসে।",
        "stars": 3,
        "difficulty": "Basic",
        "chapter": "Operating Systems",
        "topic": "Kernel & System Calls",
        "source": "new",
        "original_kind": "new",
        "original_source_id": None,
        "merged_source_ids": [],
        "improved": False,
    },
    {
        "question": "What is Short-Circuit Evaluation in programming?",
        "answer": "Short-circuit evaluation হলো এমন একটি optimization যেখানে logical operator (`&&` এবং `||`) ব্যবহারের সময় ফলাফল নিশ্চিত হয়ে গেলেই পরের expression আর evaluate করা হয় না। যেমন `A && B`-এ যদি `A` false হয় তবে `B` কখনোই চালানো হয় না; আর `A || B`-এ `A` true হলে `B` skip হয়। এটি null pointer error এড়াতে (যেমন `user && user.name`) এবং অপ্রয়োজনীয় function call বাঁচাতে খুব কাজে লাগে।",
        "stars": 3,
        "difficulty": "Basic",
        "chapter": "Programming Fundamentals",
        "topic": "Control Flow & Operators",
        "source": "new",
        "original_kind": "new",
        "original_source_id": None,
        "merged_source_ids": [],
        "improved": False,
    },
    {
        "question": "What is Consistent Hashing and why is it used in distributed systems?",
        "answer": "সাধারণ modulo hashing (`hash(key) % N`)-এ কোনো cache server যোগ বা বাদ পড়লে প্রায় সব key-এর mapping বদলে গিয়ে massive cache miss ঘটে। Consistent Hashing সব server ও key-কে একটি virtual hash ring-এর ওপর সাজিয়ে রাখে, ফলে একটি server যোগ বা বাদ পড়লে কেবল তার পাশের অল্প কিছু key-ই অন্য server-এ সরে যায়। এটি Redis cluster, CDN এবং distributed database-এ horizontal scaling সহজ করে।",
        "stars": 1,
        "difficulty": "Advanced",
        "chapter": "Advanced Concepts & Practical Technical Scenarios",
        "topic": "Distributed Systems",
        "source": "new",
        "original_kind": "new",
        "original_source_id": None,
        "merged_source_ids": [],
        "improved": False,
    },
    {
        "question": "What is the difference between Iteration and Recursion in programming?",
        "answer": "Iteration-এ `for` বা `while` loop ব্যবহার করে একটি কাজ বারবার করা হয় এবং এটি সাধারণত `O(1)` extra memory ব্যবহার করে। অন্যদিকে Recursion-এ একটি function নির্দিষ্ট base case না পাওয়া পর্যন্ত নিজেকেই বারবার call করে, ফলে প্রতিটি call call stack-এ নতুন frame তৈরি করে (`O(n)` space লাগতে পারে)। Tree বা graph traversal-এর মতো সমস্যায় recursion কোড পরিষ্কার রাখে, আর সাধারণ repetition-এ iteration বেশি memory-efficient।",
        "stars": 5,
        "difficulty": "Basic",
        "chapter": "Programming Fundamentals",
        "topic": "Recursion vs Iteration",
        "source": "new",
        "original_kind": "new",
        "original_source_id": None,
        "merged_source_ids": [],
        "improved": False,
    },
    {
        "question": "What is the difference between Method Overriding and Method Hiding in OOP?",
        "answer": "Method Overriding-এ child class parent-এর একটি instance (virtual/non-static) method-কে একই signature-এ নতুন করে define করে এবং runtime-এ actual object-এর ধরন অনুযায়ী method-টি চলে (runtime polymorphism)। অন্যদিকে Method Hiding ঘটে যখন child class parent-এর একটি `static` method-কে একই signature-এ আবার লেখে; এটি compile-time-এ object-এর বদলে reference type অনুযায়ী resolve হয়। তাই Java বা C#-এ static method সত্যিকারের override হয় না।",
        "stars": 3,
        "difficulty": "Intermediate",
        "chapter": "Object-Oriented Programming (OOP)",
        "topic": "Overriding vs Hiding",
        "source": "new",
        "original_kind": "new",
        "original_source_id": None,
        "merged_source_ids": [],
        "improved": False,
    },
]


def norm(s: str) -> str:
    s = s.lower()
    s = re.sub(r"[^a-z0-9\s]", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def main() -> None:
    existing_batches = [
        "batch_a_out.json",
        "batch_b_out.json",
        "batch_c_out.json",
        "batch_d_out.json",
    ]
    existing_items: list[dict] = []
    for fn in existing_batches:
        existing_items.extend(json.loads((PROC_DIR / fn).read_text(encoding="utf-8")))

    # Merge the 6 confirmed cross-batch/intra-batch duplicates
    by_oid = {it["original_source_id"]: it for it in existing_items}
    merged_extra_log = []
    removed_oids = set()
    for dup_oid, keep_oid in FINAL_DUP_MERGES.items():
        dup = by_oid[dup_oid]
        keep = by_oid[keep_oid]
        keep["merged_source_ids"] = list(dict.fromkeys(keep["merged_source_ids"] + dup["merged_source_ids"]))
        if len(dup["answer"]) > len(keep["answer"]):
            keep["answer"] = dup["answer"]
        removed_oids.add(dup_oid)
        merged_extra_log.append({
            "reason": "confirmed_duplicate_in_transformation",
            "removed_id": dup_oid,
            "kept_id": keep_oid,
            "q_en": dup["question"],
            "kept_q_en": keep["question"],
        })

    deduped_existing = [it for it in existing_items if it["original_source_id"] not in removed_oids]
    for it in deduped_existing:
        oid = it["original_source_id"]
        if oid in ENRICHED_ANSWERS:
            it["answer"] = ENRICHED_ANSWERS[oid]
            it["improved"] = True
    assert len(deduped_existing) == 396, f"Expected 396 unique existing, got {len(deduped_existing)}"

    # Load new_part1 + new_part2 (removing duplicate Offset vs Cursor Pagination from new_part2)
    new_p1 = json.loads((PROC_DIR / "new_part1.json").read_text(encoding="utf-8"))
    new_p2 = json.loads((PROC_DIR / "new_part2.json").read_text(encoding="utf-8"))
    new_p2_filtered = [
        x for x in new_p2
        if "offset pagination and cursor pagination" not in x["question"].lower()
    ]
    assert len(new_p2_filtered) == 47, f"Expected 47 after removing dup pagination, got {len(new_p2_filtered)}"

    new_items = new_p1 + new_p2_filtered + EXTRA_NEW_QUESTIONS
    assert len(new_items) == 104, f"Expected 104 new items, got {len(new_items)}"

    # Combine all 500
    combined = deduped_existing + new_items
    assert len(combined) == 500, f"Expected 500 total, got {len(combined)}"

    # Sort by Chapter Order -> Stars descending (5 -> 1) -> Difficulty (Basic -> Intermediate -> Advanced) -> Topic
    ch_rank = {name: idx for idx, name in enumerate(CHAPTER_ORDER)}
    for it in combined:
        assert it["chapter"] in ch_rank, f"Invalid chapter: {it['chapter']!r}"
        assert it["difficulty"] in DIFF_ORDER, f"Invalid difficulty: {it['difficulty']!r}"
        assert it["stars"] in (1, 2, 3, 4, 5), f"Invalid stars: {it['stars']!r}"

    combined.sort(
        key=lambda x: (
            ch_rank[x["chapter"]],
            -x["stars"],
            DIFF_ORDER[x["difficulty"]],
            x["topic"].lower(),
        )
    )

    # Assign sequential IDs Q001..Q500 and normalize clean schema
    master: list[dict] = []
    for idx, it in enumerate(combined, 1):
        master.append({
            "id": f"Q{idx:03d}",
            "question": it["question"].strip(),
            "answer": it["answer"].strip(),
            "stars": int(it["stars"]),
            "difficulty": it["difficulty"],
            "chapter": it["chapter"],
            "topic": it["topic"].strip(),
            "source": it["source"],
            "original_kind": it.get("original_kind", "new"),
            "original_source_id": it.get("original_source_id"),
            "merged_source_ids": it.get("merged_source_ids", []),
            "improved": bool(it.get("improved", False)),
        })

    # Comprehensive Automated Validation
    ids = [m["id"] for m in master]
    assert len(set(ids)) == 500, "Duplicate IDs found!"

    bn_re = re.compile(r"[\u0980-\u09ff]")
    for m in master:
        assert m["question"] and m["question"].endswith("?"), f"Bad question: {m['id']} {m['question']}"
        assert m["answer"] and bn_re.search(m["answer"]), f"Missing Bangla answer: {m['id']}"
        combined_txt = (m["question"] + " " + m["answer"]).lower()
        for fb in FORBIDDEN_LABELS:
            assert fb not in combined_txt, f"Forbidden label {fb!r} in {m['id']}"

    # Exact duplicate check across all 500
    seen_q = {}
    exact_dups = []
    for m in master:
        k = norm(m["question"])
        if k in seen_q:
            exact_dups.append((seen_q[k], m["id"], m["question"]))
        else:
            seen_q[k] = m["id"]
    assert not exact_dups, f"Exact duplicates found: {exact_dups}"

    # Verify all 491 original raw IDs are traced!
    orig_raw_ids = set()
    for fpath in (GUIDE_DIR / "source" / "original-content" / "raw_chapters").glob("*.json"):
        ch = json.loads(fpath.read_text(encoding="utf-8"))
        cn = ch["chapterNumber"]
        for s in ch["sections"]:
            for t in s["topics"]:
                for i, _ in enumerate(t.get("questions") or []):
                    orig_raw_ids.add(f"ch{cn}:{t['id']}:q{i+1}")
                for i, tr in enumerate(t.get("traps") or []):
                    orig_raw_ids.add(f"ch{cn}:{t['id']}:{tr.get('id', f't{i+1}')}")

    traced_ids = set()
    for m in master:
        for oid in m["merged_source_ids"]:
            traced_ids.add(oid)
    missing_trace = orig_raw_ids - traced_ids
    assert not missing_trace, f"Untraced original IDs ({len(missing_trace)}): {list(missing_trace)[:10]}"

    # Save master JSON and updated duplicate log
    out_json = OUT_DIR / "CSE-INTERVIEW-500.json"
    out_json.write_text(json.dumps(master, ensure_ascii=False, indent=2), encoding="utf-8")

    prev_dups = json.loads((PROC_DIR / "merged_duplicates.json").read_text(encoding="utf-8"))
    all_dups = prev_dups + merged_extra_log
    (PROC_DIR / "merged_duplicates_all.json").write_text(
        json.dumps(all_dups, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    # Print summary
    print(f"SUCCESS: Wrote {len(master)} validated unique questions -> {out_json}")
    print(f"Original raw IDs traced: {len(traced_ids)} / {len(orig_raw_ids)} (100% traceability)")
    print(f"Source breakdown: existing={sum(1 for m in master if m['source']=='existing')}, new={sum(1 for m in master if m['source']=='new')}")
    print(f"Existing original kind: questions={sum(1 for m in master if m['original_kind']=='question')}, traps_converted={sum(1 for m in master if m['original_kind']=='trap')}")
    print("Stars:", dict(sorted(Counter(m["stars"] for m in master).items(), reverse=True)))
    print("Difficulty:", dict(Counter(m["difficulty"] for m in master)))
    print("Chapters:")
    for ch in CHAPTER_ORDER:
        cnt = sum(1 for m in master if m["chapter"] == ch)
        print(f"  {ch:50s}: {cnt:3d}")


if __name__ == "__main__":
    main()
