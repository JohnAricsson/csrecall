#!/usr/bin/env python3
"""
Build the clean, deduplicated base of ALL unique question concepts from the
12 original source JSON files (491 Q&A + Traps entries), merging exact and
confirmed same-concept duplicates transparently while preserving every
single original source ID for SOURCE-MAPPING.md.

Also carries over existing verified Bangla-English translations from
pdf_data/chapters_bn/ wherever available, so we only need to translate the
newly recovered raw-only items and polish trap wording into natural questions.
"""

import glob
import json
import re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
ORIG_DIR = ROOT / "star-rated-interview-guide" / "source" / "original-content"
PROC_DIR = ROOT / "star-rated-interview-guide" / "source" / "processed-content"

# Confirmed same-concept near-duplicate merges: duplicate_orig_id -> canonical_orig_id
NEAR_DUP_MERGES: dict[str, str] = {
    # Ch 1
    "ch1:topic-14:q8": "ch1:topic-17:q1",       # Stack and Heap difference
    "ch1:topic-14:q9": "ch1:topic-18:q1",       # Pass by value vs reference
    "ch1:topic-16:trap-16-1": "ch1:topic-7:trap-7-1",  # Two/nested loops O(n^2)
    "ch1:topic-14:q10": "ch1:topic-20:q1",      # Shallow vs Deep copy
    "ch1:topic-14:q13": "ch1:topic-25:q1",      # Virtual Function
    "ch1:topic-14:q15": "ch1:topic-27:q1",      # Exception Handling
    # Ch 2
    "ch2:top-priority-queue:trap-heap-1": "ch2:top-priority-queue:q1",  # Heap fully sorted
    "ch2:top-tree-traversals:trap-trav-1": "ch2:top-tree-traversals:q1",  # Inorder sorted
    # Ch 3
    "ch3:topic-8:q3": "ch3:topic-6:trap-6-1",   # Merge Sort preferred for Linked Lists
    "ch3:topic-15:q3": "ch3:topic-13:trap-13-1",  # Dijkstra negative weights
    # Ch 4
    "ch4:top-what-is-html:trap-html-1": "ch4:top-what-is-html:q1",  # HTML programming language
    "ch4:top-html-structure:trap-head-visibility": "ch4:top-html-structure:q1",  # <head> visibility
    "ch4:top-block-vs-inline:trap-inline-to-block": "ch4:top-block-vs-inline:q1",  # inline to block
    "ch4:top-flexbox-core:trap-justify-content": "ch4:top-flexbox-core:q1",  # justify-content horizontal
    "ch4:top-flashcards-and-traps:trap-final-6": "ch4:top-flexbox-core:q1",  # justify-content horizontal
    "ch4:top-flashcards-and-traps:trap-final-9": "ch4:top-tailwind-fundamentals:trap-tailwind-inline",  # Tailwind inline CSS
    "ch4:top-flashcards-and-traps:trap-final-10": "ch4:top-responsive-essentials:trap-responsive-media-queries-only",  # Responsive only media queries
    # Ch 5
    "ch5:top-flashcards-and-traps:trap-hf-5": "ch5:topic-spread-operator:q1",  # Spread creates deep/shallow copy
    "ch5:topic-spread-operator:trap-spread-shallow": "ch5:topic-spread-operator:q1",  # Spread shallow copy
    "ch5:top-interview-qa:q3": "ch5:topic-async-await:trap-await-blocking",  # await block JS runtime
    "ch5:top-flashcards-and-traps:trap-hf-3": "ch5:topic-async-await:trap-await-blocking",  # await blocks JS completely
    "ch5:top-flashcards-and-traps:trap-hf-1": "ch5:top-interview-qa:q1",  # Arrow functions as object methods
    "ch5:top-flashcards-and-traps:trap-hf-7": "ch5:topic-equality:trap-equality",  # == vs ===
    # Ch 6
    "ch6:top-react-intro-spa:trap-react-framework": "ch6:top-react-intro-spa:q1",  # React is a framework
    "ch6:top-react-intro-spa:trap-spa-automatic": "ch6:top-react-intro-spa:q2",  # React automatic SPA
    "ch6:top-react-architectural-pillars:trap-vdom-update-one": "ch6:top-react-architectural-pillars:q3",  # React updates one DOM element
    # Ch 7
    "ch7:topic-16:trap-post-secure-by-default": "ch7:topic-9-1:trap-9-1",  # POST automatically secure
    # Ch 9
    "ch9:topic-flashcards-and-summary-os:trap-final-2": "ch9:topic-deadlocks-coffman:trap-cycle-deadlock",  # RAG cycle deadlock
    # Ch 11
    "ch11:topic-revision-flashcards:trap-gt-more-people": "ch11:topic-software-engineering-crisis:trap-2",  # Adding developers to late project
    # Ch 12
    "ch12:topic-dbms-interview-qa:q2": "ch12:top-sql-vs-nosql:q1",  # SQL vs NoSQL
    "ch12:top-sql-vs-nosql:trap-sql-nosql": "ch12:top-sql-vs-nosql:q2",  # NoSQL always better
    "ch12:topic-dbms-flashcards:trap-final-4": "ch12:top-sql-vs-nosql:q2",  # SQL cannot scale
    "ch12:topic-dbms-interview-qa:q17": "ch12:top-relationships:q1",  # Many-to-Many
    "ch12:topic-dbms-interview-qa:q14": "ch12:top-indexing:q2",  # Why not index every column
    "ch12:topic-dbms-flashcards:trap-final-3": "ch12:top-indexing:trap-index",  # More indexes always faster
    "ch12:topic-dbms-flashcards:trap-final-2": "ch12:top-groupby-having:trap-where-having",  # WHERE vs HAVING
    "ch12:topic-dbms-flashcards:trap-final-1": "ch12:top-null:q1",  # NULL means zero
}

# Also check cross-chapter exact/near duplicates
CROSS_CH_MERGES: dict[str, str] = {
    "ch6:top-express-routing-middleware:q1": "ch7:topic-14:q8",  # GET vs POST (keep richer context? Actually distinct: express routes vs HTTP methods — let's inspect below, keep separate if distinct)
}

def norm(s: str) -> str:
    s = s.lower()
    s = re.sub(r"^q\d+[:.]\s*", "", s)
    s = re.sub(r"[^a-z0-9\s]", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def load_bn_lookup() -> dict[str, tuple[str, str]]:
    """Build orig_id -> (q_bn, a_bn) lookup from existing curated_bn files."""
    lookup: dict[str, tuple[str, str]] = {}
    for num in range(1, 13):
        en_ch = json.loads((ORIG_DIR / "curated_en" / f"chapter-{num}.json").read_text(encoding="utf-8"))
        bn_ch = json.loads((ORIG_DIR / "curated_bn" / f"chapter-{num}.json").read_text(encoding="utf-8"))
        for es, bs in zip(en_ch["sections"], bn_ch["sections"]):
            for et, bt in zip(es["topics"], bs["topics"]):
                for i, bq in enumerate(bt.get("questions") or []):
                    oid = f"ch{num}:{et['id']}:q{i+1}"
                    lookup[oid] = (bq["question"].strip(), bq["answer"].strip())
                for i, (etr, btr) in enumerate(zip(et.get("traps") or [], bt.get("traps") or [])):
                    oid = f"ch{num}:{et['id']}:{etr.get('id', f't{i+1}')}"
                    lookup[oid] = (btr["statement"].strip(), btr["explanation"].strip())
    return lookup


def main() -> None:
    bn_lookup = load_bn_lookup()

    raw_files = sorted(glob.glob(str(ORIG_DIR / "raw_chapters" / "*.json")))
    raw_chapters = sorted(
        [json.load(open(f, encoding="utf-8")) for f in raw_files],
        key=lambda c: c["chapterNumber"],
    )

    all_raw = []
    for ch in raw_chapters:
        cn = ch["chapterNumber"]
        for s in ch["sections"]:
            for t in s["topics"]:
                for i, q in enumerate(t.get("questions") or []):
                    oid = f"ch{cn}:{t['id']}:q{i+1}"
                    q_bn, a_bn = bn_lookup.get(oid, ("", ""))
                    all_raw.append({
                        "orig_id": oid,
                        "orig_ch": cn,
                        "orig_topic": t["id"],
                        "orig_topic_title": t["title"],
                        "kind": "question",
                        "q_en": q["question"].strip(),
                        "a_en": q["answer"].strip(),
                        "q_bn": q_bn,
                        "a_bn": a_bn,
                        "trap_cat": None,
                    })
                for i, tr in enumerate(t.get("traps") or []):
                    oid = f"ch{cn}:{t['id']}:{tr.get('id', f't{i+1}')}"
                    q_bn, a_bn = bn_lookup.get(oid, ("", ""))
                    all_raw.append({
                        "orig_id": oid,
                        "orig_ch": cn,
                        "orig_topic": t["id"],
                        "orig_topic_title": t["title"],
                        "kind": "trap",
                        "q_en": tr["statement"].strip(),
                        "a_en": tr["explanation"].strip(),
                        "q_bn": q_bn,
                        "a_bn": a_bn,
                        "trap_cat": tr.get("category", ""),
                    })

    # Step 1: exact normalized dedup
    by_norm: dict[str, dict] = {}
    canonical_items: list[dict] = []
    merged_log: list[dict] = []

    for it in all_raw:
        k = norm(it["q_en"])
        if k in by_norm:
            canon = by_norm[k]
            canon["merged_ids"].append(it["orig_id"])
            # Keep richer answer if duplicate has longer answer
            if len(it["a_en"]) > len(canon["a_en"]):
                canon["a_en"] = it["a_en"]
                if it["a_bn"]:
                    canon["a_bn"] = it["a_bn"]
            elif not canon["a_bn"] and it["a_bn"]:
                canon["a_bn"] = it["a_bn"]
            merged_log.append({
                "reason": "exact_duplicate",
                "removed_id": it["orig_id"],
                "kept_id": canon["orig_id"],
                "q_en": it["q_en"],
            })
        else:
            it_copy = dict(it)
            it_copy["merged_ids"] = [it["orig_id"]]
            by_norm[k] = it_copy
            canonical_items.append(it_copy)

    # Step 2: confirmed same-concept near-duplicate merges
    by_oid = {it["orig_id"]: it for it in canonical_items}
    to_remove = set()
    for dup_id, keep_id in NEAR_DUP_MERGES.items():
        if dup_id in by_oid and keep_id in by_oid and dup_id != keep_id:
            dup = by_oid[dup_id]
            keep = by_oid[keep_id]
            keep["merged_ids"].extend(dup["merged_ids"])
            if len(dup["a_en"]) > len(keep["a_en"]):
                keep["a_en"] = dup["a_en"]
                if dup["a_bn"]:
                    keep["a_bn"] = dup["a_bn"]
            elif not keep["a_bn"] and dup["a_bn"]:
                keep["a_bn"] = dup["a_bn"]
            to_remove.add(dup_id)
            merged_log.append({
                "reason": "same_concept_near_duplicate",
                "removed_id": dup_id,
                "kept_id": keep_id,
                "q_en": dup["q_en"],
                "kept_q_en": keep["q_en"],
            })

    final_existing = [it for it in canonical_items if it["orig_id"] not in to_remove]

    # Count how many still need Bangla translation
    need_bn = [it for it in final_existing if not it["a_bn"]]
    print(f"Total raw entries (src/data/chapters): {len(all_raw)}")
    print(f"Exact duplicates merged: {sum(1 for m in merged_log if m['reason']=='exact_duplicate')}")
    print(f"Same-concept near-duplicates merged: {sum(1 for m in merged_log if m['reason']=='same_concept_near_duplicate')}")
    print(f"Final unique existing concepts: {len(final_existing)}")
    print(f"Missing Bangla answers to translate: {len(need_bn)}")
    print(f"Genuinely new questions needed to reach EXACTLY 500: {500 - len(final_existing)}")

    # Print per-chapter breakdown
    by_ch = defaultdict(int)
    for it in final_existing:
        by_ch[it["orig_ch"]] += 1
    print("\nUnique existing by original chapter:")
    for c in range(1, 13):
        print(f"  Ch {c:2d}: {by_ch[c]:3d}")

    (PROC_DIR / "unique_existing.json").write_text(
        json.dumps(final_existing, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    (PROC_DIR / "merged_duplicates.json").write_text(
        json.dumps(merged_log, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"\nSaved unique_existing.json and merged_duplicates.json")


if __name__ == "__main__":
    main()
