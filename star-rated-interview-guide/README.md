# CSE INTERVIEW 500 — স্টার রেটেড জব প্রিপারেশন গাইড

**Know What Matters. Prepare What Counts.**

A polished, bilingual (English questions + natural Bangla/English answers), star-rated technical interview preparation guide containing **500 unique CSE interview questions & answers** across 10 core chapters — tailored for Bangladeshi CSE students, fresh graduates, and entry-level SWE/Web developers.

## Directory Structure

```text
star-rated-interview-guide/
├── fonts/                          # Locally embedded Inter, Noto Sans Bengali & Noto Sans Mono
├── source/
│   ├── original-content/           # Unmodified backup copies of all source JSON files
│   │   ├── raw_chapters/           # Original 12 chapters from src/data/chapters/
│   │   ├── curated_en/             # Earlier curated English subset (459 Q+T)
│   │   └── curated_bn/             # Earlier curated Bangla-English subset
│   └── processed-content/          # Deduplication, batch transformation & new-question staging files
├── scripts/
│   ├── inspect_sources.py          # Phase 1–2 source copy, extraction & duplicate audit
│   ├── dedup_sources.py            # Canonical deduplication with full source-ID preservation
│   ├── assemble_master.py          # Combines all batches, validates 500 items & writes master JSON
│   ├── generate_pdf.py             # 2-pass Playwright/Chromium HTML->PDF generator + clean cover overlay
│   └── write_reports.py            # Generates all Markdown reports from verified outputs
├── output/
│   ├── CSE-INTERVIEW-500.pdf       # Final 53-page print- & mobile-ready PDF
│   └── CSE-INTERVIEW-500.json      # Master structured dataset (Q001–Q500)
├── reports/
│   ├── CONTENT-REPORT.md           # Inventory, distributions & duplicate merge log
│   ├── SOURCE-MAPPING.md           # Complete mapping of all 491 original IDs -> Q001–Q500
│   └── QUALITY-REPORT.md           # Automated validation & visual inspection results
└── README.md
```

## Regenerating the Guide

```bash
python star-rated-interview-guide/scripts/assemble_master.py
python star-rated-interview-guide/scripts/generate_pdf.py
python star-rated-interview-guide/scripts/write_reports.py
```

## Key Stats
- **Total unique questions:** 500 (`Q001`–`Q500`)
- **Existing concepts retained:** 396 (219 Q&A + 177 converted traps, tracing 491/491 raw source IDs)
- **New gap-filling questions:** 104
- **Stars:** 5★: 128 | 4★: 185 | 3★: 105 | 2★: 56 | 1★: 26
- **PDF pages:** 53 (A4)
