# LabWrite — Engineering Lab Report Assistant

**LabWrite** is an A4 Handwritten Engineering Laboratory Report Preparation Studio built with React, TypeScript, Tailwind CSS, `pdf-lib`, and `KaTeX`.

## Key Features

- **Custom Serif-Free SVG Technical Lettering Engine**: Monoline geometric SVG `<path>` alphabet (`A–Z`, `0–9`, symbols) scaled in physical millimetres (`10×8 mm` Front-Page Title, `5×4 mm` Student Name & Section Headings, `4×3 mm` Other Student Details).
- **Light-Grey Printable Handwriting Guide System**: Calibrated zero-fill grayscale vector guides in **Faint (~10% Black)**, **Normal (~20% Black)**, and **Dark (~30% Black)** modes so students can write directly over guides or trace them.
- **Section-by-Section Preparation Templates**: Front Page, Observation Sheet, Specimen Calculation, Tabulation, `10 mm / 2 mm` Millimetre Graph Sheets (with Scale-Selection & Legend boxes), Calculations Grid, Results, Discussion, and References.
- **Technical Lettering Learning & Practice Mode**: Interactive character construction inspector, full `A–Z / 0–9` validation sheet, and printable A4 practice sheets (with optional faint character outlines).
- **Academic Quality Checker & Local IndexedDB Persistence**: 13 automated formatting/completeness checks, reusable student profiles, custom templates, and JSON backup import/export.

## Getting Started

```bash
npm install
npm run dev
```

## Testing & Production Build

```bash
npm test
npm run build
```
