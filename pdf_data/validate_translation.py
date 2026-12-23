#!/usr/bin/env python3
"""Validate a bilingual translated chapter JSON against its filtered English source."""

import json
import re
import sys
from pathlib import Path

BN_RE = re.compile(r"[\u0980-\u09ff]")


def has_bangla(text: str) -> bool:
    return bool(BN_RE.search(text or ""))


def validate_chapter(ch_num: int) -> bool:
    en_path = Path(f"pdf_data/chapters_en/chapter-{ch_num}.json")
    bn_path = Path(f"pdf_data/chapters_bn/chapter-{ch_num}.json")

    if not bn_path.exists():
        print(f"FAIL Ch {ch_num}: {bn_path} does not exist")
        return False

    en = json.loads(en_path.read_text(encoding="utf-8"))
    bn = json.loads(bn_path.read_text(encoding="utf-8"))

    errors: list[str] = []

    if en["chapterNumber"] != bn.get("chapterNumber"):
        errors.append("chapterNumber mismatch")

    en_secs = en.get("sections", [])
    bn_secs = bn.get("sections", [])
    if len(en_secs) != len(bn_secs):
        errors.append(f"section count mismatch: en={len(en_secs)} vs bn={len(bn_secs)}")
        print(f"FAIL Ch {ch_num}:", errors)
        return False

    prose_total = 0
    prose_with_bn = 0

    for es, bs in zip(en_secs, bn_secs):
        if es["id"] != bs.get("id"):
            errors.append(f"section id mismatch: {es['id']} vs {bs.get('id')}")
        etops = es.get("topics", [])
        btops = bs.get("topics", [])
        if len(etops) != len(btops):
            errors.append(f"sec {es['id']} topic count mismatch: {len(etops)} vs {len(btops)}")
            continue

        for et, bt in zip(etops, btops):
            tid = et["id"]
            if bt.get("id") != tid:
                errors.append(f"topic id mismatch: {tid} vs {bt.get('id')}")
            if bt.get("_star_rating") != et.get("_star_rating"):
                errors.append(f"topic {tid} _star_rating mismatch")
            if bt.get("flashcards"):
                errors.append(f"topic {tid} still contains flashcards!")

            # Check prose fields translated
            for field in ("explanation", "tldr"):
                if et.get(field):
                    prose_total += 1
                    if not bt.get(field):
                        errors.append(f"{tid}.{field} missing")
                    elif has_bangla(bt[field]):
                        prose_with_bn += 1

            # Check keyPoints count
            if len(et.get("keyPoints") or []) != len(bt.get("keyPoints") or []):
                errors.append(f"{tid}.keyPoints length mismatch")
            for kp in bt.get("keyPoints") or []:
                prose_total += 1
                if has_bangla(kp):
                    prose_with_bn += 1

            # Check examples count
            if len(et.get("examples") or []) != len(bt.get("examples") or []):
                errors.append(f"{tid}.examples length mismatch")

            # Check codeSnippets: code & language MUST be 100% byte-for-byte identical!
            ecodes = et.get("codeSnippets") or []
            bcodes = bt.get("codeSnippets") or []
            if len(ecodes) != len(bcodes):
                errors.append(f"{tid}.codeSnippets length mismatch")
            else:
                for idx, (ec, bc) in enumerate(zip(ecodes, bcodes)):
                    if ec.get("code") != bc.get("code"):
                        errors.append(f"{tid}.codeSnippets[{idx}].code WAS MODIFIED!")
                    if ec.get("language") != bc.get("language"):
                        errors.append(f"{tid}.codeSnippets[{idx}].language WAS MODIFIED!")

            # Check comparisons dimensions
            ecomps = et.get("comparisons") or []
            bcomps = bt.get("comparisons") or []
            if len(ecomps) != len(bcomps):
                errors.append(f"{tid}.comparisons length mismatch")
            else:
                for idx, (ec, bc) in enumerate(zip(ecomps, bcomps)):
                    if len(ec.get("headers", [])) != len(bc.get("headers", [])):
                        errors.append(f"{tid}.comparisons[{idx}].headers length mismatch")
                    if len(ec.get("rows", [])) != len(bc.get("rows", [])):
                        errors.append(f"{tid}.comparisons[{idx}].rows length mismatch")

            # Check traps
            etraps = et.get("traps") or []
            btraps = bt.get("traps") or []
            if len(etraps) != len(btraps):
                errors.append(f"{tid}.traps length mismatch")
            else:
                for idx, (etr, btr) in enumerate(zip(etraps, btraps)):
                    if etr.get("category") != btr.get("category"):
                        errors.append(f"{tid}.traps[{idx}].category modified")
                    prose_total += 1
                    if has_bangla(btr.get("explanation", "")):
                        prose_with_bn += 1

            # Check questions
            eqs = et.get("questions") or []
            bqs = bt.get("questions") or []
            if len(eqs) != len(bqs):
                errors.append(f"{tid}.questions length mismatch")
            else:
                for bq in bqs:
                    prose_total += 1
                    if has_bangla(bq.get("answer", "")):
                        prose_with_bn += 1

            # Check memoryMap
            emm = et.get("memoryMap")
            bmm = bt.get("memoryMap")
            if bool(emm) != bool(bmm):
                errors.append(f"{tid}.memoryMap presence mismatch")
            elif emm and bmm:
                if len(emm.get("nodes", [])) != len(bmm.get("nodes", [])):
                    errors.append(f"{tid}.memoryMap.nodes length mismatch")
                if emm.get("connections") != bmm.get("connections"):
                    errors.append(f"{tid}.memoryMap.connections modified")

    bn_ratio = (prose_with_bn / prose_total * 100) if prose_total else 100.0
    if bn_ratio < 85.0:
        errors.append(f"Low Bangla translation ratio: {bn_ratio:.1f}% ({prose_with_bn}/{prose_total})")

    if errors:
        print(f"FAIL Ch {ch_num} ({len(errors)} errors, Bangla ratio {bn_ratio:.1f}%):")
        for e in errors[:15]:
            print("  -", e)
        return False

    print(f"PASS Ch {ch_num}: 100% structure & code intact, Bangla coverage {bn_ratio:.1f}% ({prose_with_bn}/{prose_total})")
    return True


if __name__ == "__main__":
    nums = [int(a) for a in sys.argv[1:]] if len(sys.argv) > 1 else list(range(1, 13))
    ok = all(validate_chapter(n) for n in nums)
    sys.exit(0 if ok else 1)
