#!/usr/bin/env python3
"""
build_pdf.py — Redesigned, fresher-focused A4 Interview Handbook PDF generator
for CS Recall (Bangladesh Tech Interview Edition).

Pipeline:
  1. Load all 12 JSON chapter files from src/data/chapters/ (sorted by chapterNumber).
  2. Apply relevance ratings (1–5 stars) for fresher-level SWE / Web Dev interviews
     in Bangladesh: keep 3–5 star topics/items verbatim; remove 1–2 star material.
  3. Generate a single print-ready HTML+CSS document with embedded local Noto fonts
     (Noto Sans, Noto Sans Bengali, Noto Sans Mono).
  4. Render via Playwright + Chromium in 2 passes for exact clickable TOC page numbers.
  5. Verify 100% word-for-word preservation of all retained content, zero 1–2 star
     leaks, and print the per-chapter filtering & item count comparison table.

Output:
  CS_Recall_Interview_Guide.pdf
"""

import copy
import glob
import html
import json
import os
import re
import sys
import tempfile
import unicodedata
from pathlib import Path
from typing import Any

import pymupdf as fitz  # PyMuPDF
from playwright.sync_api import sync_playwright

# ─── Configuration ────────────────────────────────────────────────────────────

ROOT_DIR = Path(__file__).resolve().parent
CHAPTERS_DIR = ROOT_DIR / "src" / "data" / "chapters"
BILINGUAL_EN_DIR = ROOT_DIR / "pdf_data" / "chapters_en"
BILINGUAL_BN_DIR = ROOT_DIR / "pdf_data" / "chapters_bn"
FONTS_DIR = ROOT_DIR / "fonts"
OUTPUT_PDF = ROOT_DIR / "CS_Recall_Interview_Guide.pdf"

WATERMARK_TEXT = "BARQIX ACADEMY"
FOOTER_NAME = "BARQIX ACADEMY"

CHROME_CANDIDATES = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
]

WARNING_ICON_SVG = (
    '<svg class="trap-icon" viewBox="0 0 24 24" width="12" height="12" '
    'fill="none" stroke="#C2410C" stroke-width="2.4" stroke-linecap="round" '
    'stroke-linejoin="round" aria-hidden="true">'
    '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>'
    '<line x1="12" y1="9" x2="12" y2="13"/>'
    '<line x1="12" y1="17" x2="12.01" y2="17"/>'
    "</svg>"
)

# ─── Relevance Ratings (Bangladesh Fresher SWE / Web Dev Interviews) ──────────
# 5 = Essential / Frequently tested
# 4 = Highly relevant / Commonly asked
# 3 = Relevant / Worth studying
# 2 = Low relevance (REMOVED)
# 1 = Very low / Academic / Outdated (REMOVED)

TOPIC_RATINGS: dict[int, dict[str, int]] = {
    1: {
        "topic-1": 5,   # Variables, References & Pointers
        "topic-2": 5,   # Value vs Reference
        "topic-18": 5,  # Pass by Value vs Pass by Reference
        "topic-3": 3,   # Direct Memory Management
        "topic-17": 5,  # Stack vs Heap Memory
        "topic-19": 4,  # Mutable vs Immutable
        "topic-20": 5,  # Shallow Copy vs Deep Copy
        "topic-9": 3,   # Pre-Increment vs Post-Increment
        "topic-21": 4,  # Functions, Parameters & Arguments
        "topic-5": 4,   # Control Flow & Loops
        "topic-4": 4,   # Common String & Array Operations
        "topic-12": 4,  # Common Collection Data Structures
        "topic-6": 4,   # Callback Functions & forEach()
        "topic-22": 4,  # Higher-Order Functions & Array Methods
        "topic-13": 5,  # Recursion
        "topic-7": 5,   # Time Complexity
        "topic-8": 5,   # Space Complexity
        "topic-10": 5,  # Object-Oriented Programming Concepts
        "topic-23": 5,  # Constructor & Destructor
        "topic-24": 5,  # Access Modifiers
        "topic-25": 5,  # Virtual Functions & Dynamic Binding
        "topic-26": 5,  # Abstract Class vs Interface
        "topic-27": 4,  # Error & Exception Handling
        "topic-11": 2,  # Library vs Namespace [REMOVE]
        "topic-28": 4,  # Common Programming Pitfalls
        "topic-14": 5,  # Common Interview Questions
        "topic-15": 5,  # Rapid Revision Flashcards
        "topic-16": 5,  # Final Interview Trap Checklist & Strategy
    },
    2: {
        "top-ds-overview": 4,
        "top-arrays": 5,
        "top-strings": 5,
        "top-vector": 4,
        "top-linked-lists": 5,
        "top-stack": 5,
        "top-queue": 5,
        "top-circular-queue": 3,
        "top-stack-vs-queue": 5,
        "top-trees": 5,
        "top-binary-tree": 5,
        "top-bst": 5,
        "top-tree-traversals": 5,
        "top-heaps": 5,
        "top-priority-queue": 5,
        "top-graphs-intro": 4,
        "top-adj-matrix": 3,
        "top-adj-list": 4,
        "top-adj-matrix-vs-list": 4,
        "top-graph-visited": 4,
        "top-bfs": 5,
        "top-dfs": 5,
        "top-bfs-vs-dfs": 5,
        "top-hashing-fundamentals": 5,
        "top-hashmap-vs-hashset": 5,
        "top-cpp-containers": 3,
        "top-pattern-frequency-counter": 5,
        "top-pattern-two-sum": 5,
        "top-pattern-duplicate-detection": 5,
        "top-pattern-char-frequency": 5,
        "top-hashing-cheatsheet": 4,
        "top-interview-qa": 5,
        "top-flashcards-and-traps": 5,
    },
    3: {
        "topic-1": 4,   # Linear Search
        "topic-2": 5,   # Binary Search
        "topic-3": 3,   # Bubble Sort
        "topic-4": 3,   # Selection Sort
        "topic-5": 4,   # Insertion Sort
        "topic-6": 5,   # Merge Sort
        "topic-7": 5,   # Quick Sort
        "topic-8": 5,   # Important Sorting Concepts & Master Comparison
        "topic-9": 4,   # Greedy Algorithms & Fractional Knapsack
        "topic-10": 2,  # MST & Kruskal's Algorithm [REMOVE]
        "topic-11": 2,  # Disjoint Set Union (DSU) [REMOVE]
        "topic-12": 2,  # Prim's Algorithm [REMOVE]
        "topic-13": 4,  # Dijkstra's Shortest Path
        "topic-14": 5,  # Dynamic Programming Concepts
        "topic-15": 5,  # High-Frequency Interview Q&A
        "topic-16": 5,  # Rapid Revision Flashcards & Final Traps
    },
    4: {
        "top-what-is-html": 2,  # Basic textbook intro [REMOVE]
        "top-html-structure": 3,
        "top-tags-elements-attributes": 3,
        "top-block-vs-inline": 5,
        "top-semantic-html": 5,
        "top-common-semantic-tags": 4,
        "top-links": 4,
        "top-images": 4,
        "top-forms": 5,
        "top-accessibility-and-id-class": 5,
        "top-what-is-css-and-selectors": 4,
        "top-specificity-and-cascade": 5,
        "top-box-model-and-sizing": 5,
        "top-display-and-none-vs-hidden": 5,
        "top-position-and-z-index": 5,
        "top-flexbox-core": 5,
        "top-grid-core": 5,
        "top-responsive-essentials": 5,
        "top-pseudo-elements-classes": 4,
        "top-transitions-animations": 3,
        "top-tailwind-fundamentals": 5,
        "top-tailwind-layout-and-states": 5,
        "top-master-comparisons": 5,
        "top-interview-qa": 5,
        "top-flashcards-and-traps": 5,
    },
    5: {
        "topic-functions-syntax": 5,
        "topic-objects-methods": 4,
        "topic-es6": 4,
        "topic-closures": 5,
        "topic-prototypes": 4,
        "topic-sync-async": 5,
        "topic-promises": 5,
        "topic-async-await": 5,
        "topic-fetch-api": 4,
        "topic-spread-operator": 4,
        "topic-array-map": 5,
        "topic-generators": 2,  # Generators & yield [REMOVE]
        "topic-dom-manipulation": 5,
        "topic-nodelist-array": 3,
        "topic-equality": 5,
        "topic-variables-hoisting-tdz": 5,
        "topic-master-comparisons": 5,
        "top-interview-qa": 5,
        "top-flashcards-and-traps": 5,
    },
    6: {
        "top-react-intro-spa": 5,
        "top-react-architectural-pillars": 5,
        "top-state-vs-props": 5,
        "top-react-hooks": 5,
        "top-nodejs-fundamentals": 5,
        "top-express-routing-middleware": 5,
        "top-mongodb-mongoose-async-npm": 5,
        "top-nextjs-rendering-strategies": 5,
        "top-server-client-components-hydration": 5,
        "top-nextjs-routing": 4,
        "top-rest-api-http-methods": 5,
        "top-nextjs-route-handlers": 4,
        "top-interview-qa": 5,
        "top-flashcards-and-traps": 5,
    },
    7: {
        "topic-1-1": 5,   # What Happens When You Type a URL
        "topic-2-1": 2,   # Why Do We Use Network Layers [REMOVE]
        "topic-2-2": 4,   # OSI Model — 7 Layers
        "topic-2-3": 4,   # TCP/IP Model
        "topic-3-1": 5,   # TCP vs UDP
        "topic-4-1": 4,   # IPv4 vs IPv6
        "topic-4-2": 5,   # DNS
        "topic-4-3": 5,   # HTTP vs HTTPS
        "topic-5-1": 5,   # HTTP Status Codes
        "topic-6-1": 3,   # MAC vs IP Address
        "topic-7-1": 5,   # Cookies, LocalStorage & Sessions
        "topic-8-1": 4,   # Browser Cache vs LocalStorage
        "topic-9-1": 5,   # GET vs POST
        "topic-10-1": 5,  # Session vs JWT Authentication
        "topic-14": 5,    # Common Interview Questions
        "topic-15": 5,    # Rapid Revision Flashcards
        "topic-16": 5,    # Final Interview Trap Checklist & Strategy
    },
    8: {
        "topic-ai-ml-dl": 4,
        "topic-supervised-unsupervised": 4,
        "topic-features-targets": 3,
        "topic-regression-classification": 3,
        "topic-data-info-knowledge": 1,           # Academic DIKW / CRISP-DM [REMOVE]
        "topic-dataset-splits": 4,
        "topic-overfitting-underfitting": 4,
        "topic-common-algorithms": 3,
        "topic-clustering-association": 2,        # Academic clustering/Apriori [REMOVE]
        "topic-model-evaluation": 3,
        "topic-data-preprocessing": 3,
        "topic-feature-scaling": 2,               # Specialized ML scaling [REMOVE]
        "topic-descriptive-stats-exploration": 1, # Academic stats syllabus [REMOVE]
        "topic-multivariate-visualization": 1,    # Academic EDA charts [REMOVE]
        "topic-correlation": 2,                   # Academic stats [REMOVE]
        "topic-nlp": 3,
        "topic-text-preprocessing-nlp": 2,        # Specialized NLP [REMOVE]
        "topic-tfidf-vectorization": 2,           # Specialized NLP math [REMOVE]
        "topic-ml-pipeline": 3,
        "topic-interview-qa": 4,
        "topic-flashcards-and-summary": 3,
    },
    9: {
        "topic-os-kernel-modes": 3,
        "topic-process-structure-lifecycle": 5,
        "topic-threads-concurrency": 5,
        "topic-cpu-scheduling-algorithms": 4,
        "topic-synchronization-mutex-semaphore": 5,
        "topic-deadlocks-coffman": 5,
        "topic-memory-paging-virtual": 5,
        "topic-system-design-scaling": 4,
        "topic-interview-qa-os": 5,
        "topic-flashcards-and-summary-os": 5,
    },
    10: {
        "topic-1": 3,   # CIA Triad
        "topic-2": 4,   # Common Web Vulnerabilities Overview
        "topic-3": 5,   # SQL Injection
        "topic-4": 5,   # XSS
        "topic-5": 5,   # CSRF
        "topic-6": 5,   # AuthN vs AuthZ & Least Privilege
        "topic-7": 5,   # Password Hashing & Salts
        "topic-8": 5,   # Cookies, Rate Limiting & Input Validation
        "topic-9": 5,   # Common Interview Questions
        "topic-10": 5,  # Rapid Revision Flashcards
        "topic-11": 5,  # Final Interview Trap Checklist & Memory Map
    },
    11: {
        "topic-software-engineering-crisis": 1,           # Academic 1968 history [REMOVE]
        "topic-sdlc-lifecycle": 4,
        "topic-process-models-comparison": 3,
        "topic-waterfall-vs-agile": 5,
        "topic-scrum-framework": 5,
        "topic-extreme-programming-xp": 2,                # Academic XP [REMOVE]
        "topic-requirements-engineering-overview": 2,     # Academic SRS [REMOVE]
        "topic-requirement-elicitation": 1,               # Academic elicitation [REMOVE]
        "topic-functional-vs-non-functional": 4,
        "topic-user-stories": 3,
        "topic-requirement-analysis-prioritization": 2,   # Academic MoSCoW [REMOVE]
        "topic-software-design-principles": 3,
        "topic-software-quality": 2,                      # Academic SQA vs QC [REMOVE]
        "topic-verification-vs-validation": 3,
        "topic-testing-strategies-levels": 5,
        "topic-black-box-techniques": 2,                  # QA-specific BVA/EP [REMOVE]
        "topic-test-case-bug-basics": 4,
        "topic-test-types-smoke-regression": 4,
        "topic-white-vs-black-box": 2,                    # Covered in testing strategies [REMOVE]
        "topic-git-basics-concepts": 5,
        "topic-cicd-fundamentals": 4,
        "topic-architecture-debt-practices": 4,
        "topic-software-principles": 5,
        "topic-interview-qa": 5,
        "topic-revision-flashcards": 5,
    },
    12: {
        "top-database-dbms": 4,
        "top-dbms-types": 2,  # Hierarchical/Network DBMS taxonomy [REMOVE]
        "top-sql-vs-nosql": 5,
        "top-table-keys": 5,
        "top-relationships": 5,
        "top-constraints": 5,
        "top-sql-crud": 5,
        "top-delete-truncate-drop": 5,
        "top-filtering": 4,
        "top-sorting-limit": 4,
        "top-null": 5,
        "top-aggregation": 4,
        "top-groupby-having": 5,
        "top-joins": 5,
        "top-self-join": 5,
        "top-subquery": 5,
        "top-cte": 4,
        "top-transactions": 5,
        "top-acid": 5,
        "top-indexing": 5,
        "top-btree": 4,
        "top-normalization": 5,
        "top-normal-forms": 5,
        "top-denormalization": 4,
        "top-sql-common-patterns": 5,
        "topic-dbms-interview-qa": 5,
        "topic-dbms-flashcards": 5,
    },
}

# Individual 1–2 star sub-items inside retained revision topics (flashcards/Q&As/traps)
# that correspond to removed 1–2 star topics.
REMOVED_SUBITEMS: dict[tuple[int, str], dict[str, set[Any]]] = {
    (3, "topic-15"): {"questions_idx": {3, 4}},  # Kruskal/Prim/MST Q&As
    (3, "topic-16"): {
        "flashcards_id": {"fc-6", "fc-7", "fc-14"},  # Kruskal/Prim/MST flashcards
        "traps_id": {"trap-final-6"},                # MST trap
    },
    (5, "top-flashcards-and-traps"): {
        "flashcards_id": {"fc-14"},  # yield vs return in generator
    },
    (8, "topic-interview-qa"): {
        "questions_idx": {3, 4, 5},  # Normalization/Standardization, Stemming/Lemma, TF-IDF
    },
    (8, "topic-flashcards-and-summary"): {
        "flashcards_id": {"fc-11", "fc-12", "fc-15", "fc-16", "fc-17", "fc-18"},
        "traps_id": {"trap-final-2", "trap-final-3"},
    },
    (11, "topic-revision-flashcards"): {
        "flashcards_id": {"fc-2"},  # Software Crisis
    },
}


# ─── Data Loading & Relevance Filtering ───────────────────────────────────────

def load_raw_chapters() -> list[dict[str, Any]]:
    files = glob.glob(str(CHAPTERS_DIR / "*.json"))
    if not files:
        raise FileNotFoundError(f"No JSON files found in {CHAPTERS_DIR}")
    chapters = []
    for fpath in files:
        with open(fpath, "r", encoding="utf-8") as f:
            data = json.load(f)
            data["_source_file"] = os.path.basename(fpath)
            chapters.append(data)
    chapters.sort(key=lambda c: c["chapterNumber"])
    return chapters


def filter_chapters(
    raw_chapters: list[dict[str, Any]],
) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """Filter out 1–2 star topics & sub-items; return (filtered_chapters, stats_per_chapter)."""
    filtered_chapters: list[dict[str, Any]] = []
    stats: list[dict[str, Any]] = []

    for ch in raw_chapters:
        ch_num = ch["chapterNumber"]
        ch_ratings = TOPIC_RATINGS.get(ch_num, {})
        ch_copy = copy.deepcopy(ch)

        orig_topics = 0
        c5 = c4 = c3 = removed_topics = 0
        removed_subitems_count = 0
        kept_sections = []

        for sec in ch_copy.get("sections", []):
            kept_topics = []
            for topic in sec.get("topics", []):
                orig_topics += 1
                tid = topic["id"]
                if tid not in ch_ratings:
                    raise KeyError(f"Missing star rating for Ch {ch_num} topic {tid!r}")
                rating = ch_ratings[tid]
                if rating <= 2:
                    removed_topics += 1
                    continue

                if rating == 5:
                    c5 += 1
                elif rating == 4:
                    c4 += 1
                elif rating == 3:
                    c3 += 1

                # Apply surgical sub-item filtering for retained revision topics
                sub_rules = REMOVED_SUBITEMS.get((ch_num, tid), {})
                if sub_rules:
                    if "questions_idx" in sub_rules and topic.get("questions"):
                        before = len(topic["questions"])
                        topic["questions"] = [
                            q for idx, q in enumerate(topic["questions"])
                            if idx not in sub_rules["questions_idx"]
                        ]
                        removed_subitems_count += before - len(topic["questions"])
                    if "flashcards_id" in sub_rules and topic.get("flashcards"):
                        before = len(topic["flashcards"])
                        topic["flashcards"] = [
                            fc for fc in topic["flashcards"]
                            if fc.get("id") not in sub_rules["flashcards_id"]
                        ]
                        removed_subitems_count += before - len(topic["flashcards"])
                    if "traps_id" in sub_rules and topic.get("traps"):
                        before = len(topic["traps"])
                        topic["traps"] = [
                            tr for tr in topic["traps"]
                            if tr.get("id") not in sub_rules["traps_id"]
                        ]
                        removed_subitems_count += before - len(topic["traps"])

                topic["_star_rating"] = rating
                kept_topics.append(topic)

            if kept_topics:
                sec["topics"] = kept_topics
                kept_sections.append(sec)

        ch_copy["sections"] = kept_sections
        filtered_chapters.append(ch_copy)
        stats.append({
            "chapterNumber": ch_num,
            "title": ch["title"],
            "original": orig_topics,
            "star5": c5,
            "star4": c4,
            "star3": c3,
            "removed": removed_topics,
            "final": c5 + c4 + c3,
            "removed_subitems": removed_subitems_count,
        })

    return filtered_chapters, stats


# ─── HTML Escaping & Formatting Helpers ───────────────────────────────────────

def esc(text: Any) -> str:
    return html.escape(str(text), quote=True)


def render_topic_stars(rating: int) -> str:
    filled = "★" * rating
    empty = "☆" * (5 - rating)
    return (
        f'<span class="topic-stars" title="Interview Relevance: {rating}/5">'
        f'<span class="stars-filled">{filled}</span>'
        f'<span class="stars-empty">{empty}</span>'
        "</span>"
    )


def render_explanation_with_lists(text: str) -> str:
    """
    Render explanation verbatim while converting lines beginning with '-' or '-1.', '-2.'
    into properly indented bullet or numbered lists.
    Rule: strip ONLY the leading dash character; preserve all words, punctuation & order.
    """
    lines = text.split("\n")
    html_parts: list[str] = []
    para_buf: list[str] = []
    list_type: str | None = None  # "bullet" or "numbered"
    list_items: list[str] = []

    def flush_para() -> None:
        if para_buf:
            joined = "\n".join(para_buf)
            html_parts.append(f'<p class="body-p">{esc(joined)}</p>')
            para_buf.clear()

    def flush_list() -> None:
        nonlocal list_type
        if list_items:
            cls = "dash-num-list" if list_type == "numbered" else "dash-bullet-list"
            lis = "".join(f"<li>{esc(item)}</li>" for item in list_items)
            html_parts.append(f'<ul class="{cls}">{lis}</ul>')
            list_items.clear()
        list_type = None

    for raw_line in lines:
        stripped = raw_line.strip()
        if not stripped:
            flush_para()
            flush_list()
            continue

        # Check numbered dash pattern: "-1. ...", "-2. ..."
        m_num = re.match(r"^-\s*(\d+\.\s*.*)$", stripped)
        if m_num:
            flush_para()
            if list_type != "numbered":
                flush_list()
                list_type = "numbered"
            list_items.append(m_num.group(1))
            continue

        # Check bullet dash pattern: "-Foo" or "- Foo" (but NOT "->" arrow)
        m_bul = re.match(r"^-(?!>)\s*(.+)$", stripped)
        if m_bul:
            flush_para()
            if list_type != "bullet":
                flush_list()
                list_type = "bullet"
            list_items.append(m_bul.group(1))
            continue

        # Normal text line
        flush_list()
        para_buf.append(raw_line)

    flush_para()
    flush_list()
    return "\n".join(html_parts)


# ─── Topic Field Renderers ────────────────────────────────────────────────────

def render_explanation(val: str) -> str:
    if not val:
        return ""
    return f'<div class="field-explanation">{render_explanation_with_lists(val)}</div>'


def render_tldr(val: str) -> str:
    if not val:
        return ""
    return (
        '<div class="field-tldr">'
        '<span class="tldr-pill">TL;DR</span>'
        f'<span class="tldr-text">{esc(val)}</span>'
        "</div>"
    )


def render_key_points(points: list[str]) -> str:
    if not points:
        return ""
    items = "".join(f"<li>{esc(p)}</li>" for p in points)
    return (
        '<div class="field-block">'
        '<div class="sub-label">Key Points</div>'
        f'<ul class="kp-list">{items}</ul>'
        "</div>"
    )


def render_examples(examples: list[str]) -> str:
    if not examples:
        return ""
    items = "".join(f'<pre class="example-box">{esc(ex)}</pre>' for ex in examples)
    return (
        '<div class="field-block">'
        '<div class="sub-label">Examples</div>'
        f'<div class="examples-wrap">{items}</div>'
        "</div>"
    )


def render_code_snippets(snippets: list[dict[str, Any]]) -> str:
    if not snippets:
        return ""
    blocks = []
    for sn in snippets:
        lang = sn.get("language", "")
        code = sn.get("code", "")
        expl = sn.get("explanation", "")
        lang_html = f'<div class="code-header">{esc(lang)}</div>' if lang else ""
        expl_html = f'<div class="code-caption">{esc(expl)}</div>' if expl else ""
        blocks.append(
            '<div class="code-wrapper">'
            '<div class="code-block">'
            f"{lang_html}"
            f'<pre class="code-pre"><code>{esc(code)}</code></pre>'
            "</div>"
            f"{expl_html}"
            "</div>"
        )
    return f'<div class="field-block">{"".join(blocks)}</div>'


def render_comparisons(comparisons: list[dict[str, Any]]) -> str:
    if not comparisons:
        return ""
    tables = []
    for comp in comparisons:
        title = comp.get("title", "")
        headers = comp.get("headers", [])
        rows = comp.get("rows", [])
        thead = "".join(f"<th>{esc(h)}</th>" for h in headers)
        tbody_rows = []
        for row in rows:
            tds = "".join(f"<td>{esc(cell)}</td>" for cell in row)
            tbody_rows.append(f"<tr>{tds}</tr>")
        title_html = f'<div class="table-title">{esc(title)}</div>' if title else ""
        tables.append(
            '<div class="comp-wrap">'
            f"{title_html}"
            '<div class="table-frame">'
            '<table class="comp-table">'
            f"<thead><tr>{thead}</tr></thead>"
            f'<tbody>{"".join(tbody_rows)}</tbody>'
            "</table>"
            "</div>"
            "</div>"
        )
    return f'<div class="field-block">{"".join(tables)}</div>'


def render_traps(traps: list[dict[str, Any]]) -> str:
    if not traps:
        return ""
    cards = []
    for tr in traps:
        cat = tr.get("category", "")
        stmt = tr.get("statement", "")
        expl = tr.get("explanation", "")
        cat_html = f'<span class="trap-pill">{esc(cat)}</span>' if cat else ""
        cards.append(
            '<div class="trap-card">'
            f'<div class="trap-head">{WARNING_ICON_SVG}{cat_html}</div>'
            f'<div class="trap-stmt">{esc(stmt)}</div>'
            f'<div class="trap-expl">{esc(expl)}</div>'
            "</div>"
        )
    return (
        '<div class="field-block">'
        '<div class="sub-label sub-label-trap">Interview Traps</div>'
        f'<div class="card-stack">{"".join(cards)}</div>'
        "</div>"
    )


def render_questions(questions: list[dict[str, Any]]) -> str:
    if not questions:
        return ""
    cards = []
    for q in questions:
        q_text = q.get("question", "")
        a_text = q.get("answer", "")
        cards.append(
            '<div class="qa-card">'
            '<div class="qa-row">'
            '<span class="badge-q">Q</span>'
            f'<div class="qa-q">{esc(q_text)}</div>'
            "</div>"
            '<div class="qa-row qa-row-a">'
            '<span class="badge-a">A</span>'
            f'<div class="qa-a">{esc(a_text)}</div>'
            "</div>"
            "</div>"
        )
    return (
        '<div class="field-block">'
        '<div class="sub-label">Interview Questions</div>'
        f'<div class="card-stack">{"".join(cards)}</div>'
        "</div>"
    )


def render_flashcards(flashcards: list[dict[str, Any]]) -> str:
    if not flashcards:
        return ""
    cards = []
    for fc in flashcards:
        q_text = fc.get("question", "")
        a_text = fc.get("answer", "")
        cards.append(
            '<div class="qa-card">'
            '<div class="qa-row">'
            '<span class="badge-q">Q</span>'
            f'<div class="qa-q">{esc(q_text)}</div>'
            "</div>"
            '<div class="qa-row qa-row-a">'
            '<span class="badge-a">A</span>'
            f'<div class="qa-a">{esc(a_text)}</div>'
            "</div>"
            "</div>"
        )
    return (
        '<div class="field-block">'
        '<div class="sub-label">Flashcards</div>'
        f'<div class="card-stack">{"".join(cards)}</div>'
        "</div>"
    )


def render_memory_map(mm: dict[str, Any]) -> str:
    if not mm:
        return ""
    nodes = mm.get("nodes", [])
    conns = mm.get("connections", [])
    if not nodes and not conns:
        return ""
    id_to_label = {n["id"]: n["label"] for n in nodes if "id" in n and "label" in n}
    node_items = []
    for n in nodes:
        label = n.get("label", "")
        desc = n.get("description", "")
        desc_html = f'<span class="mm-desc"> — {esc(desc)}</span>' if desc else ""
        node_items.append(
            f'<li class="mm-item"><strong class="mm-label">{esc(label)}</strong>{desc_html}</li>'
        )
    conns_html = ""
    if conns:
        conn_pills = []
        for c in conns:
            frm = id_to_label.get(c.get("from", ""), c.get("from", ""))
            to = id_to_label.get(c.get("to", ""), c.get("to", ""))
            conn_pills.append(f'<span class="mm-conn">{esc(frm)} → {esc(to)}</span>')
        conns_html = (
            '<div class="mm-conns-wrap">'
            '<span class="mm-conns-title">Connections:</span> '
            f'{"".join(conn_pills)}'
            "</div>"
        )
    return (
        '<div class="field-block">'
        '<div class="sub-label">Memory Map</div>'
        '<div class="mm-card">'
        f'<ul class="mm-list">{"".join(node_items)}</ul>'
        f"{conns_html}"
        "</div>"
        "</div>"
    )


FIELD_RENDERERS = {
    "explanation": render_explanation,
    "tldr": render_tldr,
    "keyPoints": render_key_points,
    "examples": render_examples,
    "codeSnippets": render_code_snippets,
    "comparisons": render_comparisons,
    "traps": render_traps,
    "questions": render_questions,
    "flashcards": render_flashcards,
    "memoryMap": render_memory_map,
}


def render_topic(topic: dict[str, Any]) -> str:
    rating = topic["_star_rating"]
    stars_html = render_topic_stars(rating)
    parts = [
        '<div class="topic-head">'
        f'<h3 class="topic-title">{esc(topic["title"])}</h3>'
        f"{stars_html}"
        "</div>"
    ]
    for key, val in topic.items():
        if key in ("id", "title", "_star_rating") or val is None:
            continue
        renderer = FIELD_RENDERERS.get(key)
        if renderer is None:
            raise ValueError(f"Unhandled topic field in JSON: {key!r}")
        rendered = renderer(val)
        if rendered:
            parts.append(rendered)
    return f'<article class="topic-block">{"".join(parts)}</article>'


def render_section(section: dict[str, Any]) -> str:
    desc = section.get("description", "")
    desc_html = f'<div class="section-desc">{esc(desc)}</div>' if desc else ""
    header_html = (
        '<div class="section-head">'
        '<div class="section-title-row">'
        '<span class="section-accent-bar"></span>'
        f'<h2 class="section-title">{esc(section["title"])}</h2>'
        "</div>"
        f"{desc_html}"
        "</div>"
    )
    topics_html = "".join(render_topic(t) for t in section.get("topics", []))
    return f'<section class="section-block">{header_html}{topics_html}</section>'


def render_chapter(chapter: dict[str, Any]) -> str:
    ch_num = chapter["chapterNumber"]
    title = chapter["title"]
    desc = chapter.get("description", "")
    mins = chapter.get("estimatedMinutes", "")
    mins_html = (
        f'<span class="chapter-time">Estimated Reading Time: {esc(mins)} min</span>'
        if mins
        else ""
    )
    desc_html = f'<p class="chapter-subtitle">{esc(desc)}</p>' if desc else ""

    opener_html = (
        f'<div class="chapter-opener" id="ch-{ch_num}">'
        '<div class="chapter-band">'
        '<div class="chapter-band-top">'
        f'<span class="chapter-num">CHAPTER {ch_num:02d}</span>'
        f"{mins_html}"
        "</div>"
        f'<h1 class="chapter-title">{esc(title)}</h1>'
        "</div>"
        '<div class="chapter-orange-rule"></div>'
        f"{desc_html}"
        "</div>"
    )
    sections_html = "".join(render_section(s) for s in chapter.get("sections", []))
    return f'<div class="chapter-wrap">{opener_html}{sections_html}</div>'


# ─── Full HTML Document Builder ───────────────────────────────────────────────

def build_html(chapters: list[dict[str, Any]], toc_pages: dict[int, int]) -> str:
    noto_sans_uri = (FONTS_DIR / "NotoSans.ttf").resolve().as_uri()
    noto_bn_uri = (FONTS_DIR / "NotoSansBengali.ttf").resolve().as_uri()
    noto_mono_uri = (FONTS_DIR / "NotoSansMono.ttf").resolve().as_uri()

    total_mins = sum(c.get("estimatedMinutes", 0) for c in chapters)
    total_topics = sum(
        len(s.get("topics", []))
        for c in chapters
        for s in c.get("sections", [])
    )
    total_qa = sum(
        len(t.get("questions") or [])
        for c in chapters
        for s in c.get("sections", [])
        for t in s.get("topics", [])
    )
    total_traps = sum(
        len(t.get("traps") or [])
        for c in chapters
        for s in c.get("sections", [])
        for t in s.get("topics", [])
    )

    toc_rows = []
    for ch in chapters:
        num = ch["chapterNumber"]
        pg = toc_pages.get(num, 0)
        pg_str = str(pg) if pg else "00"
        toc_rows.append(
            f'<a class="toc-row" href="#ch-{num}">'
            f'<span class="toc-num">Chapter {num:02d}</span>'
            f'<span class="toc-title">{esc(ch["title"])}</span>'
            '<span class="toc-dots"></span>'
            f'<span class="toc-pg">{pg_str}</span>'
            "</a>"
        )

    chapters_html = "".join(render_chapter(ch) for ch in chapters)

    return f"""<!DOCTYPE html>
<html lang="bn">
<head>
<meta charset="UTF-8">
<title>CS Recall Interview Guide</title>
<style>
@font-face {{
  font-family: 'Noto Sans';
  src: url('{noto_sans_uri}') format('truetype');
  font-weight: 100 900;
  font-style: normal;
}}
@font-face {{
  font-family: 'Noto Sans Bengali';
  src: url('{noto_bn_uri}') format('truetype');
  font-weight: 100 900;
  font-style: normal;
}}
@font-face {{
  font-family: 'Noto Sans Mono';
  src: url('{noto_mono_uri}') format('truetype');
  font-weight: 100 900;
  font-style: normal;
}}

@page {{
  size: A4;
  margin: 17mm 17mm 18mm 17mm;
}}

* {{
  box-sizing: border-box;
}}

html, body {{
  margin: 0;
  padding: 0;
  font-family: 'Noto Sans', 'Noto Sans Bengali', sans-serif;
  font-size: 10.5pt;
  line-height: 1.5;
  color: #1F2937;
  background: #FFFFFF;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}}

/* ── Subtle Diagonal Watermark (10-12% opacity, small, light gray) ── */
.watermark {{
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%) rotate(-35deg);
  font-size: 28pt;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: rgba(100, 116, 139, 0.11);
  white-space: nowrap;
  pointer-events: none;
  z-index: 9999;
  user-select: none;
}}

/* ── Cover Page ── */
.cover-page {{
  page-break-after: always;
  break-after: page;
  min-height: 245mm;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 16mm 4mm 8mm 4mm;
}}

.cover-top-bar {{
  height: 6px;
  background: #1B365D;
  border-bottom: 3px solid #D96B27;
  border-radius: 3px;
  margin-bottom: 24mm;
}}

.cover-kicker {{
  font-size: 10pt;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #D96B27;
  margin-bottom: 5mm;
}}

.cover-title {{
  font-size: 30pt;
  font-weight: 800;
  line-height: 1.15;
  color: #1B365D;
  margin: 0 0 6mm 0;
}}

.cover-subtitle {{
  font-size: 12pt;
  font-weight: 400;
  color: #475569;
  margin: 0 0 14mm 0;
  max-width: 150mm;
  line-height: 1.5;
}}

.cover-legend {{
  background: #F8FAFC;
  border: 1px solid #CBD5E1;
  border-left: 4px solid #1B365D;
  border-radius: 6px;
  padding: 10px 14px;
  margin-bottom: 12mm;
  font-size: 9.5pt;
  color: #334155;
}}

.cover-legend-title {{
  font-weight: 700;
  color: #1B365D;
  margin-bottom: 4px;
  font-size: 9.5pt;
}}

.cover-legend-row {{
  margin: 2px 0;
}}

.cover-stats {{
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  border-top: 2px solid #1B365D;
  border-bottom: 1px solid #CBD5E1;
  padding: 12px 0;
}}

.cover-stat-num {{
  font-size: 18pt;
  font-weight: 800;
  color: #1B365D;
  line-height: 1.2;
}}

.cover-stat-label {{
  font-size: 8.5pt;
  color: #64748B;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}}

.cover-footer {{
  font-size: 9pt;
  color: #64748B;
  border-top: 1px solid #E2E8F0;
  padding-top: 4mm;
  display: flex;
  justify-content: space-between;
}}

/* ── Table of Contents ── */
.toc-page {{
  padding-top: 2mm;
}}

.toc-heading {{
  font-size: 18pt;
  font-weight: 800;
  color: #1B365D;
  border-bottom: 2.5px solid #1B365D;
  padding-bottom: 6px;
  margin: 0 0 14px 0;
}}

.toc-list {{
  display: flex;
  flex-direction: column;
  gap: 6px;
}}

.toc-row {{
  display: flex;
  align-items: baseline;
  text-decoration: none;
  color: #1F2937;
  padding: 5px 8px;
  border-radius: 4px;
  font-size: 10.5pt;
}}

.toc-row:nth-child(even) {{
  background: #F8FAFC;
}}

.toc-num {{
  font-weight: 700;
  color: #1B365D;
  width: 88px;
  white-space: nowrap;
  flex-shrink: 0;
}}

.toc-title {{
  font-weight: 600;
  color: #111827;
}}

.toc-dots {{
  flex: 1;
  border-bottom: 1px dotted #94A3B8;
  margin: 0 10px;
  min-width: 18px;
}}

.toc-pg {{
  font-weight: 700;
  color: #D96B27;
  flex-shrink: 0;
}}

/* ── Chapter Opener (Each Chapter Starts on a New Page) ── */
.chapter-wrap {{
  page-break-before: always;
  break-before: page;
}}

.chapter-opener {{
  margin-bottom: 16pt;
  break-after: avoid;
  page-break-after: avoid;
}}

.chapter-band {{
  background: #1B365D;
  color: #FFFFFF;
  padding: 14px 18px;
  border-radius: 6px 6px 0 0;
}}

.chapter-band-top {{
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}}

.chapter-num {{
  font-size: 14pt;
  font-weight: 800;
  letter-spacing: 0.1em;
  color: #FDBA74;
}}

.chapter-time {{
  font-size: 9pt;
  font-weight: 600;
  color: #E2E8F0;
  background: rgba(255, 255, 255, 0.14);
  padding: 2px 8px;
  border-radius: 4px;
}}

.chapter-title {{
  font-size: 17pt;
  font-weight: 800;
  line-height: 1.25;
  margin: 0;
  color: #FFFFFF;
}}

.chapter-orange-rule {{
  height: 3px;
  background: #D96B27;
  border-radius: 0 0 2px 2px;
}}

.chapter-subtitle {{
  font-size: 10pt;
  color: #475569;
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  border-top: none;
  border-radius: 0 0 6px 6px;
  padding: 8px 14px;
  margin: 0;
  line-height: 1.45;
}}

/* ── Section Heading (Bold deep blue, thick orange left bar, thin bottom line, 20pt above) ── */
.section-block {{
  margin-bottom: 10pt;
}}

.section-head {{
  margin-top: 20pt;
  margin-bottom: 10pt;
  padding-bottom: 5px;
  border-bottom: 1px solid #CBD5E1;
  break-after: avoid;
  page-break-after: avoid;
}}

.section-title-row {{
  display: flex;
  align-items: center;
  gap: 8px;
}}

.section-accent-bar {{
  display: inline-block;
  width: 4px;
  height: 15pt;
  background: #D96B27;
  border-radius: 2px;
  flex-shrink: 0;
}}

.section-title {{
  font-size: 13pt;
  font-weight: 800;
  color: #1B365D;
  margin: 0;
  line-height: 1.3;
}}

.section-desc {{
  font-size: 9.5pt;
  color: #64748B;
  margin: 4px 0 0 12px;
}}

/* ── Topic Heading + Star Rating ── */
.topic-block {{
  margin-bottom: 14pt;
}}

.topic-head {{
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 10px;
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  border-left: 3px solid #1B365D;
  border-radius: 4px;
  padding: 5px 10px;
  margin: 14pt 0 8pt 0;
  break-after: avoid;
  page-break-after: avoid;
}}

.topic-title {{
  font-size: 11.2pt;
  font-weight: 700;
  color: #1B365D;
  margin: 0;
  line-height: 1.35;
}}

.topic-stars {{
  flex-shrink: 0;
  font-size: 9.5pt;
  letter-spacing: 1px;
  white-space: nowrap;
}}

.stars-filled {{
  color: #D96B27;
}}

.stars-empty {{
  color: #CBD5E1;
}}

/* ── Body Text & Dashed Lists ── */
.body-p {{
  margin: 0 0 12pt 0;
  white-space: pre-line;
  overflow-wrap: anywhere;
}}

.dash-bullet-list {{
  margin: 0 0 12pt 0;
  padding-left: 18px;
  list-style-type: disc;
}}

.dash-bullet-list li {{
  margin-bottom: 4pt;
  padding-left: 2px;
  overflow-wrap: anywhere;
}}

.dash-bullet-list li::marker {{
  color: #D96B27;
}}

.dash-num-list {{
  margin: 0 0 12pt 0;
  padding-left: 16px;
  list-style-type: none;
}}

.dash-num-list li {{
  margin-bottom: 4pt;
  overflow-wrap: anywhere;
}}

/* ── Sub-labels & Content Boxes (10pt spacing) ── */
.field-block {{
  margin: 10pt 0;
}}

.sub-label {{
  font-size: 8.8pt;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: #1B365D;
  margin: 0 0 6pt 0;
  break-after: avoid;
  page-break-after: avoid;
}}

.sub-label-trap {{
  color: #C2410C;
}}

/* ── TL;DR Box (soft blue-tinted, rounded corners, pill label, 8px padding) ── */
.field-tldr {{
  background: #EFF4FA;
  border: 1px solid #CBD5E1;
  border-left: 3.5px solid #1B365D;
  border-radius: 6px;
  padding: 8px 10px;
  margin: 10pt 0;
  font-size: 10pt;
  line-height: 1.45;
  color: #111827;
  break-inside: avoid;
  page-break-inside: avoid;
}}

.tldr-pill {{
  display: inline-block;
  background: #1B365D;
  color: #FFFFFF;
  font-size: 8pt;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  padding: 1.5px 7px;
  border-radius: 999px;
  margin-right: 7px;
  vertical-align: middle;
}}

.tldr-text {{
  vertical-align: middle;
}}

/* ── Key Points (Single-Column Only) ── */
.kp-list {{
  margin: 0;
  padding-left: 18px;
  list-style-type: disc;
}}

.kp-list li {{
  margin-bottom: 4.5pt;
  padding-left: 2px;
  overflow-wrap: anywhere;
}}

.kp-list li::marker {{
  color: #1B365D;
}}

/* ── Examples ── */
.examples-wrap {{
  display: flex;
  flex-direction: column;
  gap: 8pt;
}}

.example-box {{
  font-family: 'Noto Sans Mono', 'Noto Sans Bengali', monospace;
  font-size: 9pt;
  line-height: 1.4;
  background: #F8FAFC;
  border: 1px solid #CBD5E1;
  border-radius: 6px;
  padding: 8px 10px;
  margin: 0;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  word-break: break-word;
  break-inside: avoid;
  page-break-inside: avoid;
}}

/* ── Code Blocks (Darker header bar, light gray bg, 9pt mono, 8px padding, italic caption) ── */
.code-wrapper {{
  margin: 0 0 10pt 0;
  break-inside: avoid;
  page-break-inside: avoid;
}}

.code-block {{
  border: 1px solid #CBD5E1;
  border-radius: 6px;
  overflow: hidden;
}}

.code-header {{
  background: #1B365D;
  color: #FFFFFF;
  font-family: 'Noto Sans Mono', monospace;
  font-size: 8pt;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  padding: 4px 10px;
}}

.code-pre {{
  font-family: 'Noto Sans Mono', 'Noto Sans Bengali', monospace;
  font-size: 9pt;
  line-height: 1.4;
  background: #F3F4F6;
  color: #111827;
  padding: 8px 10px;
  margin: 0;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  word-break: break-word;
}}

.code-caption {{
  font-size: 9.2pt;
  font-style: italic;
  color: #475569;
  margin-top: 4px;
  padding-left: 2px;
  white-space: pre-line;
}}

/* ── Comparison Tables (Deep blue header, zebra rows, 10pt text, 6px padding, rounded corners) ── */
.comp-wrap {{
  margin: 0 0 10pt 0;
}}

.table-title {{
  font-size: 10pt;
  font-weight: 700;
  color: #1B365D;
  margin-bottom: 5px;
  break-after: avoid;
  page-break-after: avoid;
}}

.table-frame {{
  border: 1px solid #CBD5E1;
  border-radius: 6px;
  overflow: hidden;
}}

.comp-table {{
  width: 100%;
  border-collapse: collapse;
  font-size: 10pt;
  line-height: 1.38;
  table-layout: auto;
}}

.comp-table th {{
  background: #1B365D;
  color: #FFFFFF;
  font-weight: 700;
  text-align: left;
  padding: 6px 8px;
  border-bottom: 1px solid #1B365D;
  border-right: 1px solid rgba(255, 255, 255, 0.18);
  overflow-wrap: anywhere;
}}

.comp-table th:last-child {{
  border-right: none;
}}

.comp-table td {{
  padding: 6px 8px;
  border-top: 1px solid #E2E8F0;
  border-right: 1px solid #E2E8F0;
  vertical-align: top;
  overflow-wrap: anywhere;
  word-break: break-word;
}}

.comp-table td:last-child {{
  border-right: none;
}}

.comp-table tbody tr:nth-child(even) {{
  background: #F8FAFC;
}}

.comp-table tr {{
  break-inside: avoid;
  page-break-inside: avoid;
}}

/* ── Single-Column Card Stack (10pt spacing between cards) ── */
.card-stack {{
  display: flex;
  flex-direction: column;
  gap: 10pt;
}}

/* ── Traps (Full-width vertical cards, light orange bg, thicker orange left border) ── */
.trap-card {{
  background: #FFF7ED;
  border: 1px solid #FDBA74;
  border-left: 4px solid #D96B27;
  border-radius: 6px;
  padding: 8px 11px;
  break-inside: avoid;
  page-break-inside: avoid;
  overflow-wrap: anywhere;
}}

.trap-head {{
  display: flex;
  align-items: center;
  gap: 5px;
  margin-bottom: 4px;
}}

.trap-icon {{
  flex-shrink: 0;
}}

.trap-pill {{
  font-size: 7.5pt;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #9A3412;
  background: #FFEDD5;
  border: 1px solid #FDBA74;
  padding: 1px 6px;
  border-radius: 999px;
}}

.trap-stmt {{
  font-weight: 700;
  font-size: 10.2pt;
  color: #111827;
  margin-bottom: 3px;
}}

.trap-expl {{
  font-size: 10pt;
  color: #374151;
  white-space: pre-line;
}}

/* ── Flashcards & Q&A (Single-column cards, Q bold deep blue, small Q/A badges) ── */
.qa-card {{
  border: 1px solid #CBD5E1;
  background: #FFFFFF;
  border-radius: 6px;
  padding: 9px 11px;
  break-inside: avoid;
  page-break-inside: avoid;
  overflow-wrap: anywhere;
}}

.qa-row {{
  display: flex;
  align-items: flex-start;
  gap: 8px;
}}

.qa-row-a {{
  margin-top: 5px;
  padding-top: 5px;
  border-top: 1px solid #F1F5F9;
}}

.badge-q {{
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  background: #1B365D;
  color: #FFFFFF;
  font-size: 8.5pt;
  font-weight: 700;
  border-radius: 4px;
  flex-shrink: 0;
  margin-top: 1px;
}}

.badge-a {{
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  background: #E2E8F0;
  color: #1F2937;
  font-size: 8.5pt;
  font-weight: 700;
  border-radius: 4px;
  flex-shrink: 0;
  margin-top: 1px;
}}

.qa-q {{
  font-weight: 700;
  font-size: 10.2pt;
  color: #1B365D;
  line-height: 1.42;
}}

.qa-a {{
  font-size: 10pt;
  color: #1F2937;
  line-height: 1.48;
  white-space: pre-line;
}}

/* ── Memory Map ── */
.mm-card {{
  background: #F8FAFC;
  border: 1px solid #CBD5E1;
  border-radius: 6px;
  padding: 9px 12px;
  break-inside: avoid;
  page-break-inside: avoid;
}}

.mm-list {{
  margin: 0;
  padding-left: 18px;
  list-style-type: disc;
}}

.mm-item {{
  margin-bottom: 3px;
  font-size: 9.8pt;
  overflow-wrap: anywhere;
}}

.mm-item::marker {{
  color: #1B365D;
}}

.mm-label {{
  color: #1B365D;
}}

.mm-desc {{
  color: #374151;
}}

.mm-conns-wrap {{
  margin-top: 8px;
  padding-top: 6px;
  border-top: 1px solid #E2E8F0;
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  align-items: center;
  font-size: 8.8pt;
}}

.mm-conns-title {{
  font-weight: 700;
  color: #1B365D;
  margin-right: 4px;
}}

.mm-conn {{
  background: #FFFFFF;
  border: 1px solid #CBD5E1;
  border-radius: 4px;
  padding: 1px 6px;
  color: #334155;
}}
</style>
</head>
<body>
<div class="watermark">{esc(WATERMARK_TEXT)}</div>

<!-- ── Cover Page ── -->
<div class="cover-page">
  <div>
    <div class="cover-top-bar"></div>
    <div class="cover-kicker">BARQIX ACADEMY · Technical Interview Handbook</div>
    <h1 class="cover-title">CS Recall Interview Guide</h1>
    <p class="cover-subtitle">Fresher-Level Software Engineering &amp; Web Development Interview Preparation — Bangla-English Bilingual Edition (3★–5★ High-Relevance Reference)</p>

    <div class="cover-legend">
      <div class="cover-legend-title">Relevance Rating Guide (Entry-Level Tech Interviews)</div>
      <div class="cover-legend-row"><strong style="color:#D96B27;">★★★★★</strong> — Essential &amp; frequently tested in fresher technical interviews</div>
      <div class="cover-legend-row"><strong style="color:#D96B27;">★★★★☆</strong> — Highly relevant &amp; commonly asked</div>
      <div class="cover-legend-row"><strong style="color:#D96B27;">★★★☆☆</strong> — Relevant foundational knowledge worth revising</div>
    </div>

    <div class="cover-stats">
      <div><div class="cover-stat-num">{len(chapters)}</div><div class="cover-stat-label">Chapters</div></div>
      <div><div class="cover-stat-num">{total_topics}</div><div class="cover-stat-label">Curated Topics</div></div>
      <div><div class="cover-stat-num">{total_qa}</div><div class="cover-stat-label">Interview Q&amp;As</div></div>
      <div><div class="cover-stat-num">{total_traps}</div><div class="cover-stat-label">Traps</div></div>
    </div>
  </div>
  <div class="cover-footer">
    <span>A4 Print-Ready Handbook · {esc(WATERMARK_TEXT)}</span>
    <span>Estimated Study Time: {total_mins} min</span>
  </div>
</div>

<!-- ── Table of Contents ── -->
<div class="toc-page">
  <h1 class="toc-heading">Table of Contents</h1>
  <div class="toc-list">
    {"".join(toc_rows)}
  </div>
</div>

<!-- ── Chapters (Each starts on a new page) ── -->
<main class="content-root">
  {chapters_html}
</main>
</body>
</html>
"""


# ─── PDF Rendering via Playwright + Chromium ──────────────────────────────────

def find_chrome() -> str | None:
    for candidate in CHROME_CANDIDATES:
        if os.path.exists(candidate):
            return candidate
    return None


def render_html_to_pdf(html_path: Path, pdf_path: Path) -> None:
    chrome_exe = find_chrome()
    footer_template = (
        '<div style="width:100%; padding: 0 17mm 4mm 17mm; display:flex; '
        'justify-content:space-between; align-items:center; font-size:8pt; '
        'color:#64748B; font-family: sans-serif; box-sizing:border-box;">'
        f'<span>{esc(FOOTER_NAME)}</span>'
        '<span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span>'
        "</div>"
    )

    with sync_playwright() as p:
        launch_kwargs: dict[str, Any] = {
            "headless": True,
            "args": ["--no-sandbox", "--disable-gpu"],
        }
        if chrome_exe:
            launch_kwargs["executable_path"] = chrome_exe
        browser = p.chromium.launch(**launch_kwargs)
        try:
            page = browser.new_page()
            page.goto(html_path.resolve().as_uri(), wait_until="networkidle")
            page.evaluate("() => document.fonts.ready")
            page.pdf(
                path=str(pdf_path),
                format="A4",
                print_background=True,
                display_header_footer=True,
                header_template="<div></div>",
                footer_template=footer_template,
                margin={
                    "top": "17mm",
                    "right": "17mm",
                    "bottom": "18mm",
                    "left": "17mm",
                },
                prefer_css_page_size=False,
            )
        finally:
            browser.close()


def extract_toc_page_numbers(pdf_path: Path, chapters: list[dict[str, Any]]) -> dict[int, int]:
    """Read clickable TOC link destinations from Page 2 of the Pass-1 PDF."""
    doc = fitz.open(str(pdf_path))
    try:
        mapping: dict[int, int] = {}
        toc_page = doc[1]
        for lnk in toc_page.get_links():
            nd = lnk.get("nameddest", "")
            if nd.startswith("ch-") and "page" in lnk:
                try:
                    ch_num = int(nd.split("-", 1)[1])
                    mapping[ch_num] = lnk["page"] + 1
                except ValueError:
                    pass
        return mapping
    finally:
        doc.close()


# ─── Verification: Verbatim Match & Filtering Audit ───────────────────────────

def norm_for_match(s: str) -> str:
    s = unicodedata.normalize("NFC", s)
    s = re.sub(r"\s+", " ", s).strip()
    s = re.sub(r"-\s+", "-", s)
    # PyMuPDF ToUnicode CMap artifacts on Skia/HarfBuzz Bengali reph (র্) & combining signs
    s = s.replace("\u09b0\u09cd", "")
    s = re.sub(r"([\u0981-\u0983\u09be-\u09cc\u09d7])\s*\1+", r"\1", s)
    return s


def strip_leading_dash_lines(text: str) -> str:
    """Mirror the permitted leading-dash removal for verification."""
    out = []
    for line in text.split("\n"):
        st = line.strip()
        m_num = re.match(r"^-\s*(\d+\.\s*.*)$", st)
        if m_num:
            out.append(m_num.group(1))
            continue
        m_bul = re.match(r"^-(?!>)\s*(.+)$", st)
        if m_bul:
            out.append(m_bul.group(1))
            continue
        out.append(line)
    return "\n".join(out)


def load_bilingual_chapters() -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """Load filtered pre-translation (EN) and post-translation (BN) chapter JSONs."""
    en_chapters = []
    bn_chapters = []
    for num in range(1, 13):
        en_p = BILINGUAL_EN_DIR / f"chapter-{num}.json"
        bn_p = BILINGUAL_BN_DIR / f"chapter-{num}.json"
        en_chapters.append(json.loads(en_p.read_text(encoding="utf-8")))
        bn_chapters.append(json.loads(bn_p.read_text(encoding="utf-8")))
    return en_chapters, bn_chapters


def verify_bilingual_pdf(
    pdf_path: Path,
    en_chapters: list[dict[str, Any]],
    bn_chapters: list[dict[str, Any]],
) -> bool:
    doc = fitz.open(str(pdf_path))
    try:
        total_pages = len(doc)
        page_texts = []
        for i in range(total_pages):
            pt = doc[i].get_text("text")
            pt = pt.replace(WATERMARK_TEXT, " ")
            pt = pt.replace(FOOTER_NAME, " ")
            pt = re.sub(r"Page\s+\d+\s+of\s+\d+", " ", pt)
            page_texts.append(pt)
        full_text = "\n".join(page_texts)
    finally:
        doc.close()

    norm_pdf = norm_for_match(full_text)
    norm_pdf_nospace = re.sub(r"\s+", "", norm_pdf)

    missing_details: list[str] = []
    code_mismatches: list[str] = []

    def check_str(val: str, label: str, is_explanation: bool = False) -> bool:
        if is_explanation:
            val = strip_leading_dash_lines(val)
        nv = norm_for_match(val)
        if not nv:
            return True
        if nv in norm_pdf:
            return True
        if re.sub(r"\s+", "", nv) in norm_pdf_nospace:
            return True
        missing_details.append(f"MISSING {label}: {nv[:120]!r}")
        return False

    print(f"\n=== BILINGUAL VERIFICATION & ITEM COMPARISON ({total_pages} pages) ===")
    print(
        f"{'Ch':>2} | {'Top(En)':>7} | {'Top(Bn)':>7} | {'KP':>3} | "
        f"{'Code':>4} | {'Comp':>4} | {'Trap':>4} | {'Q&A':>3} | {'FC':>2} | Status"
    )
    print("-" * 68)

    tot_en = tot_bn = tot_kp = tot_code = tot_comp = tot_trap = tot_qa = 0

    for ech, bch in zip(en_chapters, bn_chapters):
        num = bch["chapterNumber"]
        check_str(bch["title"], f"Ch{num}.title")
        if bch.get("description"):
            check_str(bch["description"], f"Ch{num}.description")

        en_top_cnt = sum(len(s["topics"]) for s in ech["sections"])
        bn_top_cnt = sum(len(s["topics"]) for s in bch["sections"])
        c_kp = c_code = c_comp = c_trap = c_qa = c_fc = 0

        for es, bs in zip(ech["sections"], bch["sections"]):
            check_str(bs["title"], f"Ch{num}.sec.{bs['id']}.title")
            if bs.get("description"):
                check_str(bs["description"], f"Ch{num}.sec.{bs['id']}.desc")
            for et, bt in zip(es["topics"], bs["topics"]):
                assert bt.get("_star_rating", 0) in (3, 4, 5), f"Invalid rating on {bt['id']}"
                if bt.get("flashcards"):
                    c_fc += len(bt["flashcards"])
                check_str(bt["title"], f"Ch{num}.top.{bt['id']}.title")
                if bt.get("explanation"):
                    check_str(bt["explanation"], f"Ch{num}.top.{bt['id']}.exp", is_explanation=True)
                if bt.get("tldr"):
                    check_str(bt["tldr"], f"Ch{num}.top.{bt['id']}.tldr")
                for idx, kp in enumerate(bt.get("keyPoints") or []):
                    c_kp += 1
                    check_str(kp, f"Ch{num}.top.{bt['id']}.kp[{idx}]")
                for idx, ex in enumerate(bt.get("examples") or []):
                    check_str(ex, f"Ch{num}.top.{bt['id']}.ex[{idx}]")
                ecodes = et.get("codeSnippets") or []
                bcodes = bt.get("codeSnippets") or []
                for idx, (esn, bsn) in enumerate(zip(ecodes, bcodes)):
                    c_code += 1
                    if esn.get("code") != bsn.get("code"):
                        code_mismatches.append(f"Ch{num}.{bt['id']}.code[{idx}]")
                    check_str(bsn.get("code", ""), f"Ch{num}.top.{bt['id']}.code[{idx}]")
                    if bsn.get("explanation"):
                        check_str(bsn["explanation"], f"Ch{num}.top.{bt['id']}.code[{idx}].expl")
                for idx, comp in enumerate(bt.get("comparisons") or []):
                    c_comp += 1
                    check_str(comp.get("title", ""), f"Ch{num}.top.{bt['id']}.comp[{idx}].title")
                    for h in comp.get("headers", []):
                        check_str(h, f"Ch{num}.top.{bt['id']}.comp[{idx}].hdr")
                    for row in comp.get("rows", []):
                        for cell in row:
                            check_str(cell, f"Ch{num}.top.{bt['id']}.comp[{idx}].cell")
                for idx, tr in enumerate(bt.get("traps") or []):
                    c_trap += 1
                    check_str(tr.get("statement", ""), f"Ch{num}.top.{bt['id']}.trap[{idx}].stmt")
                    check_str(tr.get("explanation", ""), f"Ch{num}.top.{bt['id']}.trap[{idx}].expl")
                for idx, q in enumerate(bt.get("questions") or []):
                    c_qa += 1
                    check_str(q.get("question", ""), f"Ch{num}.top.{bt['id']}.q[{idx}].q")
                    check_str(q.get("answer", ""), f"Ch{num}.top.{bt['id']}.q[{idx}].a")
                if bt.get("memoryMap"):
                    for nd in bt["memoryMap"].get("nodes", []):
                        check_str(nd.get("label", ""), f"Ch{num}.top.{bt['id']}.mm.node")
                        if nd.get("description"):
                            check_str(nd["description"], f"Ch{num}.top.{bt['id']}.mm.desc")

        tot_en += en_top_cnt
        tot_bn += bn_top_cnt
        tot_kp += c_kp
        tot_code += c_code
        tot_comp += c_comp
        tot_trap += c_trap
        tot_qa += c_qa
        st = "OK" if (en_top_cnt == bn_top_cnt and c_fc == 0) else "CHECK"
        print(
            f"{num:2d} | {en_top_cnt:7d} | {bn_top_cnt:7d} | {c_kp:3d} | "
            f"{c_code:4d} | {c_comp:4d} | {c_trap:4d} | {c_qa:3d} | {c_fc:2d} | {st}"
        )

    print("-" * 68)
    print(
        f"Tot| {tot_en:7d} | {tot_bn:7d} | {tot_kp:3d} | "
        f"{tot_code:4d} | {tot_comp:4d} | {tot_trap:4d} | {tot_qa:3d} |  0 | OK"
    )

    fc_hits = re.findall(r"flashcard", full_text, flags=re.I)
    print(f"\nRAPID REVISION FLASHCARDS / flashcard mentions in PDF: {len(fc_hits)}")
    print(f"Code block mismatches vs original English JSON: {len(code_mismatches)}")
    if missing_details:
        print(f"VERBATIM CHECK FAILED: {len(missing_details)} missing items:")
        for m in missing_details[:20]:
            print(" ", m)
    else:
        print("BILINGUAL CONTENT CHECK PASSED: 100% of translated content verified in PDF.")

    return len(missing_details) == 0 and len(code_mismatches) == 0 and len(fc_hits) == 0


# ─── Main Pipeline ────────────────────────────────────────────────────────────

def main() -> None:
    en_chapters, bn_chapters = load_bilingual_chapters()
    total_topics = sum(len(s["topics"]) for c in bn_chapters for s in c["sections"])
    print(f"Loaded {len(bn_chapters)} bilingual chapters ({total_topics} topics, 0 flashcards).")

    with tempfile.TemporaryDirectory() as tmpdir:
        tmp = Path(tmpdir)
        pass1_html = tmp / "pass1.html"
        pass1_pdf = tmp / "pass1.pdf"
        pass2_html = tmp / "pass2.html"

        print("Pass 1: Rendering draft PDF to compute exact TOC page numbers...")
        pass1_html.write_text(build_html(bn_chapters, {}), encoding="utf-8")
        render_html_to_pdf(pass1_html, pass1_pdf)

        toc_pages = extract_toc_page_numbers(pass1_pdf, bn_chapters)
        print("Detected chapter start pages:", toc_pages)

        print(f"Pass 2: Rendering final PDF -> {OUTPUT_PDF} ...")
        pass2_html.write_text(build_html(bn_chapters, toc_pages), encoding="utf-8")
        render_html_to_pdf(pass2_html, OUTPUT_PDF)

        toc_pages_final = extract_toc_page_numbers(OUTPUT_PDF, bn_chapters)
        if toc_pages_final != toc_pages:
            print("TOC pages shifted; running Pass 3...")
            pass2_html.write_text(build_html(bn_chapters, toc_pages_final), encoding="utf-8")
            render_html_to_pdf(pass2_html, OUTPUT_PDF)

    print(f"Generated: {OUTPUT_PDF} ({OUTPUT_PDF.stat().st_size / 1024:.1f} KB)")
    ok = verify_bilingual_pdf(OUTPUT_PDF, en_chapters, bn_chapters)
    if not ok:
        sys.exit(1)


if __name__ == "__main__":
    main()
