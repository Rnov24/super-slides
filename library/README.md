# Super-Slides Modular Library

A zero-network, tokenized layout, diagram, and theme library for building offline-first 16:9 presentation decks.

This library replaces monolithic layout boxes with unboxed spatial layouts (`library/layouts/`), high-precision inline SVG diagram archetypes (`library/diagrams/`), reusable CSS micro-patterns (`library/patterns/`), state motion primitives (`library/animations/`), and embedded base64 fonts (`library/fonts/`).

---

## 1. Quick Mapping Index: Note Type -> Layout + Diagram + Animation

| Raw Note Type | Spatial Layout (`library/layouts/`) | Inline Diagram (`library/diagrams/`) | Pattern / Motion Primitive |
| :--- | :--- | :--- | :--- |
| Opening thesis, vision hook, closing pole | `pole-hero.html` | None (pure typography & anchors) | Forbidden on pole |
| Headline metric, scale validation | `pole-stat.html` | None (220px+ figure + delta pill) | Forbidden on pole |
| Side-by-side trade-offs, 3-pillar pillars | `open-columns.html` | None (1px hairlines, no boxes) | `micro-stagger-group` |
| Ordered tenets, architecture principles | `numbered-rows.html` | None (01, 02 index numerals) | `micro-stagger-group` |
| Multi-step state trace, empirical case study | `split-canvas.html` | `node-link-graph.html` / anatomy | `path-draw`, `data-table.css` |
| Protocol handshake, request/response trace | `split-canvas.html` / `full-diagram.html` | `sequence-flow.html` | `micro-connector-flow` |
| Before/after delta, migration, code patch | `split-canvas.html` / `full-diagram.html` | `before-after-delta.html` | `diff-block.css`, `.code-block--terminal` |
| Sequential pipeline, processing lifecycle | `horizontal-track.html` | `pipeline-flow.html` | `micro-connector-flow` |
| Telemetry curves, quadrant positioning | `full-diagram.html` | `data-charts.html` / `matrix-2x2.html` | `path-draw`, `bar-grow` |
| Invariant rule with counter-example, principle | `split-canvas.html` | `counter-example.html` | `callout-strip.css`, `.quote-callout` |
| Phased roadmap, milestone horizon | `open-columns.html` (`.cols-asymmetric` / `.cols-agenda`) | None (1px hairlines) | `roadmap-grid.css`, `timeline-rail.css` |
| Asymmetric focal capability + 4 supporting modules | `bento-grid.html` | Optional compact SVG | `metric-cards.css`, `micro-stagger-group` |
| Chapter pivot, thesis quote, invariant pause | `statement-quote.html` | None (pure display + quote) | `.headline-accent em`, `.quote-callout` |
| Multi-track delivery, milestone roadmap | `timeline-roadmap.html` | None (multi-track grid & pins) | `micro-stagger-group` |
| Calibrated artifact comparison, before/after | `visual-compare.html` | None (calibrated 2:1 locked frames) | `focus-dim` |
| Systems dynamics, feedback flywheel | `full-diagram.html` / `split-canvas.html` | `causal-loop-diagram.html` | `loop-cycle` |
| Stepwise cumulative variance walk | `full-diagram.html` / `split-canvas.html` | `waterfall-bridge.html` | `bar-grow` |
| Code migration, syntax evolution diff | `split-canvas.html` / `open-columns.html` | None (monospace diff block) | `code-diff.css` |
| Multi-criteria trade-offs, scorecard matrix | `comparison-scorecard.html` | None (criteria rows + glyphs) | `micro-stagger-group` |
| Multi-metric health scorecard, KPI review | `kpi-dashboard.html` | None (4x2 grid with spine bars) | `micro-stagger-group` |
| Proportional flow volume, throughput conservation | `full-diagram.html` / `split-canvas.html` | `sankey-flow.html` | `stream-drift` |
| Sequential stage filter, conversion drop-off | `full-diagram.html` / `split-canvas.html` | `conversion-funnel.html` | `bar-grow` |
| Stratified capability stack, trust boundaries | `full-diagram.html` / `split-canvas.html` | `tier-pyramid.html` | `focus-dim` |

---

## 2. Complete Layout and Diagram Catalog

### The 13 Spatial Layouts (`library/layouts/`)
1. `pole-hero.html`: Open-field opening and closing pole slide; bold thesis with generous breathing room and bottom spatial anchoring.
2. `pole-stat.html`: Giant number (220px+) paired with a sharp, unambiguous causal thesis and baseline delta chip.
3. `open-columns.html`: 2 or 3 open columns separated by 1px vertical hairlines without card boxes; includes `.cols-asymmetric` (`1.15fr 1fr 0.85fr`) and `.cols-agenda` (`1.5fr 1fr 1fr` with spanning lead column).
4. `numbered-rows.html`: Full-width vertical stacked rows with large index numerals (01, 02, 03) and right-aligned telemetry pills.
5. `split-canvas.html`: Asymmetrical 42/58 division; supports `.locked-stage` for zero-jump state traces and borderless `.stage-frame` (opt-in `.diagram-frame--bordered`).
6. `horizontal-track.html`: Linear 3 to 4 stage pipeline sequence joined by horizontal connector arrows.
7. `full-diagram.html`: Concise header plus 75% screen height dedicated exclusively to an inline SVG stage with borderless `.full-diagram-canvas` (opt-in `.diagram-frame--bordered`).
8. `bento-grid.html`: Asymmetric 3-column / 2-row bento composition (`1.35fr 1fr 1fr`) with spanning focal anchor tile, 1px hairline tiles, and `.micro-stagger-group` support.
9. `statement-quote.html`: Editorial pull-quote / chapter divider layout supporting `.headline-accent em`, `.quote-callout`, and optional canvas utilities (`.slide-grid-bg`, `.slide-grain`, `.slide-surface`).
10. `timeline-roadmap.html`: Multi-track milestone delivery roadmap mapping parallel strategic workstreams across time horizons with milestone pins and phase bars.
11. `visual-compare.html`: Calibrated side-by-side artifact comparison pairing baseline vs target states with locked aspect ratio frames, status badges, and synchronized takeaways.
12. `comparison-scorecard.html`: Multi-criteria strategic evaluation matrix comparing 3 to 4 competing options across 4 to 6 weighted criteria with discrete glyph ratings and focal recommendation column.
13. `kpi-dashboard.html`: Executive operational telemetry scorecard displaying 4 to 8 vital health metrics with semantic status spines, directional delta chips, and bottom takeaway strip.

### The 14 High-Precision SVG Diagram Archetypes (`library/diagrams/`)
All 14 diagrams use borderless `.diagram-frame` by default (opt-in `.diagram-frame--bordered`) and expose `<title>`, `<desc>`, and `aria-labelledby` for accessibility.
1. `node-link-graph.html`: Network and tree topology graph with 5 state classes (`.state-idle`, `.state-candidate`, `.state-active`, `.state-committed`, `.state-rejected`).
2. `data-charts.html`: Dual-panel quantitative comparison using `--series-1`/`--series-2`/`--series-3` with zero-baseline bar gridlines, plotted `<polyline>` vertices, and legend swatches.
3. `mechanism-anatomy.html`: Central engine architecture block with orthogonal elbow connectors (r=8) and peripheral callout pills.
4. `counter-example.html`: Dual-panel comparative diagram contrasting a Valid Invariant against an Invalid Counter-Case.
5. `pipeline-flow.html`: Multi-stage sequential stream processing flow with opaque `var(--bg)` masks, role-distinct node treatments (`INPUT`, `COMPUTE`, `FOCAL`, `STORE`), and travelling dots animation.
6. `architecture-stack.html`: Four-tier vertical architectural system stack with labeled boundary interfaces.
7. `matrix-2x2.html`: Four-quadrant strategic positioning landscape with separated quadrant cells and exterior axis labels.
8. `sequence-flow.html`: 4-actor protocol/interaction sequence diagram with lifelines, activation bars, sync/async/return markers, and an `ALT` combined fragment.
9. `before-after-delta.html`: Synchronized v1 vs Changes Ledger vs v2 structural diff diagram pairing `+`/`-`/`Δ` and solid/dashed encodings.
10. `causal-loop-diagram.html`: Systems dynamics feedback loop diagram showing reinforcing loops (R) and balancing loops (B) with link polarities (+ / -) and delay markers.
11. `waterfall-bridge.html`: Stepwise cumulative variance walk reconciling baseline anchor to ending total through floating increments and decrements with 1px dashed connector hairlines.
12. `sankey-flow.html`: Proportional volume allocation and throughput conservation diagram with weighted bezier flow ribbons between multi-stage nodes.
13. `conversion-funnel.html`: Stage-gated drop-off and retention filter showing progressive attrition, volume survival rates, and step conversion deltas.
14. `tier-pyramid.html`: Stratified capability stack and trust boundary diagram with stacked trapezoidal tiers on a 4px grid and orthogonal callouts.

### The 9 CSS Micro-Patterns (`library/patterns/`)
1. `accent-focal-block.css`: Single full-bleed accent-colored block (`var(--accent)` with `var(--accent-on)` text); max 1 per deck.
2. `data-table.css`: Projector-optimized table with >= 20px font floor, tabular numbers, and total/delta summary rows.
3. `callout-strip.css`: Strategic conclusion or operational SLA banner strip with a solid accent border, plus `.quote-callout` (`.quote-text`, `.quote-source`) for editorial pull-quotes.
4. `code-block.css`: Projector-legible >= 18px monospace code and CLI trace block with `.code-line.is-focal` highlighting, plus `.code-block--terminal` (`.term-dots`) chrome.
5. `diff-block.css`: Monospace unified diff block (`.diff-block`, `.diff-add`, `.diff-del`, `.diff-ctx`) using semantic committed/rejected tokens with `+`/`-` prefixes.
6. `roadmap-grid.css`: Hairline-divided 3- or 4-column Now/Next/Later roadmap grid (`.roadmap-grid`, `.roadmap-now`, `.roadmap-next`, `.roadmap-later`).
7. `metric-cards.css`: Projector-legible KPI scorecard strip (`.metric-strip`, `.metric-strip--hairline`, `.metric-tile`, `.metric-value`, `.metric-label`, `.metric-delta` with tabular numbers and `.is-positive`/`.is-negative` states).
8. `timeline-rail.css`: Vertical or horizontal (`.timeline-rail--horizontal`) milestone spine (`.timeline-rail`, `.timeline-item`, `.timeline-marker`, `.timeline-date`, `.timeline-title`, `.timeline-desc`).
9. `code-diff.css`: Monospace syntax migration and API evolution diff pattern with 1px hairline borders, unboxed layout, and high-contrast additions and deletions.

---

## 3. Theme Picker & Font Requirements

Themes define semantic tokens only. Decks select exactly ONE theme across all slides. The theme header specifies the required font files in `library/fonts/`:

- `bold-signal.css` (Dark Engineering):
  - Required Fonts: `archivo-black.css`, `space-grotesk.css`
  - Canvas: `#0a0d12` (dark radial gradient), white ink, focal orange accent (`#FF5722`), cyan secondary (`#38bdf8`).
- `editorial-cream.css` (Executive Pitch & Strategic Review):
  - Required Fonts: `sora.css`, `dm-sans.css`
  - Canvas: `#f8f6f1` (warm cream paper), charcoal ink, terracotta accent (`#b33927`), pine secondary (`#2b5c54`).
- `ink-paper.css` (Classical Academic & Research):
  - Required Fonts: none (uses native system serif stack: Charter, Georgia, serif).
  - Canvas: `#f5f4ed` (parchment), carbon ink, single ink-blue accent (`#1b365d`).
- `apple-clean.css` (Minimalist Swiss Precision):
  - Required Fonts: none (uses native system font stack: -apple-system, SF Pro).
  - Canvas: `#fbfbfd` (clean neutral), graphite ink, signature blue accent (`#0066cc`).
- `forest-editorial.css` (Botanical Moss Dark & Warm Terracotta):
  - Required Fonts: `dm-sans.css` (paired with native Georgia/Iowan Old Style serif display).
  - Canvas: `#0e1a15` (deep moss forest), ivory ink (`#f4f1ea`), warm terracotta amber accent (`#d97736`), jade secondary (`#6ec4a7`).
- `cobalt-blueprint.css` (Architectural Navy & Drafting Cyan):
  - Required Fonts: `space-grotesk.css`
  - Canvas: `#081326` (deep navy blueprint), crisp white ink (`#f8fafc`), electric cyan accent (`#38bdf8`), gold secondary (`#facc15`).
- `warm-terracotta.css` (Warm Sand Linen & Burnt Sienna):
  - Required Fonts: `archivo-black.css`, `dm-sans.css`
  - Canvas: `#f6efe5` (warm sand linen), espresso ink (`#2c1f17`), burnt sienna accent (`#b84722`), patina secondary (`#2c6e63`).
- `midnight-plum.css` (Deep Charcoal-Plum & Burnished Gold):
  - Required Fonts: `sora.css`, `dm-sans.css`
  - Canvas: `#14101a` (deep charcoal-plum), alabaster ink (`#f6f3f8`), gold-amber accent (`#eab308`), coral secondary (`#f08080`).
- `sage-calm.css` (Calm Botanical & Low-Glare Executive Precision):
  - Required Fonts: none (uses native system font stack: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif).
  - Canvas: `#f4f6f2` (calm pale sage paper), deep slate ink (`#1b2824`), botanical sage accent (`#3d6b52`), dark sage accent-ink (`#2b4e3b`), forest pine secondary (`#2b5c54`).

---

## 4. Animation & Motion Model Picker

Motion timing is built into `templates/deck-skeleton.html` (`--fade-out-ms`, `--fade-in-ms`, `--stagger-ms`) and documented in `library/animations/crossfade.css`:
- `calm` (`data-motion="calm"`): ~450ms total transition. Best for executive reviews, formal board decks, and bright projector displays.
- `brisk` (`data-motion="brisk"`): ~240ms total transition. Best for rapid walkthroughs, technical demos, and interactive reviews.

### State Motion Primitives (`library/animations/state-motion.css`)
- **7 Micro-Primitives**:
  1. `path-draw`: Stroke drawing animation with `pathLength="100"`.
  2. `bar-grow`: Quantitative vertical bar growth from bottom.
  3. `node-beacon`: Concentric ripple ring pulsing on active nodes.
  4. `focus-dim`: Dims non-focal elements to 25% opacity.
  5. `stagger`: Smooth fade-up (10px / 40ms) on `.stagger-item`.
  6. `loop-cycle`: Subtle rotation for cyclic feedback paths.
  7. `stream-drift`: Stroke dashoffset animation for flowing ribbons and connector paths.
- **3 Zero-Reflow Micro-Motion Patterns**:
  1. Staggered fade-up group (`.micro-stagger-group`).
  2. Vertical telemetry ticker (`.micro-ticker`).
  3. Animated SVG travelling dots (`.micro-connector-flow`).
- **5 State Classes**:
  `.state-idle`, `.state-candidate`, `.state-active`, `.state-committed`, `.state-rejected`.
- **Rules**:
  - Static-first visibility: `.stagger-item` and `.micro-stagger-group > *` start opaque by default and only hide (`opacity: 0`) when `body.motion-ready` is set by `DeckEngine`.
  - Maximum ONE micro-motion pattern per slide.
  - Strictly forbidden on pole slides (`layouts/pole-hero.html`, `layouts/pole-stat.html`).
  - Full `@media (prefers-reduced-motion: reduce)` fallback required.

---

## 5. The Six Architectural Invariants

1. **Zero Box Prison**: Never enclose content inside card boxes. Content sits openly on the canvas, delineated by 1px hairlines.
2. **One Theme Per Deck**: The chosen theme tokens apply across all slides. Never switch themes between slides.
3. **One Motion Timing Per Deck**: Animation preset (`calm` or `brisk`) is applied to `#deck-viewport`.
4. **Token References Only**: Components contain zero hardcoded colors or fonts. All styles reference `var(--*)` (including `--accent-ink` for small labels and both `--font-mono` / `--font-code`).
5. **R-11 Distribution Compliance**: Every slide must satisfy vertical content span >= 65%, internal gaps <= 150px, and zero stage ink overflow.
6. **Zero External Dependencies**: Standalone single-file HTML execution offline with zero external network requests. When embedding multiple diagrams of the same archetype, give each `<pattern id="...">` / `<marker id="...">` a unique suffix.

---

## 6. Architectural Decision: Rejection of View Transitions API

- **Decision**: The super-slides motion engine strictly retains its custom zero-dependency asynchronous crossfade model with scale settle.
- **Evaluation**: The browser-native CSS View Transitions API was evaluated. While it provides element morphing in modern Chromium, it introduces non-standard behavior when loaded from `file://` offline protocols, breaks cross-browser consistency in self-contained single-file decks, and fails to handle dual-modality touch-pointer events cleanly.
- **Outcome**: The View Transitions API is explicitly rejected. All transitions remain offline-compatible via standard CSS opacity and transform transitions.
