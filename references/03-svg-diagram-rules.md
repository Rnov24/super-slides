# Reference 03: High-Precision SVG Diagram Rules

This reference establishes the mechanical and visual rules for authoring inline SVG diagrams in `super-slides`.

All vector diagrams must follow editorial diagram discipline (adapted from Cathryn Lavery and systems engineering standards). Automated flowchart generators, uncalibrated lines, and generic icon slop are strictly banned.

---

## 1. Geometric Grid & Canonical ViewBoxes

1. **4px Coordinate Grid Snap & Allowed Dimensions**:
   - All vertex centers, edge endpoints, box coordinates, and radii must snap to a 4px coordinate grid (e.g., 120, 160, 240, 280, 460).
   - Never use arbitrary sub-pixel floating coordinates.
   - Allowed 4px dimension presets: box widths `80, 120, 160, 200, 240, 280, 320`; gaps `20, 24, 32, 40, 48`; corner radii `4, 6, 8`.
2. **Canonical ViewBox, Borderless Frame & Accessibility**:
   - Standard 16:9 diagram viewBox is strictly `0 0 1200 675`.
   - Permitted wide-band exceptions:
     - Split canvas right pane: `0 0 760 520`
     - Full diagram dedicated canvas: `0 0 1720 680`
   - Diagram containers (`.diagram-frame`, `.full-diagram-canvas`) render **borderless on the slide ground by default** (`border: none; background: transparent; padding: 0;`); use opt-in `.diagram-frame--bordered` only when an explicit boundary is required.
   - Every `<svg>` element must specify `viewBox`, `preserveAspectRatio="xMidYMid meet"`, `role="img"`, `aria-labelledby="<slug>-title <slug>-desc"`, and `<title id="<slug>-title">` + `<desc id="<slug>-desc">` as first children (or `aria-hidden="true"` on purely decorative arrows).
   - Give every `<pattern id>`, `<marker id>`, `<title id>`, and `<desc id>` a unique slug per slide when multiple SVG diagrams appear in the same deck.
3. **Typography, Width-Budget Formula & Contrast Floor Inside SVGs**:
   - All SVG text labels must be `>= 14px` (no 10px-12px micro labels).
   - Size enclosing pills/boxes safely under system-font fallback (`apple-clean`, `ink-paper`) using the width-budget formula: `minWidth >= chars * (factor * fontSize) + 24`, where `factor` is `0.60` (sans), `0.62` (mono), or `1.0` (CJK).
   - Use `font-family="var(--font-mono)"` for telemetry/code tags and `fill="var(--accent-ink)"` for small accent labels on light or surface backgrounds. Use `--series-1`, `--series-2`, `--series-3` for multi-series charts.

---

## 2. The Opaque Halo Pill & Off-Line Label Rule (Anti-Slicing)

A diagram line or connector must NEVER slice through text labels:
- **6-10px Off-Line Preference**: Offset edge labels `6px` to `10px` away from the connector stroke whenever space permits so the stroke stays traceable.
- **Mandatory Opaque Mask**: Whenever a label or translucent node (`--accent-soft`) sits near or over a stroke/grid, paint an OPAQUE background mask with `fill="var(--surface)"` (or `var(--bg)`) underneath it.
- **Translucent Soft Fills Banned Behind Labels**: Never place labels directly on translucent fills without an opaque base rect underneath; lines underneath bleed through and ruin projector legibility.
- **Anti-Crossing Paint Order**: In the SVG DOM, all label pills and text elements must be painted AFTER (below in document order) all intersecting lines and connector paths. Alternatively, connector paths must be rerouted around the label with a minimum 8px clearance.

```xml
<!-- CORRECT Opaque Halo Pill Pattern -->
<line x1="160" y1="200" x2="480" y2="200" stroke="var(--surface-border)" stroke-width="2" />
<rect x="280" y="186" width="80" height="28" rx="14" fill="var(--surface)" stroke="var(--surface-border)" stroke-width="1" />
<text x="320" y="205" text-anchor="middle" font-family="var(--font-mono)" font-size="14" font-weight="700" fill="var(--text)">4 km</text>
```

---

## 3. Stroke Animation with pathLength="100"

All animated paths, curves, and traversing lines must declare `pathLength="100"`:
- Declaring `pathLength="100"` normalizes the path stroke length to a percentage basis, regardless of complex bezier coordinate lengths.
- Enables deterministic CSS stroke drawing animations without calculating manual pixel lengths:
```xml
<path d="M 120 560 Q 600 550 1000 535 T 1620 510" fill="none" stroke="var(--accent)" stroke-width="4" pathLength="100" class="path-draw" />
```

---

## 4. Orthogonal Elbow Connectors, Fan-Out Ports & Crossing Hops

Connectors linking nodes, subsystems, or callout cards must use orthogonal elbow geometry:
- Never draw diagonal lines slicing across unrelated components.
- Keep port entries perpendicular and at least `8px` away from box corners (never border-riding).
- For `N` fan-out ports along an edge of length `L`, space port `k` (`1..N`) at `L * k / (N + 1)` with `>= 12px` spacing.
- Use horizontal and vertical legs joined by circular fillets with radius `r=8`, and for unavoidable wire crossings insert a semicircular hop arc (`a 8,8 0 0,1 16,0`):
```xml
<!-- Orthogonal Elbow Connector (r=8) & Crossing Hop -->
<path d="M 280 160 L 460 160 Q 468 160 468 168 L 468 280" fill="none" stroke="var(--surface-border)" stroke-width="2" />
<path d="M 200 240 L 292 240 a 8,8 0 0,1 16,0 L 400 240" fill="none" stroke="var(--surface-border)" stroke-width="2" />
```
- **Dashed Margin Annotation Leader**: For editorial side callouts (distinct from solid flow arrows), use a dashed Bezier leader (`stroke="var(--text-muted)" stroke-width="1.5" stroke-dasharray="4 3" fill="none"`) ending with `<circle r="2" fill="var(--text-muted)" />`.
- Maintain a 6px to 10px gap between arrow terminations and target boundaries.

---

## 5. Inline Minimal Icon `<path>` Snippets (`24x24` `currentColor`)

Use crisp stroke-only inline vectors (`stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" fill="none"`) instead of emojis or heavy icon packs:
- `server`: `<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><line x1="7" y1="7.5" x2="7.01" y2="7.5"/><line x1="7" y1="16.5" x2="7.01" y2="16.5"/>`
- `database`: `<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5"/><path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3"/>`
- `queue`: `<rect x="4" y="4" width="16" height="4" rx="1"/><rect x="4" y="10" width="16" height="4" rx="1"/><rect x="4" y="16" width="16" height="4" rx="1"/>`
- `lock`: `<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>`
- `cloud`: `<path d="M17.5 19H7a4 4 0 0 1-.5-7.97A5.5 5.5 0 0 1 17.2 9.5 3.5 3.5 0 0 1 17.5 19z"/>`
- `user`: `<circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/>`
- `terminal`: `<polyline points="5 7 10 12 5 17"/><line x1="12" y1="17" x2="19" y2="17"/>`

---

## 6. Diagram Complexity Budget Ceilings

To preserve instant scannability, every standalone diagram must observe strict complexity limits:
- Maximum 9 nodes or subsystem blocks.
- Maximum 12 connector arrows.
- Maximum 2 accent-orange focal elements.
- Maximum 2 decision callout badges.
- If a system exceeds these ceilings, split into an overview diagram followed by a detailed drill-down slide.

---

## 7. Zero Elevation Shadows and Flat Tonal Planes

- Drop shadows, glow halos, and blurry elevation filters and blur filters are strictly BANNED across all SVG elements.
- Depth and hierarchy are achieved exclusively through:
  - 1px hairlines (`stroke="var(--surface-border)" stroke-width="1"`).
  - Tonal contrast between `var(--bg)` and `var(--surface)`.
  - Focused accent strokes (`stroke="var(--accent)" stroke-width="3"` or `4`).
