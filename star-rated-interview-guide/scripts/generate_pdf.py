#!/usr/bin/env python3
"""
Generate the commercially polished, print- & mobile-ready PDF:
  star-rated-interview-guide/output/CSE-INTERVIEW-500.pdf

Uses embedded local Inter, Noto Sans Bengali, and Noto Sans Mono fonts via
Playwright + Chromium with 2-pass exact clickable Table of Contents page numbers.
"""

import html
import json
import os
import re
import tempfile
from collections import Counter
from pathlib import Path
from typing import Any

import pymupdf as fitz
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
GUIDE_DIR = ROOT / "star-rated-interview-guide"
FONTS_DIR = GUIDE_DIR / "fonts"
JSON_PATH = GUIDE_DIR / "output" / "CSE-INTERVIEW-500.json"
PDF_PATH = GUIDE_DIR / "output" / "CSE-INTERVIEW-500.pdf"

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

CHAPTER_SUBTITLES = {
    "Programming Fundamentals": "Variables, Memory, Loops, Functions, Recursion, Complexity ও Core Basics",
    "Object-Oriented Programming (OOP)": "Classes, Inheritance, Polymorphism, Encapsulation, Abstraction ও Design Patterns",
    "Data Structures & Algorithms": "Arrays, Linked Lists, Trees, Graphs, Hashing, Sorting, Searching ও DP",
    "Database Management Systems (DBMS)": "DBMS, Keys, Normalization, Transactions, ACID, Indexing ও Scaling",
    "SQL & Database Queries": "CRUD, JOINs, GROUP BY, HAVING, Subqueries, CTEs ও Interview Queries",
    "Operating Systems": "Processes, Threads, Scheduling, Synchronization, Deadlocks ও Virtual Memory",
    "Computer Networks": "HTTP/HTTPS, TCP/UDP, DNS, IP/MAC, REST, Proxies ও Web Flow",
    "Software Engineering & Software Testing": "SDLC, Agile, Scrum, Git, CI/CD, Testing Strategies ও Clean Code",
    "Web Development & Internet Technologies": "HTML, CSS, Tailwind, JavaScript, React, Node.js, Next.js ও Security",
    "Advanced Concepts & Practical Technical Scenarios": "System Design, Caching, Security, Cryptography, AI/ML ও Practical Scenarios",
}

CHROME_CANDIDATES = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
]


def esc(val: Any) -> str:
    return html.escape(str(val), quote=True)


def format_inline_code(text: str) -> str:
    """Escape text safely and render backtick code spans as clean inline monospace badges."""
    parts = re.split(r"(`[^`\n]+`)", text)
    out = []
    for p in parts:
        if p.startswith("`") and p.endswith("`") and len(p) >= 2:
            code = p[1:-1]
            out.append(f'<code class="ic">{esc(code)}</code>')
        else:
            out.append(esc(p))
    return "".join(out)


def render_stars(n: int) -> str:
    filled = "★" * n
    empty = "☆" * (5 - n)
    return f'<span class="stars" aria-label="{n} out of 5 stars"><span class="sf">{filled}</span><span class="se">{empty}</span></span>'


def diff_badge_class(diff: str) -> str:
    if diff == "Basic":
        return "diff-basic"
    if diff == "Intermediate":
        return "diff-inter"
    return "diff-adv"


def build_html(items: list[dict[str, Any]], toc_pages: dict[str, int]) -> str:
    inter_uri = (FONTS_DIR / "Inter.ttf").resolve().as_uri()
    bn_uri = (FONTS_DIR / "NotoSansBengali.ttf").resolve().as_uri()
    mono_uri = (FONTS_DIR / "NotoSansMono.ttf").resolve().as_uri()

    star_counts = Counter(x["stars"] for x in items)
    diff_counts = Counter(x["difficulty"] for x in items)
    ch_counts = Counter(x["chapter"] for x in items)

    # Group items by chapter preserving Q001..Q500 order
    by_ch: dict[str, list[dict[str, Any]]] = {c: [] for c in CHAPTER_ORDER}
    for it in items:
        by_ch[it["chapter"]].append(it)

    # Build TOC rows
    toc_rows = []
    for idx, ch_name in enumerate(CHAPTER_ORDER, 1):
        anchor = f"ch-{idx}"
        pg = toc_pages.get(anchor, 0)
        pg_str = str(pg) if pg else "00"
        cnt = ch_counts[ch_name]
        toc_rows.append(
            f'<a class="toc-row" href="#{anchor}">'
            f'<span class="toc-num">{idx:02d}</span>'
            f'<span class="toc-name">{esc(ch_name)} <span class="toc-cnt">({cnt})</span></span>'
            '<span class="toc-dots"></span>'
            f'<span class="toc-pg">{pg_str}</span>'
            "</a>"
        )
    rev_pg = toc_pages.get("quick-revision", 0)
    toc_rows.append(
        '<a class="toc-row toc-row-extra" href="#quick-revision">'
        '<span class="toc-num">★</span>'
        '<span class="toc-name">Final Quick Revision &amp; Preparation Tips</span>'
        '<span class="toc-dots"></span>'
        f'<span class="toc-pg">{rev_pg if rev_pg else "00"}</span>'
        "</a>"
    )

    # Build chapter HTML
    chapters_html = []
    for idx, ch_name in enumerate(CHAPTER_ORDER, 1):
        ch_items = by_ch[ch_name]
        first_id = ch_items[0]["id"]
        last_id = ch_items[-1]["id"]
        c5 = sum(1 for x in ch_items if x["stars"] == 5)
        subtitle = CHAPTER_SUBTITLES.get(ch_name, "")

        cards_html = []
        for it in ch_items:
            d_cls = diff_badge_class(it["difficulty"])
            cards_html.append(
                '<article class="q-item">'
                '<div class="q-head">'
                f'<span class="q-id">{esc(it["id"])}.</span> '
                f'<span class="q-text">{format_inline_code(it["question"])}</span>'
                "</div>"
                '<div class="q-meta">'
                f'{render_stars(it["stars"])}'
                '<span class="sep">|</span>'
                f'<span class="diff-pill {d_cls}">{esc(it["difficulty"])}</span>'
                '<span class="sep">|</span>'
                f'<span class="topic-lbl">{esc(it["topic"])}</span>'
                "</div>"
                '<div class="q-ans">'
                '<span class="ans-lbl">Answer:</span> '
                f'{format_inline_code(it["answer"])}'
                "</div>"
                "</article>"
            )

        chapters_html.append(
            f'<section class="chapter-section" id="ch-{idx}">'
            '<div class="chapter-header">'
            '<div class="ch-top-row">'
            f'<span class="ch-badge">CHAPTER {idx:02d}</span>'
            f'<span class="ch-range">{first_id}–{last_id} · {len(ch_items)} Questions · {c5} Five-Star</span>'
            "</div>"
            f'<h1 class="ch-title">{esc(ch_name)}</h1>'
            f'<p class="ch-sub">{esc(subtitle)}</p>'
            "</div>"
            f'<div class="q-list">{"".join(cards_html)}</div>'
            "</section>"
        )

    return f"""<!DOCTYPE html>
<html lang="bn">
<head>
<meta charset="UTF-8">
<title>CSE INTERVIEW 500 — স্টার রেটেড জব প্রিপারেশন গাইড</title>
<style>
@font-face {{
  font-family: 'Inter';
  src: url('{inter_uri}') format('truetype');
  font-weight: 100 900;
  font-style: normal;
}}
@font-face {{
  font-family: 'Noto Sans Bengali';
  src: url('{bn_uri}') format('truetype');
  font-weight: 100 900;
  font-style: normal;
}}
@font-face {{
  font-family: 'Noto Sans Mono';
  src: url('{mono_uri}') format('truetype');
  font-weight: 100 900;
  font-style: normal;
}}

@page {{
  size: A4;
  margin: 13mm 12mm 14mm 12mm;
}}

@page :first {{
  margin: 0;
}}

* {{
  box-sizing: border-box;
}}

html, body {{
  margin: 0;
  padding: 0;
  font-family: 'Inter', 'Noto Sans Bengali', sans-serif;
  font-size: 8.6pt;
  line-height: 1.42;
  color: #1E293B;
  background: #FFFFFF;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}}

/* ── Cover Page ── */
.cover {{
  width: 210mm;
  height: 297mm;
  background: #0F172A;
  color: #F8FAFC;
  padding: 24mm 20mm 20mm 20mm;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: relative;
  overflow: hidden;
  page-break-after: always;
  break-after: page;
}}

.cover-accent-strip {{
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 8px;
  background: linear-gradient(90deg, #D97706 0%, #F59E0B 50%, #334155 100%);
}}

.cover-grid-mark {{
  position: absolute;
  top: 24mm;
  right: 18mm;
  font-family: 'Noto Sans Mono', monospace;
  font-size: 8.5pt;
  color: rgba(148, 163, 184, 0.35);
  text-align: right;
  line-height: 1.6;
}}

.cover-kicker {{
  display: inline-block;
  font-size: 8.5pt;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #FBBF24;
  border: 1px solid rgba(251, 191, 36, 0.4);
  background: rgba(251, 191, 36, 0.08);
  padding: 4px 10px;
  border-radius: 4px;
  margin-bottom: 12mm;
}}

.cover-title {{
  font-size: 42pt;
  font-weight: 800;
  line-height: 1.04;
  letter-spacing: -0.025em;
  margin: 0 0 5mm 0;
  color: #FFFFFF;
}}

.cover-title span {{
  color: #FBBF24;
}}

.cover-bn-title {{
  font-size: 19pt;
  font-weight: 700;
  color: #E2E8F0;
  margin: 0 0 8mm 0;
}}

.cover-rule {{
  width: 68px;
  height: 4px;
  background: #F59E0B;
  border-radius: 2px;
  margin: 0 0 8mm 0;
}}

.cover-subtitle {{
  font-size: 12pt;
  font-weight: 500;
  color: #CBD5E1;
  margin: 0 0 4mm 0;
  line-height: 1.5;
}}

.cover-tagline {{
  font-size: 10.5pt;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: #94A3B8;
  text-transform: uppercase;
  margin: 0;
}}

.cover-rating-card {{
  background: rgba(30, 41, 59, 0.85);
  border: 1px solid #334155;
  border-radius: 8px;
  padding: 12px 16px;
  margin: 12mm 0 8mm 0;
}}

.cover-rating-head {{
  font-size: 8pt;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #94A3B8;
  margin-bottom: 8px;
}}

.cover-rating-grid {{
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 8px;
}}

.cr-item {{
  background: rgba(15, 23, 42, 0.7);
  border: 1px solid #334155;
  border-radius: 5px;
  padding: 6px 8px;
  text-align: center;
}}

.cr-stars {{
  color: #FBBF24;
  font-size: 8.5pt;
  letter-spacing: 0.5px;
  display: block;
}}

.cr-lbl {{
  font-size: 7pt;
  color: #CBD5E1;
  margin-top: 2px;
  display: block;
}}

.cover-stats {{
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  border-top: 1px solid #334155;
  padding-top: 8mm;
}}

.cs-num {{
  font-size: 20pt;
  font-weight: 800;
  color: #FFFFFF;
  line-height: 1.1;
}}

.cs-lbl {{
  font-size: 7.5pt;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #94A3B8;
  margin-top: 2px;
}}

.cover-foot {{
  border-top: 1px solid #1E293B;
  padding-top: 5mm;
  display: flex;
  justify-content: space-between;
  font-size: 8pt;
  color: #64748B;
}}

/* ── Front Matter (Intro, How to Use, Rating/Difficulty Guide, TOC) ── */
.fm-page {{
  page-break-after: always;
  break-after: page;
  padding-top: 2mm;
}}

.fm-h1 {{
  font-size: 16pt;
  font-weight: 800;
  color: #0F172A;
  border-bottom: 2px solid #0F172A;
  padding-bottom: 4px;
  margin: 0 0 8px 0;
  letter-spacing: -0.01em;
}}

.fm-h2 {{
  font-size: 10.5pt;
  font-weight: 700;
  color: #0F172A;
  margin: 10px 0 4px 0;
  display: flex;
  align-items: center;
  gap: 6px;
}}

.fm-h2::before {{
  content: "";
  width: 3.5px;
  height: 11px;
  background: #D97706;
  border-radius: 2px;
  display: inline-block;
}}

.fm-p {{
  font-size: 8.8pt;
  line-height: 1.5;
  color: #334155;
  margin: 0 0 6px 0;
}}

.fm-grid-2 {{
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin: 6px 0 8px 0;
}}

.fm-card {{
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  border-radius: 6px;
  padding: 8px 10px;
}}

.fm-list {{
  margin: 2px 0 0 0;
  padding-left: 15px;
  font-size: 8.5pt;
  color: #334155;
  line-height: 1.48;
}}

.fm-list li {{
  margin-bottom: 2px;
}}

.guide-table {{
  width: 100%;
  border-collapse: collapse;
  font-size: 8.3pt;
  margin: 5px 0 8px 0;
  border: 1px solid #CBD5E1;
  border-radius: 5px;
  overflow: hidden;
}}

.guide-table th {{
  background: #0F172A;
  color: #FFFFFF;
  text-align: left;
  padding: 5px 8px;
  font-weight: 600;
}}

.guide-table td {{
  padding: 4.5px 8px;
  border-top: 1px solid #E2E8F0;
  vertical-align: middle;
}}

.guide-table tr:nth-child(even) td {{
  background: #F8FAFC;
}}

/* ── Clickable Table of Contents ── */
.toc-list {{
  margin-top: 6px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}}

.toc-row {{
  display: flex;
  align-items: baseline;
  text-decoration: none;
  color: #1E293B;
  padding: 5px 8px;
  border-radius: 4px;
  font-size: 9.2pt;
}}

.toc-row:nth-child(even) {{
  background: #F8FAFC;
}}

.toc-row-extra {{
  margin-top: 4px;
  border-top: 1px dashed #CBD5E1;
  padding-top: 7px;
  font-weight: 700;
}}

.toc-num {{
  font-family: 'Noto Sans Mono', monospace;
  font-size: 8.5pt;
  font-weight: 700;
  color: #D97706;
  width: 28px;
  flex-shrink: 0;
}}

.toc-name {{
  font-weight: 600;
  color: #0F172A;
}}

.toc-cnt {{
  font-weight: 400;
  color: #64748B;
  font-size: 8.2pt;
}}

.toc-dots {{
  flex: 1;
  border-bottom: 1px dotted #94A3B8;
  margin: 0 8px;
  min-width: 14px;
}}

.toc-pg {{
  font-family: 'Noto Sans Mono', monospace;
  font-weight: 700;
  font-size: 8.8pt;
  color: #0F172A;
  flex-shrink: 0;
}}

/* ── Chapter Header (Compact, Modern, Flows Continuously) ── */
.chapter-section {{
  margin-bottom: 12px;
}}

.chapter-header {{
  background: #0F172A;
  color: #FFFFFF;
  padding: 8px 12px;
  border-left: 4px solid #F59E0B;
  border-radius: 4px;
  margin: 14px 0 8px 0;
  break-inside: avoid;
  page-break-inside: avoid;
  break-after: avoid;
  page-break-after: avoid;
}}

.chapter-section:first-child .chapter-header {{
  margin-top: 0;
}}

.ch-top-row {{
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2px;
}}

.ch-badge {{
  font-size: 7pt;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: #FBBF24;
}}

.ch-range {{
  font-size: 7pt;
  color: #CBD5E1;
  font-family: 'Noto Sans Mono', monospace;
}}

.ch-title {{
  font-size: 13pt;
  font-weight: 800;
  margin: 0;
  line-height: 1.25;
  color: #FFFFFF;
}}

.ch-sub {{
  font-size: 7.9pt;
  color: #CBD5E1;
  margin: 2px 0 0 0;
  line-height: 1.35;
}}

/* ── Question Items (Clean, Consistent Hierarchy) ── */
.q-list {{
  display: flex;
  flex-direction: column;
  gap: 0;
}}

.q-item {{
  padding: 5.5px 2px 6px 2px;
  border-bottom: 0.75px solid #E2E8F0;
  break-inside: avoid;
  page-break-inside: avoid;
}}

.q-head {{
  font-size: 9pt;
  font-weight: 700;
  color: #0F172A;
  line-height: 1.34;
  margin-bottom: 2px;
}}

.q-id {{
  color: #0F172A;
  font-family: 'Inter', sans-serif;
  font-weight: 800;
}}

.q-meta {{
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 7.2pt;
  color: #475569;
  margin-bottom: 2.5px;
  flex-wrap: wrap;
}}

.stars {{
  font-size: 7.8pt;
  letter-spacing: 0.5px;
  line-height: 1;
}}

.sf {{
  color: #D97706;
}}

.se {{
  color: #CBD5E1;
}}

.sep {{
  color: #CBD5E1;
}}

.diff-pill {{
  font-weight: 600;
  padding: 0.5px 5px;
  border-radius: 3px;
  font-size: 6.7pt;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}}

.diff-basic {{
  background: #F1F5F9;
  color: #334155;
  border: 0.5px solid #CBD5E1;
}}

.diff-inter {{
  background: #FFFBEB;
  color: #92400E;
  border: 0.5px solid #FCD34D;
}}

.diff-adv {{
  background: #FEF2F2;
  color: #991B1B;
  border: 0.5px solid #FCA5A5;
}}

.topic-lbl {{
  color: #475569;
  font-weight: 600;
}}

.q-ans {{
  font-size: 8.3pt;
  line-height: 1.44;
  color: #334155;
  white-space: pre-line;
  overflow-wrap: anywhere;
}}

.ans-lbl {{
  font-weight: 700;
  color: #0F172A;
}}

/* Inline code */
.ic {{
  font-family: 'Noto Sans Mono', 'Noto Sans Bengali', monospace;
  font-size: 7.5pt;
  background: #F1F5F9;
  color: #0F172A;
  padding: 0.5px 3px;
  border-radius: 2.5px;
  border: 0.4px solid #E2E8F0;
}}

/* ── Final Quick Revision & Closing Page ── */
.closing-section {{
  page-break-before: always;
  break-before: page;
  padding-top: 4mm;
}}

.tip-grid {{
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin: 8px 0 12px 0;
}}

.tip-card {{
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  border-left: 3px solid #0F172A;
  border-radius: 5px;
  padding: 8px 10px;
  font-size: 8.5pt;
  line-height: 1.45;
  break-inside: avoid;
}}

.tip-title {{
  font-weight: 700;
  color: #0F172A;
  margin-bottom: 3px;
  font-size: 8.8pt;
}}

.closing-box {{
  margin-top: 14px;
  background: #0F172A;
  color: #F8FAFC;
  border-radius: 8px;
  padding: 16px 20px;
  border-left: 5px solid #F59E0B;
}}

.closing-box h2 {{
  margin: 0 0 6px 0;
  font-size: 13pt;
  color: #FBBF24;
}}

.closing-box p {{
  margin: 0 0 6px 0;
  font-size: 9pt;
  line-height: 1.55;
  color: #E2E8F0;
}}

.closing-sign {{
  margin-top: 10px;
  font-size: 8.5pt;
  color: #94A3B8;
  font-weight: 600;
  letter-spacing: 0.05em;
}}
</style>
</head>
<body>

<!-- ════════════════════ COVER PAGE ════════════════════ -->
<div class="cover">
  <div class="cover-accent-strip"></div>
  <div class="cover-grid-mark">
    EDITION: BANGLADESH CSE<br>
    QUESTIONS: Q001 – Q500<br>
    FORMAT: BILINGUAL (EN + BN)<br>
    LEVEL: BASIC → ADVANCED
  </div>

  <div>
    <div class="cover-kicker">Technical Interview Preparation Guide</div>
    <h1 class="cover-title">CSE INTERVIEW <span>500</span></h1>
    <div class="cover-bn-title">স্টার রেটেড জব প্রিপারেশন গাইড</div>
    <div class="cover-rule"></div>
    <p class="cover-subtitle">Basic থেকে Advanced | 500 Essential Technical Interview Questions &amp; Answers</p>
    <p class="cover-tagline">Know What Matters. Prepare What Counts.</p>
  </div>

  <div>
    <div class="cover-rating-card">
      <div class="cover-rating-head">Star-Rated Priority System — Preparation Order</div>
      <div class="cover-rating-grid">
        <div class="cr-item"><span class="cr-stars">★★★★★</span><span class="cr-lbl">Must Prepare ({star_counts[5]})</span></div>
        <div class="cr-item"><span class="cr-stars">★★★★☆</span><span class="cr-lbl">Very Important ({star_counts[4]})</span></div>
        <div class="cr-item"><span class="cr-stars">★★★☆☆</span><span class="cr-lbl">Important ({star_counts[3]})</span></div>
        <div class="cr-item"><span class="cr-stars">★★☆☆☆</span><span class="cr-lbl">Additional ({star_counts[2]})</span></div>
        <div class="cr-item"><span class="cr-stars">★☆☆☆☆</span><span class="cr-lbl">Bonus ({star_counts[1]})</span></div>
      </div>
    </div>

    <div class="cover-stats">
      <div><div class="cs-num">500</div><div class="cs-lbl">Unique Q&amp;As</div></div>
      <div><div class="cs-num">10</div><div class="cs-lbl">Core Chapters</div></div>
      <div><div class="cs-num">{star_counts[5]}</div><div class="cs-lbl">5-Star Essentials</div></div>
      <div><div class="cs-num">3</div><div class="cs-lbl">Difficulty Tiers</div></div>
    </div>
  </div>

  <div class="cover-foot">
    <span>CSE INTERVIEW 500 · Bilingual Edition</span>
    <span>Know What Matters. Prepare What Counts.</span>
  </div>
</div>

<!-- ════════════════════ INTRODUCTION & GUIDE ════════════════════ -->
<div class="fm-page">
  <h1 class="fm-h1">Guide Overview &amp; How to Prepare</h1>

  <h2 class="fm-h2">Introduction (পরিচিতি)</h2>
  <p class="fm-p">
    বাংলাদেশের CSE student এবং fresh graduate-দের technical interview প্রস্তুতিকে সহজ, গোছানো ও ফলপ্রসূ করতে তৈরি করা হয়েছে <strong>CSE INTERVIEW 500</strong>। এখানে কোনো অপ্রয়োজনীয় textbook-সুলভ দীর্ঘ আলোচনা নেই—বরং প্রতিটি প্রশ্ন সাজানো হয়েছে প্রকৃত interview-এর ভাষা (English) এবং সহজবোধ্য ব্যাখ্যা (Bangla + standard English technical terms)-এ, যাতে আপনি দ্রুত বুঝতে পারেন এবং interview board-এ আত্মবিশ্বাসের সাথে উত্তর দিতে পারেন।
  </p>

  <div class="fm-grid-2">
    <div class="fm-card">
      <div style="font-weight:700; color:#0F172A; font-size:9pt; margin-bottom:3px;">Who Should Use This Guide?</div>
      <ul class="fm-list">
        <li>Bangladeshi CSE &amp; SWE students</li>
        <li>Fresh graduates &amp; internship applicants</li>
        <li>Entry-level Software Engineer candidates</li>
        <li>Junior Web &amp; Full-Stack Developer applicants</li>
        <li>Last-week technical interview revision</li>
      </ul>
    </div>
    <div class="fm-card">
      <div style="font-weight:700; color:#0F172A; font-size:9pt; margin-bottom:3px;">How to Use This Guide (প্রস্তুতির কৌশল)</div>
      <ul class="fm-list">
        <li><strong>ধাপ ১:</strong> প্রথমে সব <strong>5★ (Must Prepare)</strong> প্রশ্ন শেষ করুন ({star_counts[5]} টি)।</li>
        <li><strong>ধাপ ২:</strong> এরপর প্রতিটি chapter-এর <strong>4★</strong> প্রশ্নগুলো আয়ত্ত করুন ({star_counts[4]} টি)।</li>
        <li><strong>ধাপ ৩:</strong> সময় থাকলে <strong>3★</strong> এবং role-অনুযায়ী <strong>2★–1★</strong> প্রশ্ন দেখুন।</li>
        <li><strong>টিপস:</strong> প্রতিটি উত্তর নিজে English-এ সংক্ষেপে বলার practice করুন।</li>
      </ul>
    </div>
  </div>

  <h2 class="fm-h2">Star Rating System (প্রস্তুতির অগ্রাধিকার)</h2>
  <p class="fm-p">Star rating বোঝায় <strong>প্রশ্নটি interview-এর জন্য কতটা গুরুত্বপূর্ণ</strong>—এটি প্রশ্নের কাঠিন্য নয়।</p>
  <table class="guide-table">
    <thead>
      <tr><th>Rating</th><th>Meaning</th><th>Priority</th><th>Bangla Explanation</th><th>Count</th></tr>
    </thead>
    <tbody>
      <tr><td><span class="sf">★★★★★</span></td><td>Must Prepare</td><td>Essential</td><td>সবচেয়ে গুরুত্বপূর্ণ — interview-এ যাওয়ার আগে অবশ্যই জানতেই হবে</td><td>{star_counts[5]}</td></tr>
      <tr><td><span class="sf">★★★★</span><span class="se">☆</span></td><td>Very Important</td><td>High</td><td>অত্যন্ত গুরুত্বপূর্ণ — technical দক্ষতা যাচাইয়ে প্রায়ই আসে</td><td>{star_counts[4]}</td></tr>
      <tr><td><span class="sf">★★★</span><span class="se">☆☆</span></td><td>Important</td><td>Medium</td><td>গুরুত্বপূর্ণ — conceptual ভিত্তি শক্ত করে</td><td>{star_counts[3]}</td></tr>
      <tr><td><span class="sf">★★</span><span class="se">☆☆☆</span></td><td>Additional Prep</td><td>Supplementary</td><td>অতিরিক্ত প্রস্তুতি — নির্দিষ্ট role বা company অনুযায়ী সহায়ক</td><td>{star_counts[2]}</td></tr>
      <tr><td><span class="sf">★</span><span class="se">☆☆☆☆</span></td><td>Advanced / Bonus</td><td>Optional</td><td>Advanced বা bonus-level ধারণা</td><td>{star_counts[1]}</td></tr>
    </tbody>
  </table>

  <h2 class="fm-h2">Difficulty Levels (কঠিনতার স্তর)</h2>
  <p class="fm-p">Star Rating হলো <strong>প্রস্তুতির অগ্রাধিকার</strong>, আর Difficulty হলো <strong>বিষয়টির কারিগরি জটিলতা</strong>।</p>
  <table class="guide-table">
    <thead>
      <tr><th>Level</th><th>Description</th><th>Count</th></tr>
    </thead>
    <tbody>
      <tr><td><span class="diff-pill diff-basic">Basic</span></td><td>মৌলিক সংজ্ঞা, core concept এবং fresher-দের জন্য সাধারণ প্রশ্ন</td><td>{diff_counts["Basic"]}</td></tr>
      <tr><td><span class="diff-pill diff-inter">Intermediate</span></td><td>তুলনা, trade-off, practical behavior ও বাস্তব প্রয়োগভিত্তিক প্রশ্ন</td><td>{diff_counts["Intermediate"]}</td></tr>
      <tr><td><span class="diff-pill diff-adv">Advanced</span></td><td>গভীর architecture, concurrency, scaling বা optimization-ভিত্তিক প্রশ্ন</td><td>{diff_counts["Advanced"]}</td></tr>
    </tbody>
  </table>
</div>

<!-- ════════════════════ TABLE OF CONTENTS ════════════════════ -->
<div class="fm-page">
  <h1 class="fm-h1">Table of Contents</h1>
  <p class="fm-p">প্রতিটি chapter-এ প্রশ্নগুলো সাজানো হয়েছে <strong>5★ → 1★ অগ্রাধিকার</strong> এবং <strong>Basic → Advanced</strong> ক্রমানুসারে। যেকোনো chapter-এ click করে সরাসরি চলে যেতে পারবেন।</p>
  <div class="toc-list">
    {"".join(toc_rows)}
  </div>
</div>

<!-- ════════════════════ 10 CHAPTERS (Q001–Q500) ════════════════════ -->
<main>
  {"".join(chapters_html)}
</main>

<!-- ════════════════════ QUICK REVISION & CLOSING ════════════════════ -->
<section class="closing-section" id="quick-revision">
  <h1 class="fm-h1">Final Quick Revision &amp; Preparation Tips</h1>
  <p class="fm-p">Interview-এর আগের ২৪ থেকে ৪৮ ঘণ্টায় পুরো ৫০০টি প্রশ্ন আবার পড়া সম্ভব নয়—তাই নিচের কৌশল অনুসরণ করে smartভাবে revise করুন।</p>

  <div class="tip-grid">
    <div class="tip-card">
      <div class="tip-title">1. Start with 5★ Questions ({star_counts[5]} items)</div>
      প্রতিটি chapter-এর শুরুতেই 5★ প্রশ্নগুলো সাজানো আছে। Interview-এর আগের দিন প্রথমেই Programming, OOP, DSA, DBMS, SQL এবং আপনার target stack (যেমন Web/MERN)-এর 5★ প্রশ্নগুলো একবার চোখ বুলিয়ে নিন।
    </div>
    <div class="tip-card">
      <div class="tip-title">2. Explain Out Loud in 30 Seconds</div>
      শুধু চোখ দিয়ে পড়লে উত্তর মনে থাকে না। প্রতিটি প্রশ্ন দেখে নিজের ভাষায় ২০–৩০ সেকেন্ডের মধ্যে English-এ মূল কথাটি + একটি ছোট বাস্তব উদাহরণ বলার practice করুন।
    </div>
    <div class="tip-card">
      <div class="tip-title">3. Know the "Why" and Trade-offs</div>
      Interviewer-রা শুধু সংজ্ঞা নয়, তুলনা জানতে চান—যেমন TCP vs UDP, Stack vs Heap, SQL vs NoSQL, INNER vs LEFT JOIN, Process vs Thread, বা <code class="ic">==</code> vs <code class="ic">===</code>। পার্থক্যগুলো পরিষ্কারভাবে বলুন।
    </div>
    <div class="tip-card">
      <div class="tip-title">4. Be Honest When You Don't Know</div>
      কোনো প্রশ্ন না জানলে অনুমান করে ভুল উত্তর দেবেন না। বিনয়ের সাথে বলুন আপনি এখনই পুরোপুরি নিশ্চিত নন, তবে সংশ্লিষ্ট ধারণাটি কীভাবে চিন্তা করবেন তা সংক্ষেপে ব্যাখ্যা করুন।
    </div>
    <div class="tip-card">
      <div class="tip-title">5. Review Your Own Projects</div>
      Resume-এ থাকা প্রতিটি project-এর database schema, authentication flow, API design এবং সবচেয়ে কঠিন bug কীভাবে সমাধান করেছিলেন তা এই গাইডের concept-গুলোর সাথে মিলিয়ে প্রস্তুত করুন।
    </div>
    <div class="tip-card">
      <div class="tip-title">6. Practice Core Queries &amp; Logic</div>
      Basic coding (array, string, hashing, two-pointer) এবং সাধারণ SQL query (duplicate rows, second highest salary, JOIN, GROUP BY/HAVING) হাতে লিখে practice করুন—whiteboard বা live coding-এ এটি বড় পার্থক্য গড়ে দেয়।
    </div>
  </div>

  <h2 class="fm-h2">Chapter-Wise Summary</h2>
  <table class="guide-table">
    <thead>
      <tr><th>#</th><th>Chapter</th><th>Total</th><th>5★</th><th>4★</th><th>3★</th><th>2★</th><th>1★</th></tr>
    </thead>
    <tbody>
      {"".join(
          f'<tr><td>{i:02d}</td><td>{esc(ch)}</td><td><strong>{len(by_ch[ch])}</strong></td>'
          f'<td>{sum(1 for x in by_ch[ch] if x["stars"]==5)}</td>'
          f'<td>{sum(1 for x in by_ch[ch] if x["stars"]==4)}</td>'
          f'<td>{sum(1 for x in by_ch[ch] if x["stars"]==3)}</td>'
          f'<td>{sum(1 for x in by_ch[ch] if x["stars"]==2)}</td>'
          f'<td>{sum(1 for x in by_ch[ch] if x["stars"]==1)}</td></tr>'
          for i, ch in enumerate(CHAPTER_ORDER, 1)
      )}
    </tbody>
  </table>

  <div class="closing-box">
    <h2>Know What Matters. Prepare What Counts.</h2>
    <p>
      Technical interview-এ সফল হওয়ার জন্য সবকিছু মুখস্থ করার দরকার নেই—দরকার সঠিক বিষয়গুলো পরিষ্কারভাবে বোঝা এবং আত্মবিশ্বাসের সাথে প্রকাশ করা। প্রথমে এই গাইডের <strong>{star_counts[5]}টি 5-star প্রশ্ন</strong> সম্পূর্ণ আয়ত্ত করুন, তারপর ধাপে ধাপে 4-star, 3-star এবং বাকি প্রশ্নগুলো revise করুন।
    </p>
    <p>
      নিয়মিত অনুশীলন, স্পষ্ট চিন্তাভাবনা এবং মৌলিক ধারণার ওপর শক্ত দখল আপনাকে যেকোনো fresher technical interview-এ এগিয়ে রাখবে। আপনার আগামীর ইন্টারভিউ এবং ক্যারিয়ারের জন্য রইল আন্তরিক শুভকামনা!
    </p>
    <div class="closing-sign">CSE INTERVIEW 500 · স্টার রেটেড জব প্রিপারেশন গাইড</div>
  </div>
</section>

</body>
</html>
"""


def find_chrome() -> str | None:
    for c in CHROME_CANDIDATES:
        if os.path.exists(c):
            return c
    return None


def render_pdf(html_path: Path, pdf_path: Path, *, with_footer: bool = True, page_ranges: str = "") -> None:
    chrome = find_chrome()
    footer_template = (
        '<div style="width:100%; padding: 0 12mm 3.5mm 12mm; display:flex; '
        'justify-content:space-between; align-items:center; font-size:7.2pt; '
        'color:#64748B; font-family: sans-serif; box-sizing:border-box;">'
        '<span>CSE INTERVIEW 500 · Know What Matters. Prepare What Counts.</span>'
        '<span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span>'
        "</div>"
    )
    with sync_playwright() as p:
        kwargs: dict[str, Any] = {
            "headless": True,
            "args": ["--no-sandbox", "--disable-gpu"],
        }
        if chrome:
            kwargs["executable_path"] = chrome
        browser = p.chromium.launch(**kwargs)
        try:
            page = browser.new_page()
            page.goto(html_path.resolve().as_uri(), wait_until="networkidle")
            page.evaluate("() => document.fonts.ready")
            pdf_kwargs: dict[str, Any] = {
                "path": str(pdf_path),
                "format": "A4",
                "print_background": True,
                "display_header_footer": with_footer,
                "header_template": "<div></div>",
                "footer_template": footer_template,
                "margin": {
                    "top": "13mm",
                    "right": "12mm",
                    "bottom": "14mm",
                    "left": "12mm",
                },
                "prefer_css_page_size": True,
            }
            if page_ranges:
                pdf_kwargs["page_ranges"] = page_ranges
            page.pdf(**pdf_kwargs)
        finally:
            browser.close()


def overlay_clean_cover(cover_pdf: Path, target_pdf: Path) -> None:
    """Replace page 1 of target_pdf with spotless no-footer cover page while preserving all internal links."""
    tgt = fitz.open(str(target_pdf))
    cov = fitz.open(str(cover_pdf))
    try:
        page1 = tgt[0]
        # Wipe page 1 content/footer and stamp clean cover page visually on top
        page1.show_pdf_page(page1.rect, cov, 0, overlay=True)
        tmp_out = target_pdf.with_suffix(".tmp.pdf")
        tgt.save(str(tmp_out), garbage=3, deflate=True)
    finally:
        cov.close()
        tgt.close()
    tmp_out.replace(target_pdf)


def extract_toc_pages(pdf_path: Path) -> dict[str, int]:
    doc = fitz.open(str(pdf_path))
    try:
        mapping: dict[str, int] = {}
        # TOC is on page 3 (index 2)
        for lnk in doc[2].get_links():
            nd = lnk.get("nameddest", "")
            if nd and "page" in lnk:
                mapping[nd] = lnk["page"] + 1
        return mapping
    finally:
        doc.close()


def main() -> None:
    items = json.loads(JSON_PATH.read_text(encoding="utf-8"))
    assert len(items) == 500, f"Expected 500 items, got {len(items)}"

    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td)
        p1_html = tmp / "p1.html"
        p1_pdf = tmp / "p1.pdf"
        p2_html = tmp / "p2.html"
        cover_pdf = tmp / "cover.pdf"

        print("Pass 1: Computing exact clickable TOC page numbers...")
        p1_html.write_text(build_html(items, {}), encoding="utf-8")
        render_pdf(p1_html, p1_pdf)
        toc_pages = extract_toc_pages(p1_pdf)
        print("TOC destinations:", toc_pages)

        print(f"Pass 2: Generating final PDF -> {PDF_PATH}")
        p2_html.write_text(build_html(items, toc_pages), encoding="utf-8")
        render_pdf(p2_html, PDF_PATH)

        toc_check = extract_toc_pages(PDF_PATH)
        if toc_check != toc_pages:
            print("Page numbers shifted; running Pass 3...")
            p2_html.write_text(build_html(items, toc_check), encoding="utf-8")
            render_pdf(p2_html, PDF_PATH)

        # Render spotless cover page (no footer) and overlay cleanly on page 1
        render_pdf(p2_html, cover_pdf, with_footer=False, page_ranges="1")
        overlay_clean_cover(cover_pdf, PDF_PATH)

    doc = fitz.open(str(PDF_PATH))
    n = len(doc)
    doc.close()
    print(f"SUCCESS: {PDF_PATH} ({n} pages, {PDF_PATH.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
