#!/usr/bin/env python3
"""
build.py — Print-ready A4 CSE Ebook compiler for CSRecall.

Pipeline:
  1. Load all 12 chapter JSON files from src/data/chapters/ in numeric order (1–12).
  2. Deduplicate repeated keyPoints, codeSnippets, flashcards, and traps per topic
     while gracefully handling optional/missing fields.
  3. Generate a single high-contrast HTML+CSS book using CSRecall's sky-blue/cyan
     and deep-ink (#090D16 / #0F172A) design system with embedded local Noto fonts
     (Noto Sans, Noto Sans Bengali, Noto Sans Mono) and /public/logo.png.
  4. Render via Playwright + Chromium in 2 passes for exact clickable TOC page numbers.
  5. Stamp a subtle, low-opacity diagonal CSRECALL watermark + running chapter headers
     and page numbers on pages 2..N via PyMuPDF (keeping Page 1 cover clean).
  6. Output: dist/CS-Concepts-Made-Visual-Recall-Book.pdf
"""

from __future__ import annotations

import base64
import html
import json
import os
import re
import sys
import tempfile
from pathlib import Path
from typing import Any

import pymupdf as fitz  # PyMuPDF
from playwright.sync_api import sync_playwright

# ─── Paths & Book Identity ────────────────────────────────────────────────────

ROOT_DIR = Path(__file__).resolve().parent
CHAPTERS_DIR = ROOT_DIR / "src" / "data" / "chapters"
FONTS_DIR = ROOT_DIR / "fonts"
PUBLIC_DIR = ROOT_DIR / "public"
DIST_DIR = ROOT_DIR / "dist"
OUTPUT_PDF = DIST_DIR / "CS-Concepts-Made-Visual-Recall-Book.pdf"

BOOK_TITLE = "CSRecall: CS Concepts Made Visual Ebook"
BOOK_TAGLINE = "Understand Deeper. Recall Faster."
BOOK_DESCRIPTION_BN = (
    "বাংলাদেশি CSE শিক্ষার্থী ও ফ্রেশারদের জন্য কমপ্লিট হ্যান্ডবুক — "
    "ভিজ্যুয়াল নোটস, ফ্ল্যাশকার্ড রিভিশন ও ইন্টারভিউ ট্র্যাপস এক মলাটে (অধ্যায় ১–১২)।"
)
BOOK_EDITION_FOOTER = "CSRecall Press • 12 Core Chapters • Print & Study Edition"
WATERMARK_TEXT = "CSRECALL"

CHROME_CANDIDATES = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
]


# ─── Helpers ──────────────────────────────────────────────────────────────────

def esc(val: Any) -> str:
    return html.escape("" if val is None else str(val), quote=True)


def strip_leading_emoji(text: str) -> str:
    return re.sub(r"^[\U00010000-\U0010ffff\u2600-\u27bf\ufe0f\s]+", "", text or "").strip()


def to_bn_digits(num: int | str) -> str:
    trans = str.maketrans("0123456789", "০১২৩৪৫৬৭৮৯")
    return str(num).translate(trans)


def load_logo_data_uri() -> str:
    """Prefer crisp vector logo.svg, falling back to optimized logo.png / logo.jpeg."""
    for fname, mime in [
        ("logo.png", "image/png"),
        ("logo.svg", "image/svg+xml"),
        ("logo.jpeg", "image/jpeg"),
    ]:
        p = PUBLIC_DIR / fname
        if p.exists():
            b64 = base64.b64encode(p.read_bytes()).decode("ascii")
            return f"data:{mime};base64,{b64}"
    return ""


def load_all_chapters() -> list[dict[str, Any]]:
    """Load all 12 JSON chapter files in numeric order (1..12)."""
    if not CHAPTERS_DIR.exists():
        raise FileNotFoundError(f"Chapters directory not found: {CHAPTERS_DIR}")

    chapters: list[dict[str, Any]] = []
    for path in sorted(CHAPTERS_DIR.glob("*.json")):
        raw = json.loads(path.read_text(encoding="utf-8"))
        if not isinstance(raw, dict):
            continue
        chapters.append(raw)

    chapters.sort(key=lambda c: int(c.get("chapterNumber", 999)))
    return chapters


def dedupe_strings(items: list[str] | None) -> list[str]:
    seen: set[str] = set()
    out: list[str] = []
    for raw in items or []:
        cleaned = re.sub(r"^([•\-*✦→]|->)\s*", "", str(raw or "").strip())
        key = re.sub(r"\s+", " ", cleaned).lower()
        if cleaned and key not in seen:
            seen.add(key)
            out.append(cleaned)
    return out


def dedupe_by_key(items: list[dict[str, Any]] | None, key_fields: tuple[str, ...]) -> list[dict[str, Any]]:
    seen: set[str] = set()
    out: list[dict[str, Any]] = []
    for item in items or []:
        if not isinstance(item, dict):
            continue
        parts = [re.sub(r"\s+", " ", str(item.get(f, "") or "")).strip().lower() for f in key_fields]
        sig = "|".join(parts)
        if sig.strip("|") and sig not in seen:
            seen.add(sig)
            out.append(item)
    return out


def chapter_counts(ch: dict[str, Any]) -> tuple[int, int, int]:
    """Return (topic_count, flashcard_count, trap_count) for a chapter."""
    topics = 0
    flashcards = 0
    traps = 0
    seen_fc: set[str] = set()
    seen_tr: set[str] = set()
    for sec in ch.get("sections") or []:
        for top in sec.get("topics") or []:
            tid = str(top.get("id", ""))
            title = str(top.get("title", ""))
            is_container = bool(
                re.search(r"flashcard|trap|checklist", tid + " " + title, re.I)
                or (top.get("flashcards") and not top.get("explanation"))
            )
            if not is_container:
                topics += 1
            for fc in top.get("flashcards") or []:
                k = str(fc.get("question") or fc.get("id") or "").strip().lower()
                if k and k not in seen_fc:
                    seen_fc.add(k)
                    flashcards += 1
            for tr in top.get("traps") or []:
                k = str(tr.get("statement") or tr.get("id") or "").strip().lower()
                if k and k not in seen_tr:
                    seen_tr.add(k)
                    traps += 1
    return topics, flashcards, traps


# ─── HTML Rendering ───────────────────────────────────────────────────────────

def render_explanation(text: str) -> str:
    """Format explanation lines cleanly into paragraphs and bullet/numbered lists."""
    lines = [ln.strip() for ln in (text or "").split("\n") if ln.strip()]
    if not lines:
        return ""

    blocks: list[str] = []
    bullet_buf: list[str] = []
    num_buf: list[str] = []

    def flush_lists() -> None:
        if bullet_buf:
            blocks.append("<ul class='exp-list'>" + "".join(bullet_buf) + "</ul>")
            bullet_buf.clear()
        if num_buf:
            blocks.append("<ol class='exp-num-list'>" + "".join(num_buf) + "</ol>")
            num_buf.clear()

    for line in lines:
        m_num = re.match(r"^(?:-\s*)?(\d+|[১-৯]+)[.)]\s+(.+)$", line)
        if m_num:
            if bullet_buf:
                flush_lists()
            num_buf.append(f"<li>{esc(m_num.group(2))}</li>")
            continue

        m_bul = re.match(r"^(?:→|->|-(?!>)|\*|•)\s*(.+)$", line)
        if m_bul:
            if num_buf:
                flush_lists()
            body = m_bul.group(1).strip()
            colon = body.find(":")
            if 0 < colon <= 44:
                term = esc(body[:colon].strip())
                desc = esc(body[colon + 1 :].strip())
                bullet_buf.append(f"<li><strong>{term}:</strong> {desc}</li>")
            else:
                bullet_buf.append(f"<li>{esc(body)}</li>")
            continue

        flush_lists()
        m_def = re.match(r"^([A-Za-z][A-Za-z0-9\s/_\-()]{1,36}):\s*(.+)$", line)
        if m_def:
            blocks.append(
                f"<p class='body-p def-line'><strong>{esc(m_def.group(1))}:</strong> "
                f"{esc(m_def.group(2))}</p>"
            )
        else:
            blocks.append(f"<p class='body-p'>{esc(line)}</p>")

    flush_lists()
    return "\n".join(blocks)


def render_topic(
    top: dict[str, Any],
    seen_chapter_codes: set[str],
    seen_chapter_traps: set[str],
    seen_chapter_cards: set[str],
) -> str:
    parts: list[str] = []
    title = strip_leading_emoji(str(top.get("title") or "Untitled Topic"))
    parts.append(f"<div class='topic-block'>")
    parts.append(f"<h3 class='topic-title'>{esc(title)}</h3>")

    # 1. সহজ কথায় (replaces raw TL;DR)
    tldr = (top.get("tldr") or "").strip()
    if tldr:
        parts.append(
            "<div class='callout-tldr'>"
            "<span class='pill-tldr'>সহজ কথায়</span>"
            f"<span class='tldr-body'>{esc(tldr)}</span>"
            "</div>"
        )

    # 2. Core explanation
    explanation = (top.get("explanation") or "").strip()
    if explanation:
        parts.append(render_explanation(explanation))

    # 3. Key Takeaways (মূল কথা)
    kps = dedupe_strings(top.get("keyPoints"))
    if kps:
        parts.append("<div class='field-block'>")
        parts.append("<div class='sub-label'>মূল কথা (Key Takeaways)</div>")
        parts.append(
            "<ul class='kp-list'>"
            + "".join(f"<li>{esc(kp)}</li>" for kp in kps)
            + "</ul>"
        )
        parts.append("</div>")

    # 4. Examples
    examples = dedupe_strings(top.get("examples"))
    if examples:
        parts.append("<div class='field-block'>")
        parts.append("<div class='sub-label'>উদাহরণ (Examples)</div>")
        parts.append(
            "".join(f"<pre class='example-box'>{esc(ex)}</pre>" for ex in examples)
        )
        parts.append("</div>")

    # 5. Code Snippets (deduplicated per chapter)
    snippets = dedupe_by_key(top.get("codeSnippets"), ("code",))
    rendered_snippets: list[str] = []
    for sn in snippets:
        code = str(sn.get("code") or "").rstrip()
        if not code:
            continue
        sig = re.sub(r"\s+", "", code)
        if sig in seen_chapter_codes:
            continue
        seen_chapter_codes.add(sig)
        lang = str(sn.get("language") or "CODE").upper()
        cap = str(sn.get("explanation") or "").strip()
        cap_html = f"<div class='code-caption'>{esc(cap)}</div>" if cap else ""
        rendered_snippets.append(
            "<div class='code-wrap'>"
            f"<div class='code-header'>{esc(lang)}</div>"
            f"<pre class='code-pre'><code>{esc(code)}</code></pre>"
            f"{cap_html}"
            "</div>"
        )
    if rendered_snippets:
        parts.append("<div class='field-block'>" + "".join(rendered_snippets) + "</div>")

    # 6. Comparison Tables
    for tbl in top.get("comparisons") or []:
        if not isinstance(tbl, dict):
            continue
        headers = tbl.get("headers") or []
        rows = tbl.get("rows") or []
        if not headers and not rows:
            continue
        t_title = str(tbl.get("title") or "").strip()
        parts.append("<div class='table-wrap'>")
        if t_title:
            parts.append(f"<div class='table-title'>{esc(t_title)}</div>")
        parts.append("<table class='cmp-table'><thead><tr>")
        for h in headers:
            parts.append(f"<th>{esc(h)}</th>")
        parts.append("</tr></thead><tbody>")
        for row in rows:
            parts.append("<tr>")
            for cell in row:
                parts.append(f"<td>{esc(cell)}</td>")
            parts.append("</tr>")
        parts.append("</tbody></table></div>")

    # 7. Memory Map (if present)
    mm = top.get("memoryMap")
    if isinstance(mm, dict) and mm.get("nodes"):
        nodes = mm.get("nodes") or []
        parts.append("<div class='mm-box'>")
        parts.append("<div class='sub-label'>মেমোরি ও কনসেপ্ট ম্যাপ (Memory Notes)</div>")
        parts.append("<div class='mm-grid'>")
        for nd in nodes:
            lbl = esc(nd.get("label") or "")
            desc = esc(nd.get("description") or "")
            parts.append(
                f"<div class='mm-node'><div class='mm-lbl'>{lbl}</div>"
                + (f"<div class='mm-desc'>{desc}</div>" if desc else "")
                + "</div>"
            )
        parts.append("</div></div>")

    # 8. Concept Questions & Answers
    qas = dedupe_by_key(top.get("questions"), ("question",))
    if qas:
        parts.append("<div class='field-block'>")
        parts.append("<div class='sub-label'>গুরুত্বপূর্ণ প্রশ্নোত্তর (Interview Q&amp;A)</div>")
        for qa in qas:
            q = esc(qa.get("question") or "")
            a = esc(qa.get("answer") or "")
            if not q:
                continue
            parts.append(
                "<div class='qa-card'>"
                f"<div class='qa-q'><span class='badge-q'>Q</span>{q}</div>"
                f"<div class='qa-a'><span class='badge-a'>A</span>{a}</div>"
                "</div>"
            )
        parts.append("</div>")

    # 9. Flashcards / Recall Q&As (deduplicated per chapter)
    cards = dedupe_by_key(top.get("flashcards"), ("question",))
    rendered_cards: list[str] = []
    for fc in cards:
        q = str(fc.get("question") or "").strip()
        a = str(fc.get("answer") or "").strip()
        sig = q.lower()
        if not q or sig in seen_chapter_cards:
            continue
        seen_chapter_cards.add(sig)
        rendered_cards.append(
            "<div class='fc-card'>"
            f"<div class='fc-q'><strong>Q:</strong> {esc(q)}</div>"
            f"<div class='fc-a'><strong>A:</strong> {esc(a)}</div>"
            "</div>"
        )
    if rendered_cards:
        parts.append("<div class='field-block'>")
        parts.append("<div class='sub-label'>ফ্ল্যাশকার্ড রিভিশন (Rapid Recall)</div>")
        parts.append("<div class='fc-grid'>" + "".join(rendered_cards) + "</div>")
        parts.append("</div>")

    # 10. Interview Traps (deduplicated per chapter)
    traps = dedupe_by_key(top.get("traps"), ("statement",))
    rendered_traps: list[str] = []
    for tr in traps:
        stmt = str(tr.get("statement") or "").strip()
        expl = str(tr.get("explanation") or "").strip()
        sig = stmt.lower()
        if not stmt or sig in seen_chapter_traps:
            continue
        seen_chapter_traps.add(sig)
        cat = str(tr.get("category") or "interview-gotcha").upper()
        rendered_traps.append(
            "<div class='trap-card'>"
            f"<div class='trap-cat'>{esc(cat)}</div>"
            f"<div class='trap-stmt'>{esc(stmt)}</div>"
            f"<div class='trap-expl'>{esc(expl)}</div>"
            "</div>"
        )
    if rendered_traps:
        parts.append("<div class='field-block'>")
        parts.append("<div class='sub-label sub-label-trap'>ইন্টারভিউ ট্র্যাপস (Interview Traps)</div>")
        parts.append("".join(rendered_traps))
        parts.append("</div>")

    parts.append("</div>")
    return "\n".join(parts)


def build_html(chapters: list[dict[str, Any]], toc_pages: dict[int, int]) -> str:
    font_sans = (FONTS_DIR / "NotoSans.ttf").resolve().as_uri()
    font_bn = (FONTS_DIR / "NotoSansBengali.ttf").resolve().as_uri()
    font_mono = (FONTS_DIR / "NotoSansMono.ttf").resolve().as_uri()
    logo_uri = load_logo_data_uri()

    total_topics = 0
    total_cards = 0
    total_traps = 0
    toc_rows: list[str] = []
    chapters_html_parts: list[str] = []

    for ch in chapters:
        num = int(ch.get("chapterNumber", 0))
        clean_title = strip_leading_emoji(str(ch.get("title") or f"Chapter {num}"))
        desc = str(ch.get("description") or "").strip()
        mins = int(ch.get("estimatedMinutes") or 20)
        t_cnt, fc_cnt, tr_cnt = chapter_counts(ch)
        total_topics += t_cnt
        total_cards += fc_cnt
        total_traps += tr_cnt

        pg = toc_pages.get(num, "")
        pg_label = str(pg) if pg else "—"

        toc_rows.append(
            f"<a class='toc-row' href='#ch-{num}'>"
            f"<span class='toc-num'>CH {num:02d}</span>"
            f"<span class='toc-main'>"
            f"<span class='toc-title'>{esc(clean_title)}</span>"
            f"<span class='toc-meta'>{t_cnt} Topics · {fc_cnt} Cards · {tr_cnt} Traps</span>"
            f"</span>"
            f"<span class='toc-dots'></span>"
            f"<span class='toc-page-num'>{esc(pg_label)}</span>"
            f"</a>"
        )

        # Deduplication sets scoped per chapter
        seen_codes: set[str] = set()
        seen_traps: set[str] = set()
        seen_cards: set[str] = set()

        sec_parts: list[str] = []
        for sec in ch.get("sections") or []:
            s_title = strip_leading_emoji(str(sec.get("title") or ""))
            s_desc = str(sec.get("description") or "").strip()
            topics_rendered = [
                render_topic(t, seen_codes, seen_traps, seen_cards)
                for t in (sec.get("topics") or [])
                if isinstance(t, dict)
            ]
            if not topics_rendered:
                continue
            sec_parts.append(
                "<section class='section-block'>"
                + (
                    "<div class='section-head'>"
                    f"<span class='section-bar'></span>"
                    f"<h2 class='section-title'>{esc(s_title)}</h2>"
                    "</div>"
                    if s_title
                    else ""
                )
                + (f"<p class='section-desc'>{esc(s_desc)}</p>" if s_desc else "")
                + "\n".join(topics_rendered)
                + "</section>"
            )

        chapters_html_parts.append(
            f"<div class='chapter-wrap' id='ch-{num}'>"
            "<div class='chapter-opener'>"
            "<div class='chapter-band'>"
            "<div class='chapter-band-top'>"
            f"<span class='chapter-num'>CHAPTER {num:02d}</span>"
            f"<span class='chapter-time'>~{to_bn_digits(mins)} মিনিট · {t_cnt} Topics · {fc_cnt} Cards · {tr_cnt} Traps</span>"
            "</div>"
            f"<h1 class='chapter-title'>{esc(clean_title)}</h1>"
            "</div>"
            "<div class='chapter-cyan-rule'></div>"
            + (f"<p class='chapter-desc'>{esc(desc)}</p>" if desc else "")
            + "</div>"
            + "\n".join(sec_parts)
            + "</div>"
        )

    logo_img_html = (
        f'<img class="cover-logo" src="{logo_uri}" alt="CSRecall Logo" />'
        if logo_uri
        else ""
    )

    return f"""<!DOCTYPE html>
<html lang="bn">
<head>
<meta charset="UTF-8" />
<title>{esc(BOOK_TITLE)}</title>
<style>
@font-face {{
  font-family: 'Noto Sans';
  src: url('{font_sans}') format('truetype');
  font-weight: 100 900;
  font-display: block;
}}
@font-face {{
  font-family: 'Noto Sans Bengali';
  src: url('{font_bn}') format('truetype');
  font-weight: 100 900;
  font-display: block;
}}
@font-face {{
  font-family: 'Noto Sans Mono';
  src: url('{font_mono}') format('truetype');
  font-weight: 100 900;
  font-display: block;
}}

* {{ box-sizing: border-box; }}

@page {{
  size: A4;
  margin: 18mm 16mm 18mm 16mm;
}}

@page :first {{
  margin: 0;
}}

body {{
  margin: 0;
  padding: 0;
  font-family: 'Noto Sans', 'Noto Sans Bengali', sans-serif;
  font-size: 9.8pt;
  line-height: 1.55;
  color: #0F172A;
  background: transparent;
}}

.page-watermark {{
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%) rotate(-34deg);
  font-family: 'Noto Sans Mono', sans-serif;
  font-size: 64pt;
  font-weight: 900;
  letter-spacing: 0.16em;
  color: rgba(15, 23, 42, 0.045);
  white-space: nowrap;
  pointer-events: none;
  z-index: 0;
  user-select: none;
}}

.toc-page, main {{
  position: relative;
  z-index: 1;
}}

/* ── Cover Page (Full-bleed A4, crisp sky-blue/cyan & deep ink, NO watermark) ── */
.cover-page {{
  width: 210mm;
  height: 297mm;
  padding: 22mm 20mm 18mm 20mm;
  background: linear-gradient(155deg, #EFF8FF 0%, #FFFFFF 48%, #E0F2FE 100%);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: relative;
  z-index: 10;
  overflow: hidden;
  page-break-after: always;
  break-after: page;
}}

.cover-top-stripe {{
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 7mm;
  background: linear-gradient(90deg, #2563EB 0%, #06B6D4 60%, #0EA5E9 100%);
}}

.cover-accent-orb {{
  position: absolute;
  top: -32mm; right: -28mm;
  width: 110mm; height: 110mm;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(6,182,212,0.18) 0%, rgba(37,99,235,0.06) 55%, transparent 72%);
}}

.cover-brand-row {{
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 8mm;
}}

.cover-logo {{
  width: 54px;
  height: 54px;
  border-radius: 14px;
  border: 2px solid #090D16;
  background: #FFFFFF;
  object-fit: contain;
  box-shadow: 3px 3px 0 #090D16;
}}

.cover-kicker {{
  font-family: 'Noto Sans Mono', monospace;
  font-size: 9.5pt;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #2563EB;
  background: #FFFFFF;
  border: 1.5px solid #2563EB;
  padding: 4px 12px;
  border-radius: 999px;
}}

.cover-hero {{
  margin-top: 18mm;
}}

.cover-title {{
  font-size: 30pt;
  font-weight: 900;
  line-height: 1.12;
  letter-spacing: -0.02em;
  color: #090D16;
  margin: 0 0 12px 0;
}}

.cover-tagline {{
  display: inline-block;
  font-size: 13.5pt;
  font-weight: 800;
  color: #FFFFFF;
  background: #2563EB;
  border: 2px solid #090D16;
  box-shadow: 4px 4px 0 #090D16;
  padding: 6px 16px;
  border-radius: 10px;
  margin: 0 0 18px 0;
}}

.cover-desc-card {{
  background: #FFFFFF;
  border: 1.5px solid #CBD5E1;
  border-left: 4px solid #06B6D4;
  border-radius: 12px;
  padding: 14px 18px;
  font-size: 11.2pt;
  line-height: 1.7;
  color: #0F172A;
  font-weight: 600;
  max-width: 162mm;
}}

.cover-stats {{
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  margin-top: 16mm;
}}

.cover-stat {{
  background: #FFFFFF;
  border: 1.5px solid #CBD5E1;
  border-top: 4px solid #2563EB;
  border-radius: 10px;
  padding: 12px 10px;
  text-align: center;
}}
.cover-stat:nth-child(2) {{ border-top-color: #06B6D4; }}
.cover-stat:nth-child(3) {{ border-top-color: #10B981; }}
.cover-stat:nth-child(4) {{ border-top-color: #F59E0B; }}

.cover-stat-num {{
  font-family: 'Noto Sans Mono', monospace;
  font-size: 20pt;
  font-weight: 900;
  color: #090D16;
  line-height: 1.1;
}}

.cover-stat-lbl {{
  font-family: 'Noto Sans Mono', monospace;
  font-size: 8pt;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #334155;
  margin-top: 4px;
}}

.cover-footer {{
  border-top: 2px solid #090D16;
  padding-top: 10px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-family: 'Noto Sans Mono', monospace;
  font-size: 9pt;
  font-weight: 700;
  color: #090D16;
}}

/* ── Table of Contents ── */
.toc-page {{
  page-break-after: always;
  break-after: page;
}}

.toc-heading {{
  font-size: 20pt;
  font-weight: 900;
  color: #090D16;
  margin: 0 0 4px 0;
  border-bottom: 3px solid #2563EB;
  padding-bottom: 6px;
}}

.toc-sub {{
  font-size: 9.5pt;
  color: #334155;
  margin: 6px 0 14px 0;
}}

.toc-list {{
  display: flex;
  flex-direction: column;
  gap: 7px;
}}

.toc-row {{
  display: flex;
  align-items: baseline;
  gap: 10px;
  text-decoration: none;
  color: #0F172A;
  padding: 6px 10px;
  border: 1px solid #E2E8F0;
  border-radius: 8px;
  background: #F8FAFC;
}}

.toc-num {{
  font-family: 'Noto Sans Mono', monospace;
  font-size: 8.5pt;
  font-weight: 800;
  color: #FFFFFF;
  background: #2563EB;
  padding: 2px 7px;
  border-radius: 5px;
  flex-shrink: 0;
}}

.toc-main {{
  display: flex;
  flex-direction: column;
  min-width: 0;
}}

.toc-title {{
  font-size: 10pt;
  font-weight: 800;
  color: #090D16;
}}

.toc-meta {{
  font-family: 'Noto Sans Mono', monospace;
  font-size: 7.8pt;
  color: #475569;
}}

.toc-dots {{
  flex: 1;
  border-bottom: 1px dotted #94A3B8;
  margin: 0 4px;
}}

.toc-page-num {{
  font-family: 'Noto Sans Mono', monospace;
  font-size: 9.5pt;
  font-weight: 800;
  color: #2563EB;
  flex-shrink: 0;
}}

/* ── Chapter Opener ── */
.chapter-wrap {{
  page-break-before: always;
  break-before: page;
}}

.chapter-opener {{
  margin-bottom: 14pt;
  break-after: avoid;
  page-break-after: avoid;
}}

.chapter-band {{
  background: #0F172A;
  color: #FFFFFF;
  padding: 13px 16px;
  border-radius: 8px 8px 0 0;
}}

.chapter-band-top {{
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}}

.chapter-num {{
  font-family: 'Noto Sans Mono', monospace;
  font-size: 10pt;
  font-weight: 900;
  letter-spacing: 0.1em;
  color: #38BDF8;
}}

.chapter-time {{
  font-family: 'Noto Sans Mono', monospace;
  font-size: 8pt;
  color: #E2E8F0;
  background: rgba(255,255,255,0.12);
  padding: 2px 8px;
  border-radius: 4px;
}}

.chapter-title {{
  font-size: 16pt;
  font-weight: 900;
  margin: 0;
  line-height: 1.25;
  color: #FFFFFF;
}}

.chapter-cyan-rule {{
  height: 3.5px;
  background: linear-gradient(90deg, #2563EB 0%, #06B6D4 100%);
}}

.chapter-desc {{
  font-size: 9.5pt;
  color: #1E293B;
  background: #F0F7FF;
  border: 1px solid #CBD5E1;
  border-top: none;
  border-radius: 0 0 8px 8px;
  padding: 8px 12px;
  margin: 0;
}}

/* ── Sections & Topics ── */
.section-block {{ margin-bottom: 12pt; }}

.section-head {{
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 16pt 0 8pt 0;
  padding-bottom: 4px;
  border-bottom: 1.5px solid #CBD5E1;
  break-after: avoid;
  page-break-after: avoid;
}}

.section-bar {{
  width: 4px;
  height: 14pt;
  background: #2563EB;
  border-radius: 2px;
  flex-shrink: 0;
}}

.section-title {{
  font-size: 12.2pt;
  font-weight: 900;
  color: #090D16;
  margin: 0;
}}

.section-desc {{
  font-size: 9pt;
  color: #334155;
  margin: 0 0 8pt 12px;
}}

.topic-block {{ margin-bottom: 13pt; }}

.topic-title {{
  font-size: 11pt;
  font-weight: 800;
  color: #090D16;
  background: #F8FAFC;
  border: 1px solid #CBD5E1;
  border-left: 3.5px solid #06B6D4;
  border-radius: 5px;
  padding: 5px 10px;
  margin: 12pt 0 7pt 0;
  break-after: avoid;
  page-break-after: avoid;
}}

.callout-tldr {{
  background: #F0F7FF;
  border: 1px solid #BFDBFE;
  border-left: 3.5px solid #2563EB;
  border-radius: 6px;
  padding: 7px 10px;
  margin: 7pt 0;
  font-size: 9.5pt;
  color: #090D16;
  break-inside: avoid;
  page-break-inside: avoid;
}}

.pill-tldr {{
  display: inline-block;
  background: #2563EB;
  color: #FFFFFF;
  font-size: 8pt;
  font-weight: 800;
  padding: 1px 8px;
  border-radius: 999px;
  margin-right: 7px;
}}

.body-p {{
  margin: 0 0 7pt 0;
  overflow-wrap: anywhere;
}}

.def-line {{
  border-left: 2px solid #06B6D4;
  padding-left: 8px;
}}

.exp-list, .kp-list {{
  margin: 0 0 8pt 0;
  padding-left: 18px;
}}

.exp-list li, .kp-list li {{
  margin-bottom: 3pt;
  overflow-wrap: anywhere;
}}

.exp-num-list {{
  margin: 0 0 8pt 0;
  padding-left: 20px;
}}

.exp-num-list li {{ margin-bottom: 3pt; overflow-wrap: anywhere; }}

.field-block {{ margin: 8pt 0; }}

.sub-label {{
  font-family: 'Noto Sans Mono', 'Noto Sans Bengali', sans-serif;
  font-size: 8.5pt;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #1D4ED8;
  margin: 0 0 5pt 0;
  break-after: avoid;
  page-break-after: avoid;
}}

.sub-label-trap {{ color: #B91C1C; }}

/* ── Examples & Code Blocks ── */
.example-box {{
  font-family: 'Noto Sans Mono', 'Noto Sans Bengali', monospace;
  font-size: 8.5pt;
  line-height: 1.4;
  background: #F8FAFC;
  border: 1px solid #CBD5E1;
  border-radius: 6px;
  padding: 7px 9px;
  margin: 0 0 6pt 0;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  break-inside: avoid;
}}

.code-wrap {{
  border: 1px solid #1E293B;
  border-radius: 6px;
  overflow: hidden;
  margin: 0 0 8pt 0;
  break-inside: avoid;
  page-break-inside: avoid;
}}

.code-header {{
  background: #0F172A;
  color: #38BDF8;
  font-family: 'Noto Sans Mono', monospace;
  font-size: 8pt;
  font-weight: 800;
  padding: 4px 10px;
  letter-spacing: 0.06em;
}}

.code-pre {{
  margin: 0;
  padding: 8px 10px;
  background: #F8FAFC;
  color: #090D16;
  font-family: 'Noto Sans Mono', 'Noto Sans Bengali', monospace;
  font-size: 8.3pt;
  line-height: 1.42;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  word-break: break-word;
}}

.code-caption {{
  font-size: 8.5pt;
  font-style: italic;
  color: #334155;
  background: #EFF6FF;
  border-top: 1px solid #CBD5E1;
  padding: 4px 10px;
}}

/* ── Comparison Tables (Zero Clipping) ── */
.table-wrap {{
  margin: 8pt 0;
  border: 1px solid #CBD5E1;
  border-radius: 6px;
  overflow: hidden;
}}

.table-title {{
  background: #F0F7FF;
  color: #090D16;
  font-weight: 800;
  font-size: 9.2pt;
  padding: 6px 10px;
  border-bottom: 1px solid #CBD5E1;
  break-after: avoid;
}}

.cmp-table {{
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  font-size: 8.6pt;
}}

.cmp-table th {{
  background: #0F172A;
  color: #FFFFFF;
  text-align: left;
  padding: 5px 7px;
  font-weight: 700;
  overflow-wrap: anywhere;
}}

.cmp-table td {{
  padding: 5px 7px;
  border-top: 1px solid #E2E8F0;
  vertical-align: top;
  overflow-wrap: anywhere;
  color: #0F172A;
}}

.cmp-table tr {{
  break-inside: avoid;
  page-break-inside: avoid;
}}

.cmp-table tbody tr:nth-child(even) {{ background: #F8FAFC; }}

/* ── Memory Map ── */
.mm-box {{
  background: #F8FAFC;
  border: 1px solid #CBD5E1;
  border-radius: 6px;
  padding: 8px 10px;
  margin: 8pt 0;
  break-inside: avoid;
}}

.mm-grid {{
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 6px;
}}

.mm-node {{
  background: #FFFFFF;
  border: 1px solid #CBD5E1;
  border-left: 3px solid #06B6D4;
  border-radius: 5px;
  padding: 5px 8px;
}}

.mm-lbl {{ font-weight: 800; font-size: 8.8pt; color: #090D16; }}
.mm-desc {{ font-size: 8.3pt; color: #334155; margin-top: 2px; }}

/* ── Q&A, Flashcards & Traps ── */
.qa-card {{
  border: 1px solid #CBD5E1;
  border-radius: 6px;
  padding: 7px 10px;
  margin-bottom: 6pt;
  background: #FFFFFF;
  break-inside: avoid;
}}

.qa-q {{ font-weight: 800; color: #090D16; margin-bottom: 3px; }}
.qa-a {{ color: #0F172A; }}

.badge-q, .badge-a {{
  display: inline-block;
  font-family: 'Noto Sans Mono', monospace;
  font-size: 7.8pt;
  font-weight: 800;
  padding: 0 5px;
  border-radius: 4px;
  margin-right: 6px;
}}

.badge-q {{ background: #2563EB; color: #FFFFFF; }}
.badge-a {{ background: #10B981; color: #090D16; }}

.fc-grid {{
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 7px;
}}

.fc-card {{
  border: 1px solid #CBD5E1;
  border-top: 2.5px solid #06B6D4;
  border-radius: 6px;
  padding: 6px 8px;
  background: #FFFFFF;
  font-size: 8.6pt;
  break-inside: avoid;
  overflow-wrap: anywhere;
}}

.fc-q {{ color: #090D16; margin-bottom: 3px; }}
.fc-a {{ color: #1E293B; }}

.trap-card {{
  background: #FEF2F2;
  border: 1px solid #FECACA;
  border-left: 3.5px solid #EF4444;
  border-radius: 6px;
  padding: 7px 10px;
  margin-bottom: 7pt;
  break-inside: avoid;
}}

.trap-cat {{
  display: inline-block;
  font-family: 'Noto Sans Mono', monospace;
  font-size: 7.5pt;
  font-weight: 800;
  color: #B91C1C;
  background: #FFFFFF;
  border: 1px solid #FECACA;
  padding: 1px 6px;
  border-radius: 999px;
  margin-bottom: 3px;
}}

.trap-stmt {{ font-weight: 800; color: #090D16; margin-bottom: 2px; }}
.trap-expl {{ color: #0F172A; font-size: 9.2pt; }}
</style>
</head>
<body>
<div class="page-watermark">{esc(WATERMARK_TEXT)}</div>

<!-- ── Cover Page (Page 1 — Clean, No Watermark) ── -->
<div class="cover-page">
  <div class="cover-top-stripe"></div>
  <div class="cover-accent-orb"></div>

  <div>
    <div class="cover-brand-row">
      {logo_img_html}
      <span class="cover-kicker">CSRECALL PRESS · CSE EBOOK</span>
    </div>

    <div class="cover-hero">
      <h1 class="cover-title">{esc(BOOK_TITLE)}</h1>
      <div class="cover-tagline">{esc(BOOK_TAGLINE)}</div>
      <div class="cover-desc-card">{esc(BOOK_DESCRIPTION_BN)}</div>
    </div>

    <div class="cover-stats">
      <div class="cover-stat">
        <div class="cover-stat-num">{len(chapters)}</div>
        <div class="cover-stat-lbl">Core Chapters</div>
      </div>
      <div class="cover-stat">
        <div class="cover-stat-num">{total_topics}</div>
        <div class="cover-stat-lbl">Topics</div>
      </div>
      <div class="cover-stat">
        <div class="cover-stat-num">{total_cards}</div>
        <div class="cover-stat-lbl">Flashcards</div>
      </div>
      <div class="cover-stat">
        <div class="cover-stat-num">{total_traps}</div>
        <div class="cover-stat-lbl">Interview Traps</div>
      </div>
    </div>
  </div>

  <div class="cover-footer">
    <span>{esc(BOOK_EDITION_FOOTER)}</span>
    <span>A4 · Bilingual Edition</span>
  </div>
</div>

<!-- ── Table of Contents (Page 2) ── -->
<div class="toc-page">
  <h1 class="toc-heading">Table of Contents</h1>
  <p class="toc-sub">অধ্যায় ১ থেকে ১২ — প্রতিটি অধ্যায়ের টপিক, ফ্ল্যাশকার্ড এবং ইন্টারভিউ ট্র্যাপস সূচিপত্র</p>
  <div class="toc-list">
    {"".join(toc_rows)}
  </div>
</div>

<!-- ── Chapters 1–12 ── -->
<main>
  {"".join(chapters_html_parts)}
</main>
</body>
</html>
"""


# ─── Chromium Render + PyMuPDF Watermark & Running Headers/Footers ────────────

def find_chrome() -> str | None:
    for c in CHROME_CANDIDATES:
        if os.path.exists(c):
            return c
    return None


def render_html_to_pdf(html_path: Path, pdf_path: Path) -> None:
    chrome_exe = find_chrome()
    with sync_playwright() as p:
        kwargs: dict[str, Any] = {"headless": True, "args": ["--no-sandbox", "--disable-gpu"]}
        if chrome_exe:
            kwargs["executable_path"] = chrome_exe
        browser = p.chromium.launch(**kwargs)
        try:
            page = browser.new_page()
            page.goto(html_path.resolve().as_uri(), wait_until="networkidle")
            page.evaluate("() => document.fonts.ready")
            page.pdf(
                path=str(pdf_path),
                format="A4",
                print_background=True,
                display_header_footer=False,
                prefer_css_page_size=True,
            )
        finally:
            browser.close()


def extract_toc_page_numbers(pdf_path: Path) -> dict[int, int]:
    doc = fitz.open(str(pdf_path))
    try:
        mapping: dict[int, int] = {}
        if len(doc) < 2:
            return mapping
        for lnk in doc[1].get_links():
            nd = lnk.get("nameddest", "")
            if nd.startswith("ch-") and "page" in lnk:
                try:
                    mapping[int(nd.split("-", 1)[1])] = lnk["page"] + 1
                except ValueError:
                    pass
        return mapping
    finally:
        doc.close()


def stamp_watermark_and_running_chrome(
    src_pdf: Path,
    dst_pdf: Path,
    chapters: list[dict[str, Any]],
    toc_pages: dict[int, int],
) -> int:
    """
    Stamp subtle low-opacity diagonal CSRECALL watermark + running chapter headers
    and page numbers onto pages 2..N ONLY (leaving Page 1 cover clean).
    """
    doc = fitz.open(str(src_pdf))
    total_pages = len(doc)

    # Map each 1-based page number to its active chapter label
    sorted_starts = sorted((pg, num) for num, pg in toc_pages.items())
    ch_title_map = {
        int(c.get("chapterNumber", 0)): strip_leading_emoji(str(c.get("title") or ""))
        for c in chapters
    }

    def active_header_for_page(page_num_1: int) -> str:
        if page_num_1 == 2:
            return "Table of Contents"
        current_label = "CSRecall Ebook"
        for start_pg, ch_num in sorted_starts:
            if page_num_1 >= start_pg:
                t = ch_title_map.get(ch_num, "")
                # Keep ASCII-safe running header for built-in Helvetica font
                ascii_t = re.sub(r"[^\x20-\x7E]+", " ", t).strip()
                ascii_t = re.sub(r"\s+", " ", ascii_t)
                current_label = f"Chapter {ch_num:02d}" + (f" · {ascii_t[:55]}" if ascii_t else "")
            else:
                break
        return current_label

    for idx in range(1, total_pages):  # Skip idx=0 (Page 1 Cover)
        page = doc[idx]
        rect = page.rect
        page_num_1 = idx + 1

        # 1. Running header (top margin)
        hdr_text = active_header_for_page(page_num_1)
        page.insert_text(
            fitz.Point(45, 28),
            hdr_text,
            fontname="helv",
            fontsize=8,
            color=(0.35, 0.42, 0.52),
        )
        page.insert_text(
            fitz.Point(rect.width - 118, 28),
            "CSRecall Ebook",
            fontname="hebo",
            fontsize=8,
            color=(0.15, 0.39, 0.92),
        )
        page.draw_line(
            fitz.Point(45, 34),
            fitz.Point(rect.width - 45, 34),
            color=(0.82, 0.87, 0.92),
            width=0.6,
        )

        # 3. Running footer (bottom margin)
        page.draw_line(
            fitz.Point(45, rect.height - 34),
            fitz.Point(rect.width - 45, rect.height - 34),
            color=(0.82, 0.87, 0.92),
            width=0.6,
        )
        page.insert_text(
            fitz.Point(45, rect.height - 20),
            "CSRecall Press · 12 Core Chapters · Print & Study Edition",
            fontname="helv",
            fontsize=8,
            color=(0.35, 0.42, 0.52),
        )
        pg_str = f"Page {page_num_1} of {total_pages}"
        pg_w = fitz.get_text_length(pg_str, fontname="hebo", fontsize=8)
        page.insert_text(
            fitz.Point(rect.width - 45 - pg_w, rect.height - 20),
            pg_str,
            fontname="hebo",
            fontsize=8,
            color=(0.06, 0.09, 0.16),
        )

    dst_pdf.parent.mkdir(parents=True, exist_ok=True)
    doc.save(str(dst_pdf), deflate=True, garbage=3)
    doc.close()
    return total_pages


def verify_pdf(pdf_path: Path, chapters: list[dict[str, Any]], toc_pages: dict[int, int]) -> bool:
    doc = fitz.open(str(pdf_path))
    try:
        cover_text = re.sub(r"\s+", " ", doc[0].get_text("text"))
        cover_ok = (
            "CSRecall: CS Concepts Made Visual Ebook" in cover_text
            and "Understand Deeper. Recall Faster." in cover_text
            and "CSRecall Press" in cover_text
        )
        missing_glyphs = 0
        for i in range(len(doc)):
            txt = doc[i].get_text("text")
            missing_glyphs += txt.count("\ufffd") + txt.count("□")

        chapters_in_order = [toc_pages.get(i, 0) for i in range(1, 13)]
        order_ok = all(chapters_in_order[i] < chapters_in_order[i + 1] for i in range(11)) and chapters_in_order[0] >= 3

        print("\n=== BOOK VERIFICATION ===")
        print(f"Total Pages: {len(doc)}")
        print(f"Cover Copy Verified: {cover_ok}")
        print(f"Chapters 1–12 Start Pages: {toc_pages}")
        print(f"Chapters Strictly Ordered (1..12): {order_ok}")
        print(f"Replacement/Box Glyphs Found: {missing_glyphs}")
        return cover_ok and order_ok and missing_glyphs == 0
    finally:
        doc.close()


def main() -> None:
    chapters = load_all_chapters()
    print(f"Loaded {len(chapters)} chapters from {CHAPTERS_DIR}")
    if len(chapters) != 12:
        print(f"WARNING: Expected 12 chapters, found {len(chapters)}")

    with tempfile.TemporaryDirectory() as tmpdir:
        tmp = Path(tmpdir)
        pass1_html = tmp / "pass1.html"
        pass1_pdf = tmp / "pass1.pdf"
        pass2_html = tmp / "pass2.html"
        pass2_pdf = tmp / "pass2.pdf"

        print("Pass 1: Compiling draft PDF to detect exact chapter start pages...")
        pass1_html.write_text(build_html(chapters, {}), encoding="utf-8")
        render_html_to_pdf(pass1_html, pass1_pdf)

        toc_pages = extract_toc_page_numbers(pass1_pdf)
        print("Detected chapter start pages:", toc_pages)

        print("Pass 2: Compiling final HTML -> PDF with exact TOC page numbers...")
        pass2_html.write_text(build_html(chapters, toc_pages), encoding="utf-8")
        render_html_to_pdf(pass2_html, pass2_pdf)

        toc_pages_final = extract_toc_page_numbers(pass2_pdf)
        if toc_pages_final != toc_pages:
            print("TOC shifted; running Pass 3...")
            pass2_html.write_text(build_html(chapters, toc_pages_final), encoding="utf-8")
            render_html_to_pdf(pass2_html, pass2_pdf)
            toc_pages = toc_pages_final

        print(f"Pass 3: Stamping subtle CSRECALL watermark & running headers -> {OUTPUT_PDF} ...")
        total_pages = stamp_watermark_and_running_chrome(pass2_pdf, OUTPUT_PDF, chapters, toc_pages)

    size_kb = OUTPUT_PDF.stat().st_size / 1024
    print(f"\nBuilt: {OUTPUT_PDF} ({total_pages} pages, {size_kb:.1f} KB)")

    ok = verify_pdf(OUTPUT_PDF, chapters, toc_pages)
    if not ok:
        sys.exit(1)


if __name__ == "__main__":
    main()
