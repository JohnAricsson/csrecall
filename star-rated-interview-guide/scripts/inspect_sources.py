#!/usr/bin/env python3
"""Phase 1 & 2: Inspect source files, copy originals safely, and detect duplicates."""

import glob
import json
import os
import re
import shutil
from collections import defaultdict
from difflib import SequenceMatcher
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
GUIDE_DIR = ROOT / "star-rated-interview-guide"
ORIG_DIR = GUIDE_DIR / "source" / "original-content"
PROC_DIR = GUIDE_DIR / "source" / "processed-content"
OUT_DIR = GUIDE_DIR / "output"
REP_DIR = GUIDE_DIR / "reports"

for d in (ORIG_DIR / "raw_chapters", ORIG_DIR / "curated_en", ORIG_DIR / "curated_bn", PROC_DIR, OUT_DIR, REP_DIR):
    d.mkdir(parents=True, exist_ok=True)

# 1. Copy originals safely (never modify src/data/chapters/)
for src in glob.glob(str(ROOT / "src" / "data" / "chapters" / "*.json")):
    shutil.copy2(src, ORIG_DIR / "raw_chapters" / os.path.basename(src))
for src in glob.glob(str(ROOT / "pdf_data" / "chapters_en" / "*.json")):
    shutil.copy2(src, ORIG_DIR / "curated_en" / os.path.basename(src))
for src in glob.glob(str(ROOT / "pdf_data" / "chapters_bn" / "*.json")):
    shutil.copy2(src, ORIG_DIR / "curated_bn" / os.path.basename(src))

print("Copied original JSON files into star-rated-interview-guide/source/original-content/.")

# 2. Extract all 459 items pairing curated_en and curated_bn
items = []
for num in range(1, 13):
    en_ch = json.loads((ORIG_DIR / "curated_en" / f"chapter-{num}.json").read_text(encoding="utf-8"))
    bn_ch = json.loads((ORIG_DIR / "curated_bn" / f"chapter-{num}.json").read_text(encoding="utf-8"))

    for es, bs in zip(en_ch["sections"], bn_ch["sections"]):
        for et, bt in zip(es["topics"], bs["topics"]):
            rating = et.get("_star_rating", 3)
            for i, (eq, bq) in enumerate(zip(et.get("questions") or [], bt.get("questions") or [])):
                items.append({
                    "orig_ch": num,
                    "orig_ch_title": en_ch["title"],
                    "orig_sec": es["id"],
                    "orig_topic": et["id"],
                    "orig_topic_title": et["title"],
                    "orig_topic_stars": rating,
                    "kind": "question",
                    "orig_id": f"ch{num}:{et['id']}:q{i+1}",
                    "q_en": eq["question"].strip(),
                    "a_en": eq["answer"].strip(),
                    "q_bn": bq["question"].strip(),
                    "a_bn": bq["answer"].strip(),
                    "trap_cat": None,
                })
            for i, (etr, btr) in enumerate(zip(et.get("traps") or [], bt.get("traps") or [])):
                items.append({
                    "orig_ch": num,
                    "orig_ch_title": en_ch["title"],
                    "orig_sec": es["id"],
                    "orig_topic": et["id"],
                    "orig_topic_title": et["title"],
                    "orig_topic_stars": rating,
                    "kind": "trap",
                    "orig_id": f"ch{num}:{et['id']}:{etr.get('id', f't{i+1}')}",
                    "q_en": etr["statement"].strip(),
                    "a_en": etr["explanation"].strip(),
                    "q_bn": btr["statement"].strip(),
                    "a_bn": btr["explanation"].strip(),
                    "trap_cat": etr.get("category", ""),
                })

# Save raw extracted 459 items
(PROC_DIR / "extracted_459.json").write_text(
    json.dumps(items, ensure_ascii=False, indent=2), encoding="utf-8"
)
n_q = sum(1 for x in items if x["kind"] == "question")
n_t = sum(1 for x in items if x["kind"] == "trap")
print(f"Extracted {len(items)} items ({n_q} questions + {n_t} traps) -> extracted_459.json")

# 3. Check exact normalized duplicates
def norm(s: str) -> str:
    s = s.lower()
    s = re.sub(r"^q\d+[:.]\s*", "", s)
    s = re.sub(r"[^a-z0-9\s]", " ", s)
    return re.sub(r"\s+", " ", s).strip()

by_norm = defaultdict(list)
for it in items:
    by_norm[norm(it["q_en"])].append(it)

exact_dups = [v for v in by_norm.values() if len(v) > 1]
print(f"\n=== EXACT NORMALIZED DUPLICATES: {len(exact_dups)} groups ===")
for grp in exact_dups:
    print(f"  [{len(grp)}x] {grp[0]['q_en']!r}")
    for x in grp:
        print(f"       - {x['orig_id']} ({x['kind']}, ch{x['orig_ch']}, stars={x['orig_topic_stars']})")

# 4. Check near-duplicates (ratio >= 0.85)
near_dups = []
norms = [norm(it["q_en"]) for it in items]
for i in range(len(items)):
    for j in range(i + 1, len(items)):
        if norms[i] == norms[j]:
            continue
        if abs(len(norms[i]) - len(norms[j])) > 20:
            continue
        r = SequenceMatcher(None, norms[i], norms[j]).ratio()
        if r >= 0.85:
            near_dups.append((r, items[i], items[j]))

near_dups.sort(key=lambda x: -x[0])
print(f"\n=== NEAR DUPLICATES (sim >= 0.85): {len(near_dups)} pairs ===")
for r, a, b in near_dups[:40]:
    print(f"  [{r:.2f}] {a['orig_id']} ({a['kind']}): {a['q_en'][:75]!r}")
    print(f"         {b['orig_id']} ({b['kind']}): {b['q_en'][:75]!r}")

# Save duplicate audit
dup_report = {
    "total_extracted": len(items),
    "regular_questions": n_q,
    "traps": n_t,
    "exact_duplicate_groups": [
        [{"orig_id": x["orig_id"], "kind": x["kind"], "q_en": x["q_en"]} for x in grp]
        for grp in exact_dups
    ],
    "near_duplicate_pairs": [
        {"ratio": round(r, 3), "a_id": a["orig_id"], "a_q": a["q_en"], "b_id": b["orig_id"], "b_q": b["q_en"]}
        for r, a, b in near_dups
    ],
}
(PROC_DIR / "duplicate_audit.json").write_text(
    json.dumps(dup_report, ensure_ascii=False, indent=2), encoding="utf-8"
)
print(f"\nSaved duplicate_audit.json")
