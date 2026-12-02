# Super Slides

Zero-dependency, anti-slop HTML presentation authoring skill for AI coding agents.

`super-slides` generates self-contained, animation-rich, 16:9 presentations (`slides.html`) running completely offline directly from `file://` paths or local servers, with zero external network requests or CDN dependencies.

## Quickstart

Install the skill across supported agents (Antigravity, Claude Code, Cursor, Codex, OpenCode):

```bash
npx skills add . -g --all
```

To verify installed skills:

```bash
npx skills ls -g
```

## Interaction Model

`super-slides` enforces a strict dual-modality interaction boundary:

- **Macro Deck Navigation (Keyboard and Touch)**: Horizontal slide translations and fragment reveals are controlled exclusively through keyboard shortcuts and touch swipe gestures.
- **Micro In-Slide Interactivity (Pointer / Mouse)**: The 1920x1080 slide canvas is reserved entirely for internal element interactions (scrollable code blocks marked `data-prevent-slide-swipe`, SVG node highlights, and interactive state inspections).
- **Zero Screen Clutter**: No persistent floating navigation docks, overlay arrows, or bottom control bars exist to obstruct content or cause accidental mis-clicks.

## Canonical Keyboard Navigation

| Key | Action |
|---|---|
| `ArrowRight` / `Space` / `PageDown` | Advance to next fragment or next slide |
| `ArrowLeft` / `Backspace` / `PageUp` | Return to previous fragment or previous slide |
| `Home` | Jump to first slide |
| `End` | Jump to last slide |
| `F` | Toggle fullscreen mode |
| `O` | Toggle slide grid overview mode |
| `?` | Toggle shortcut help overlay |

> Speaker notes intentionally omitted per author decision 2026-11-15.

## Cross-Window Synchronization

The runtime includes a lightweight scoped `BroadcastChannel('super-slides-sync:<deck-scope>')` integration with an initial `request-state` handshake, dispatches a bubbling `slidechange` `CustomEvent` on slide settle, and supports `[data-noscale]` on `#deck-viewport` for 1:1 `1920x1080` capture.
Note that cross-window presenter synchronization works only over `http://localhost`, never over `file://` (browsers enforce opaque origins `origin: null` on local file paths, preventing cross-window channel communication). When viewed offline via `file://`, the deck operates in self-contained single-window presentation mode.

## Modular Component Library

`library/` provides 8 WCAG-verified themes, 9 unboxed spatial layouts (including `bento-grid` and `statement-quote`), 9 inline SVG diagram archetypes (including `sequence-flow` and `before-after-delta`), and 8 CSS micro-patterns (`accent-focal-block`, `callout-strip`, `code-block`, `data-table`, `diff-block`, `metric-cards`, `roadmap-grid`, `timeline-rail`).

## Reference Example Decks

- `examples/library-showcase.html`: 8-slide `cobalt-blueprint` golden deck composed directly from `library/` layouts, SVG diagrams, CSS micro-patterns, and surface utilities.
- `examples/technical-architecture.html`: 8-slide dark engineering deck demonstrating crossfade motion, `data-transition="cut"`, `data-prevent-slide-swipe`, inline SVGs, and `#shortcut-hud`.
- `examples/executive-pitch.html`: 6-slide warm editorial pitch deck demonstrating typographic hierarchy, numeric highlights, and offline font embedding.

## Repository and Package Boundary

The distributed skill package includes `SKILL.md`, `README.md`, `references/`, `library/`, `templates/`, and `examples/` as specified in the `package.json` files allowlist. Development artifacts, test harnesses (`tests/`), documentation specifications (`docs/`), and scratch scripts remain strictly in the repository root for ongoing verification and testing without polluting the published skill distribution.

## Offline Verification

Generated decks are verified against strict offline invariants:

1. **Zero External Requests**: Disconnect network or open DevTools Network tab. Confirm 0 failed HTTP/HTTPS requests.
2. **Viewport Invariance & Print Fidelity**: Resize browser window across ultra-wide, standard 16:9, 4:3, and portrait dimensions. The CSS transform matrix scale preserves 16:9 proportions with clean letterboxing and zero vertical page scrollbars; `@media print` preserves background colors (`print-color-adjust: exact`) and avoids trailing blank pages (`:last-child`).
3. **Automated Verification**: Run the project verification suite (or target a generated deck):

```bash
npm test
npm test -- path/to/slides.html
```
