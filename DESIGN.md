---
name: Oscar Medina — Summit Trail Map & Lift-Board
description: High-altitude editorial & architectural biography system pairing Bluebird Summit alpine light mode, Night-Ski dark mode, snow-capped mountain terrain, and principal systems blueprint schematics.
colors:
  alpine-cobalt: "#0057b8"
  safety-orange: "#b53808"
  lift-bar-orange: "#e85d04"
  obsidian-slate: "#0d131c"
  snow-ground: "#f4f7fb"
  glacier-band: "#e9eff7"
  signage-white: "#ffffff"
  surface-elevated: "#f8fafc"
  contour-border: "#cbd5e1"
  contour-strong: "#94a3b8"
  ink-secondary: "#263244"
  ink-muted: "#475569"
  alpine-emerald: "#047857"
  summit-gold: "#854d0e"
  deep-violet: "#5b21b6"
  night-bg: "#0b111a"
  night-band: "#101826"
  night-surface: "#152033"
  night-cyan: "#38bdf8"
  night-orange: "#fb923c"
typography:
  display:
    fontFamily: "'Barlow Condensed', -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "clamp(3.1rem, 5.8vw, 4.9rem)"
    fontWeight: 800
    lineHeight: 0.94
    letterSpacing: "0.01em"
  headline:
    fontFamily: "'Barlow Condensed', -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "clamp(2rem, 3.4vw, 2.85rem)"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "0.01em"
  body:
    fontFamily: "'Public Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.78rem"
    fontWeight: 600
    letterSpacing: "0.06em"
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
spacing:
  section-y: "76px"
  section-compact-y: "56px"
  container-x: "24px"
  card-pad: "24px"
components:
  header-lift-board:
    backgroundColor: "{colors.obsidian-slate}"
    textColor: "{colors.signage-white}"
    height: "68px"
  button-primary:
    backgroundColor: "{colors.alpine-cobalt}"
    textColor: "{colors.signage-white}"
    rounded: "{rounded.sm}"
    padding: "11px 18px"
  kpi-elevation-card:
    backgroundColor: "{colors.signage-white}"
    textColor: "{colors.obsidian-slate}"
    rounded: "{rounded.sm}"
    padding: "16px"
---

# Design System: Oscar Medina — Summit Trail Map & Lift-Board

## Overview

**Creative North Star: "Summit Trail Map & Architectural Lift-Board"**

This biography and 34-year career infographic treats a principal architect's career like high-altitude mountain signage crossed with a precision systems blueprint. The default **Bluebird Summit** light mode opens on crisp snow-white terrain (`#f4f7fb`) anchored by a high-contrast **Obsidian Lift-Board** header (`#0d131c`) underlined by a `4px` safety-orange bar (`#e85d04`). Layered snow-capped alpine peaks rise behind the hero elevation markers, while the **Boardroom Strategy to Working Code** (`#mastery`) section sits over an inline SVG architectural schematic watermark (`FIG 01 · CONTROL PLANE`, `FIG 02 · IDENTITY & POLICY BUS`, `FIG 03 · AGENTIC RUNTIME`, and multi-cloud fabric routing).

Visitors who prefer dark mode can switch to **Night Skiing** (`[data-theme="dark"]`), which shifts the ground to deep twilight slate (`#0b111a`) with high-visibility glacier cyan (`#38bdf8`) and safety orange (`#fb923c`) while preserving full WCAG AA (`>= 4.5:1`) readability across every surface and badge.

**Key Characteristics:**
- High-contrast uppercase alpine signage typography (`Barlow Condensed`) paired with crisp civic body type (`Public Sans`) and tabular monospace (`JetBrains Mono`).
- Crisp, architectural radii (`4px–8px`) rather than bubbly pill cards.
- Domain-authentic visual motifs: layered snow-capped mountain ridges + topographic contour lines in the Hero, and a faint systems-architecture schematic watermark behind the Principal Architecture section.
- Zero generic SaaS dark-neon tropes, zero decorative clutter, and clean print/PDF degradation.

## Colors

Crisp bluebird alpine daylight on snow surfaces by default, with a dedicated Night-Skiing dark theme; all 27 foreground/background pairs are verified at `>= 4.5:1` WCAG AA contrast.

### Primary
- **Alpine Cobalt** (`#0057b8` light / `#38bdf8` dark): Primary actions, active accents, KPI top-rule markers, links, and focus outlines.
- **Safety Orange** (`#b53808` text / `#e85d04` structural bar / `#fb923c` dark): Lift-board header rule, double-black run diamond badge, and secondary emphasis.

### Neutral
- **Obsidian Slate** (`#0d131c`): Sticky lift-board header, `HELO` status pill, active tab/pillar fill in light mode, and primary display ink.
- **Snow Ground** (`#f4f7fb`) & **Glacier Band** (`#e9eff7`): Alternating light page grounds that separate sections cleanly without heavy dividers.
- **Signage White** (`#ffffff`): Elevated content cards, proof studio, and KPI elevation markers.
- **Night Ground** (`#0b111a`) & **Night Surface** (`#152033`): Dark-mode twilight grounds for the Night-Skiing toggle.

### Semantic & Era Accents
- **Alpine Emerald** (`#047857` / `#34d399`), **Summit Gold** (`#854d0e` / `#fbbf24`), **Deep Violet** (`#5b21b6` / `#c4b5fd`): Used strictly for career-arc chapters, terminal prompt accents, and era badges.

## Typography

- **Display & Section Headings (`Barlow Condensed`, 700–800, uppercase):** Condensed alpine lift-board signage voice with tight tracking (`0.01em`) and commanding hierarchy (`clamp(3.1rem, 5.8vw, 4.9rem)` on `h1`).
- **Body & Editorial Prose (`Public Sans`, 400–700):** Neutral, highly legible civic sans-serif (`1rem`, `line-height: 1.65`) capped at readable measure (`62ch–70ch`).
- **Telemetry, Years & Metadata (`JetBrains Mono`, 500–600):** Tabular numerals (`font-variant-numeric: tabular-nums`) for the `1992–2026` arc, `HELO` pill, KPI counters, terminal card, and blueprint callouts.

## Layout

- Single-column centered container (`max-width: 1160px`, `24px` desktop gutter, `16px` mobile gutter).
- Alternating ground bands (`.section` on `--bg` and `.section-band` on `--bg-band`) with `76px` vertical rhythm.
- Responsive breakpoints at `1040px` (3-col KPIs, stacked mastery), `820px` (mobile drawer nav, 1-col hero/eras/impact), and `560px` (2-col KPIs, compact padding).

## Elevation & Depth

- Restrained structural elevation: crisp `1px solid var(--border)` edges paired with subtle ambient shadows (`0 10px 28px rgba(13, 19, 28, 0.07)` light / `0 18px 42px rgba(0, 0, 0, 0.42)` dark).
- Background art (`.alpine-backdrop` and `.arch-watermark`) is strictly non-interactive (`pointer-events: none; z-index: 0`) with low-contrast theme tokens so foreground cards and text stay effortlessly readable.

## Shapes

- Sharp, utilitarian radii: `4px` (`--radius-sm`) for buttons, inputs, KPI elevation cards, and `HELO` badge; `6px` (`--radius-md`) for era inspectors and inner panels; `8px` (`--radius-lg`) for primary surfaces.
- `45deg` rotated square (`.run-diamond`) for the alpine trail marker in the hero pill.

## Components

- **Obsidian Lift-Board Header (`.site-header`):** Sticky `68px` `#0d131c` bar with `4px solid #e85d04` bottom rule, uppercase brand, nav links, theme toggle, Export PDF button, and mobile drawer trigger.
- **Alpine Hero (`.hero` + `.alpine-backdrop`):** Two-column intro + portrait terminal card over a layered SVG mountain range with snow caps and topographic contours, anchored by 6 cobalt-topped KPI elevation cards.
- **Dual-Altitude Proof Studio (`.section-arch` + `.arch-watermark`):** Interactive 6-pillar architecture studio (`Boardroom & Strategy` vs. `Hands-On Working Code`) floating above an orthogonal systems-blueprint schematic watermark.

## Do's and Don'ts

- **Do** keep `data-theme="light"` (Bluebird Summit) as the default and preserve the user's `localStorage` Night-Skiing toggle.
- **Do** keep `.alpine-backdrop` and `.arch-watermark` hidden in `@media print` so Export PDF stays crisp and ink-friendly.
- **Do** verify every new color pair meets `>= 4.5:1` WCAG AA contrast in both light and dark themes.
- **Don't** introduce dark-neon gradients, glowing drop shadows, or generic SaaS pill bloat.
- **Don't** raise the opacity of `.arch-watermark` or `.alpine-backdrop` to a level that competes with foreground copy.
