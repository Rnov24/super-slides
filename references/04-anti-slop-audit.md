# Reference 04: Anti-Slop Deck Audit & Quality Filter

This playbook defines the definitive verification checklist (P0 through P3) for `super-slides`.

Every generated deck must undergo this audit before final delivery. Any violation must be corrected before presenting the presentation to the user.

---

## 1. Graded Validation Tiers (P0 through P3)

### Priority P0: Blocker / Structural Integrity
- **R-11 (Vertical Content Span >= 65%)**:
  - Measured from the top of the kicker to the bottom-most content element (excluding the deck footer).
  - The content span must be at least 702px on the 1080px stage (>= 65%).
  - Top-heavy floating slides with blank lower halves fail this check.
  - Pole slides (`layouts/pole-hero.html`, `layouts/pole-stat.html`) satisfy R-11 via top+bottom spatial anchoring (title at y=72px to bottom context chips at y=800-880px).
- **R-11 (Maximum Internal Gap <= 150px)**:
  - Across vertically stacked flows, the maximum gap between consecutive text-ink bands must not exceed 150px.
  - Ensure `layouts/horizontal-track.html` stage descriptions stay vertically balanced (`<= 150px` gap above status tags) without forcing excessive `min-height` stretching.
- **R-11 (Zero Stage Ink Overflow)**:
  - All text and visual elements must remain strictly within the 1920x1080 canvas boundaries (bottom ink <= 1024px).
- **R-17 (Stage Canvas Integrity)**:
  - `.deck-canvas` must declare `flex-shrink: 0`.
  - Viewport letterboxing must preserve 16:9 aspect ratio at all window dimensions without distorting slide content.

### Priority P1: Visual Taste & Design Contract
- **R-04 (Zero External Network Calls)**:
  - Zero external `<link>` or `<script>` tags.
  - All fonts embedded as base64 woff2 data URIs or using native system font stacks.
  - 100% functional from `file://` or `http://localhost` offline.
- **R-07 (WCAG 4.5:1 Contrast Floor)**:
  - All text pairings meet or exceed 4.5:1 contrast against their immediate background.
- **Three-Tier Token Architecture**:
  - Themes contain tokens only; components use semantic tokens (`var(--*)`).
- **Single Accent Budget**:
  - Canvas remains 80% to 90% neutral.
  - Primary accent occupies 5% to 10% max (at most 2 focal elements per slide).

### Priority P2: Editorial & Graphic Discipline
- **R-01 (Purpose Test & Anti-Meta-Leakage)**: Every badge, line, chip, and metric serves an explicit functional purpose. Never leak Beat Sheet or workflow scaffolding onto rendered slides (`"Pole"`, `"Analytical"`, `"Core Takeaway:"`, `"Layout:"`, `"Option A/B/C"`, `"This slide demonstrates..."`, `"Note: mention..."`).
- **R-02 (Icon Sanity)**: No decorative emojis, floating icons, or generic clip-art.
- **R-05 (Strict Em-Dash Ban)**: Zero em-dashes across all slide titles, body copy, and diagram labels. Use colons, hyphens, or commas instead.
- **R-14 (Layout Variety & Walkthrough Exception)**:
  - No two consecutive slides share the same layout structure, EXCEPT for consecutive multi-step state walkthrough slides using `layouts/split-canvas.html` with `.locked-stage`.
- **R-15 (Text Economy & Prose Limits)**:
  - Narrative body paragraphs must not exceed 40 words per slide (`~120` CJK characters for non-spaced scripts).
  - Data table cells and SVG diagram labels are excluded from this 40-word limit.
- **R-16 (Projector Legibility Floor)**:
  - Body text never goes below 18px. SVG diagram labels must stay `>= 14px`. Never shrink text to 10px-12px to fix crowding.

### Priority P3: Navigation & Accessibility
- **R-06 (Aspect Containment)**: 16:9 canvas maintains scale; zero window scrollbars.
- **R-09 (Keyboard Navigation & HUD)**:
  - Arrow keys, Space, Backspace, Home, End, F (fullscreen), O (overview), and ? (HUD) fully operational.
- **R-10 (Print Fidelity)**:
  - `@media print` renders each slide as a standalone 1920x1080 page without clipping.
- **Reduced Motion Fallback**:
  - `@media (prefers-reduced-motion: reduce)` resets transitions, zeroing duration and transforms.

> Note on rule IDs: `R-08` (Speaker Notes) was retired per author decision (2026-11-15); `R-12` and `R-13` were consolidated into `R-11` and `R-14`.

---

## 2. Authoring Pitfalls Checklist

- **CSS function negation**: Never write `-clamp(...)` or `-min(...)` (browsers silently ignore them); use `calc(-1 * clamp(...))`.
- **Print & flex footer clipping**: Never set `height: 100%` on a sibling next to `.deck-footer` (use `flex: 1; min-height: 0;`), and keep `!important` on `@media print` `.slide` overrides so `[data-layout="..."]` `(0,2,0)` does not beat `.slide` `(0,1,0)`.
- **Bundled font weights**: Respect embedded weights (`Archivo Black` 400, `Sora` 700, `DM Sans` 400) to avoid synthetic browser bolding.
- **Visual overlap vs `scrollHeight`**: `scrollHeight <= 1080` alone misses overlapping grid/SVG panels; inspect `O` overview and rendered slides.

---

## 3. Pre-Delivery Audit Execution Steps

1. Run automated verification against the generated deck: `npm test -- path/to/slides.html` (and `npm test` for repo health).
2. Confirm zero external requests, zero `box-shadow` / `drop-shadow`, zero em-dashes, and valid inline JS syntax.
3. Optional zero-dep headless inspection (when local Chrome or Edge is available) at `1920x1080` and `1280x720` to verify R-11 content span (`>= 65%`), internal gaps (`<= 150px`), zero overflow past `y=1024px`, and clean letterboxing:
   - `chrome --headless=new --window-size=1920,1080 --screenshot=slide1.png "file:///ABS/PATH/slides.html#slide-1"` (and `#slide-N` / `--window-size=1280,720`).
