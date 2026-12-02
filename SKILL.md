---
name: super-slides
description: Create zero-dependency, animation-rich, single-file HTML presentations with 16:9 scaling, inline SVG diagrams, and strict anti-slop rules.
---

# Super Slides

Author zero-dependency, animation-rich, single-file HTML presentations (`slides.html`) running entirely offline from `file://` or `http://localhost`.

## Execution Mode Detection

The generator selects its execution mode directly from the user's initial prompt:
- **Autonomous One-Shot Mode (Default)**: Active when the user requests a presentation, topic deck, or notes conversion directly. Executes Phase 0 through Phase 4 in a single turn without pausing for intermediate gates.
- **Interactive Co-Design Mode**: Active only when the user explicitly requests brainstorming, outline review, or step-by-step guidance. Pauses for confirmation at Gate 1 (Beat Sheet) and Gate 2 (Tokens/Layouts).
- **Enhance Existing Deck Mode**: Active when editing or extending an existing `slides.html`. Read its existing `:root` tokens and slide layouts first, preserve single-file offline HTML invariants, split overflowing slides rather than shrinking text below 18px, and re-run `npm test -- path/to/slides.html`.

## The Generation Pipeline

```
[Phase 0: Distillation & Routing] -> [Phase 1: Narrative Scripting] -> [Gate 1*]
  -> [Phase 2: Visual Taste Discovery] -> [Gate 2*]
  -> [Phase 3: Modular Assembly]
  -> [Phase 4: Anti-Slop Audit] -> [Gate 4: Delivery]
  (*Gates 1 and 2 pause for human sign-off only in Interactive Co-Design Mode)
```

### Phase 0: Note-Distillation Protocol & Arc Routing

1. Distill raw notes into a single declarative thesis sentence.
2. Auto-calculate numerical deltas (differences, ratios, percentages) whenever raw data contains 2+ numbers.
3. Select ONE of 4 Narrative Arcs (see `references/01-narrative-scripting.md` for full stages):
   - **Algorithm Trace**: Hook -> Invariant -> Initial State -> Iterative Trace (Steps 1..N) -> Optimal State -> Complexity.
   - **Architecture Deep-Dive**: Bottleneck -> Failure Modes -> Architectural Shift -> Topology -> Data Flow -> Benchmarks.
   - **Concept Explainer**: Hook -> Definition -> Mechanism -> Parameter Comparison -> Practical Simulation -> Takeaway.
   - **Executive Pitch**: Hook -> Problem -> Friction -> Solution -> Proof -> CTA.
4. Enforce Mandatory Visual Escalation:
   - Chronology / stages: Never use bullet lists; escalate to `layouts/horizontal-track.html` or `layouts/split-canvas.html`.
   - Connected entities / networks: Escalate to inline SVG topology with state color coding (`diagrams/node-link-graph.html`).
   - 2+ metrics / numbers: Escalate to `layouts/pole-stat.html` (giant 220px+ numeral) or `diagrams/data-charts.html`.
   - Concept definitions: Escalate to formal invariant paired with counter-example (`diagrams/counter-example.html`).
5. Visual Rhythm & Pacing Director: Alternate pole/release slides (quiet, giant numeral or thesis) with dense analytical slides. Pole slides satisfy R-11 (vertical span >= 65%) via top+bottom spatial anchoring (title at y=72px, bottom chips at y=800-880px).
6. Zero-Jump Canvas Locking: For multi-step traces, title card position, SVG stage, and vertex coordinates must be 100% pixel-identical across step slides; `.locked-stage` is excluded from stagger animations; causal decision callout badges sit directly on the SVG canvas.

### Content-to-Visual Selection Matrix (Concise)

| Note Type / Slide Job | Preferred Layout (`library/layouts/`) | Preferred Diagram (`library/diagrams/`) | Pattern / Motion |
| :--- | :--- | :--- | :--- |
| Opening thesis, vision hook, closing pole | `pole-hero.html` | None (pure typography & anchors) | Forbidden on pole |
| Dominant headline metric, scale validation | `pole-stat.html` | None (220px+ figure + delta pill) | Forbidden on pole |
| Pull quote, manifesto, chapter divider | `statement-quote.html` | None (`.quote-callout`, `.slide-grid-bg`) | `micro-stagger-group` |
| Multi-part KPIs, asymmetric summary | `bento-grid.html` | None (hairline cells, focal tile) | `metric-cards.css`, `micro-stagger-group` |
| Side-by-side trade-offs, 3-pillar themes | `open-columns.html` | None (1px hairlines, no boxes) | `micro-stagger-group` |
| Ordered tenets, principles, milestones | `numbered-rows.html` | None (01, 02 index numerals) | `timeline-rail.css`, `micro-stagger-group` |
| State walkthrough, empirical case study | `split-canvas.html` | `node-link-graph.html` / anatomy | `path-draw`, `data-table`, `diff-block` |
| Sequential pipeline, protocol, roadmap | `horizontal-track.html` / `full-diagram.html` | `pipeline-flow.html` / `sequence-flow.html` | `micro-connector-flow`, `roadmap-grid` |
| Telemetry curves, quadrant, before/after | `full-diagram.html` | `data-charts.html` / `matrix-2x2.html` / `before-after-delta.html` | `path-draw`, `bar-grow` |
| Multi-track delivery, milestone roadmap | `timeline-roadmap.html` | None (multi-track grid & pins) | `micro-stagger-group` |
| Calibrated artifact comparison, before/after | `visual-compare.html` | None (calibrated 2:1 frames) | `focus-dim` |
| Systems dynamics, feedback flywheel | `full-diagram.html` | `causal-loop-diagram.html` | `loop-cycle` |
| Cumulative variance, attribution walk | `full-diagram.html` | `waterfall-bridge.html` | `bar-grow` |
| Code migration, syntax evolution diff | `split-canvas.html` | None (monospace diff block) | `code-diff.css` |
| Multi-criteria evaluation, trade-off matrix | `comparison-scorecard.html` | None (criteria rows + glyphs) | `micro-stagger-group` |
| Multi-metric health, operational scorecard | `kpi-dashboard.html` | None (4x2 grid with spine bars) | `micro-stagger-group` |
| Proportional volume, throughput conservation | `full-diagram.html` | `sankey-flow.html` | `stream-drift` |
| Stage-gated drop-off, conversion filter | `full-diagram.html` | `conversion-funnel.html` | `bar-grow` |
| Stratified capabilities, trust pyramid | `full-diagram.html` | `tier-pyramid.html` | `focus-dim` |

### Phase 1: Narrative Scripting & Story Spine

1. Read `references/01-narrative-scripting.md`.
2. Formulate audience persona, core thesis, and slide count budget (strictly 6 to 12 slides).
3. Follow the selected narrative arc stages and the 1-Takeaway Rule (one declarative takeaway per slide).
4. Apply the Action Title Formula: `[Subject] + [Active Verb] + [Outcome]`.
5. Produce the Beat Sheet outline table mapping slide number, arc stage, action title, takeaway, layout/diagram, and rhythm role.
6. **Gate 1**: In Interactive Co-Design Mode, output the Beat Sheet and await human approval. In Autonomous One-Shot Mode, proceed directly to Phase 2.

### Phase 2: Visual Taste Discovery & Token Definition

1. Read `references/02-visual-taste.md`.
2. Propose or select one of the 9 themes using system stacks or base64 fonts (see `references/02-visual-taste.md` for tokens and contrast):
   - Dark: `bold-signal`, `forest-editorial`, `cobalt-blueprint`, `midnight-plum`. Light: `editorial-cream`, `ink-paper`, `apple-clean`, `warm-terracotta`, `sage-calm`.
3. Define the complete semantic token contract in `:root`: `--bg`, `--bg-gradient`, `--surface`, `--surface-border`, `--surface-border-subtle`, `--text`, `--text-muted`, `--accent`, `--accent-ink`, `--accent-on`, `--accent-soft`, `--accent-alt`, `--accent-alt-soft`, `--state-*`, `--series-1..3`, `--font-display`, `--font-primary`, `--font-mono`, `--font-code`, `--radius-*`.
4. Validate WCAG 4.5:1 contrast across all text elements (use `--accent-ink` for small accent labels on light/surface backgrounds, `--accent-on` on solid `--accent` fills).
5. Map layouts, diagrams, and patterns to narrative beats.
6. **Gate 2**: In Interactive Co-Design Mode, output selected tokens and layout plan, and await approval. In Autonomous One-Shot Mode, proceed directly to Phase 3.

### Phase 3: Modular Assembly & Layout Construction

1. Read `library/README.md` (9 themes, 13 layouts, 14 diagrams, 9 CSS patterns) and start from `templates/deck-skeleton.html` (use `examples/library-showcase.html` as the library-composed golden deck reference).
2. **Font & `<style>` Assembly Order** inside `<head><style>`:
   - First, inline required base64 `@font-face` CSS from `library/fonts/` **inside `<style>`** at the `<!-- FONTS: ... -->` marker (`bold-signal` / `warm-terracotta` -> `archivo-black.css` + `space-grotesk.css` or `dm-sans.css`; `editorial-cream` / `midnight-plum` -> `sora.css` + `dm-sans.css`; `forest-editorial` -> `dm-sans.css`; `cobalt-blueprint` -> `space-grotesk.css`; `ink-paper`, `apple-clean`, and `sage-calm` -> system stacks).
   - Second, replace the default `:root` token block in `deck-skeleton.html` with the chosen `library/themes/*.css` `:root` block, **preserving** `--deck-scale`, `--fade-out-ms`, `--fade-in-ms`, `--stagger-ms`, and defining both `--font-mono` and `--font-code`.
   - Third, extract `<style>` blocks from used `library/layouts/*.html`, `library/patterns/*.css`, and `library/animations/state-motion.css` into `<head><style>`, deduplicating shared `.deck-footer`, `.diagram-frame`, and `.data-table` rules. Set `data-motion="calm"` or `"brisk"` on `#deck-viewport` (do NOT inline `crossfade.css`; `deck-skeleton.html` already includes the crossfade engine).
3. Mount selected `<section class="slide" data-layout="...">` blocks inside `.deck-canvas` and add `slide-current` to Slide 1.
4. When embedding `library/diagrams/*.html` inside `split-canvas.html` or `full-diagram.html`, strip the outer `<section class="diagram-spec">` and `<style>` wrapper, mount the `<svg>` (adapting `viewBox` if placed in `split-canvas.html`'s `760x520` pane or `full-diagram.html`'s `1720x680` stage), and give each `<pattern id>`, `<marker id>`, and `<title id>` a unique ID per slide. Diagram frames default to borderless (`.diagram-frame--bordered` is opt-in).
5. Enforce `.locked-stage` and causal decision badges on multi-step walkthroughs (`split-canvas.html`).
6. Replace sample copy with beat content. Enforce R-15 (narrative prose <= 40 words/slide or ~120 CJK chars; data tables & SVG labels excluded) and R-16 (`>= 18px` body text; `>= 14px` SVG diagram labels).
7. Opt-in motion: `DeckEngine` adds `body.motion-ready` on init so `.stagger-item` / `.micro-stagger-group` (`state-motion.css`) stay static-first visible if JS is disabled. Use at most one pattern per slide, and never on pole slides.
8. Verify all slides satisfy P0-P2 requirements (R-11 content span >= 65%, max internal gap <= 150px, zero ink overflow).

### Phase 4: Anti-Slop Deck Audit & Quality Filter

1. Read `references/04-anti-slop-audit.md`.
2. Execute the anti-slop verification rules (note: `R-08`, `R-12`, `R-13` are retired/consolidated):
   - R-01 (Purpose Test), R-02 (Icon Sanity), R-03 (Text Economy), R-04 (Zero Network), R-05 (Em-Dash Ban), R-06 (Aspect Containment), R-07 (Contrast Guarantee >= 4.5:1), R-09 (Keyboard Navigation), R-10 (Print Fidelity), R-11 (Vertical Fill >= 65%, Gap <= 150px), R-14 (Layout Variety with Walkthrough Exception), R-15 (Prose Limit <= 40 words), R-16 (18px Body / 14px SVG Floor), R-17 (Stage Integrity flex-shrink: 0).
3. Run `npm test -- path/to/slides.html` and fix any violations before output.
4. **Gate 4 (Final Delivery)**: Deliver the standalone, validated `slides.html` with a concise 3-line summary:
   - File path, slide count, and `npm test -- path/to/slides.html` pass result.
   - Keyboard/touch shortcuts (`Arrows`/`Space` step, `O` overview, `F` fullscreen, `?` help).
   - Customization hint: edit `:root` CSS variables at the top of `<style>` to adjust palette or motion timing.

## Core Invariants

- **Zero External Dependencies**: Single `.html` file with zero network calls; fonts base64-embedded.
- **Dual-Modality Isolation**: Macro navigation via keyboard/touch; micro interactivity via pointer inside slides.
- **Matrix Scaling**: Responsive letterboxing maintaining 16:9 canvas at all viewports.
- **Zero Em-Dashes**: No em-dashes in slide titles, body copy, diagram labels, or code.
