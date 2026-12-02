# System Architecture & Subsystem Contracts

## Overview
This package defines the core runtime interfaces, subsystem boundaries, and architectural invariants governing the `super-slides` single-file HTML presentation generation and rendering pipeline.

## Interface
- `DeckEngine` (`templates/deck-skeleton.html`): Inline vanilla JS controller managing 16:9 matrix scaling (`--deck-scale`), crossfade transitions with single-flight coalescing and fallback safety timer, `.fragment` stepping, `#shortcut-hud` (`?`), overview grid mode (`O`), fullscreen (`F`), touch swipe exclusion (`data-prevent-slide-swipe`), and `BroadcastChannel('super-slides-sync')`.
- `Theme & Token Contract` (`library/themes/*.css`, `templates/tokens.css`): Three-tier CSS custom properties (`--bg`, `--bg-gradient`, `--surface`, `--surface-border`, `--surface-border-subtle`, `--text`, `--text-muted`, `--accent`, `--accent-ink`, `--accent-on`, `--accent-soft`, `--accent-alt`, `--accent-alt-soft`, `--state-*`, `--font-display`, `--font-primary`, `--font-mono`, `--font-code`, `--radius-*`).
- `Modular Component Library` (`library/`): Unboxed spatial layouts (`library/layouts/`), inline SVG diagram archetypes (`library/diagrams/`), CSS micro-patterns (`library/patterns/`), state motion primitives (`library/animations/`), and offline base64 woff2 fonts (`library/fonts/`).

## Invariants
- Generated presentations are single-file `.html` artifacts with zero external network requests (`file://` and `http://localhost` offline compatible).
- Presentations maintain a strict 16:9 aspect ratio (`1920x1080` `.deck-canvas` with `flex-shrink: 0`) irrespective of parent container or browser dimensions.
- State transitions use the opacity + scale crossfade model (no horizontal `translate3d`/`translateX` push) with `prefers-reduced-motion: reduce` instant-cut compliance.
- State transitions remain bounded; slide indices cannot enter negative values or exceed total slide count.

## Side Effects
- Mutates DOM classes and inline transition styles within `#deck-viewport` and `.deck-canvas`.
- Emits cross-window navigation messages via `BroadcastChannel('super-slides-sync')` when served on same-origin HTTP (`http://localhost`), gracefully degrading to `null` under `file://`.
- Stores active slide index in `window.location.hash` (`#slide-N`).

## Verification
- Run: `npm test` (or `npm test -- path/to/slides.html`)
