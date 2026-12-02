# Design Specifications

## Overview
This directory serves as the centralized repository for Elephant-Goldfish Model (EGM) technical specifications, design documents, and architecture proposals for `super-slides`.

## Interface
- [Design Sitemap](./SITEMAP.md): Index and lifecycle tracking registry for all design specifications.
- [0001: Core Slide Deck Engine & Architecture](./0001-core-deck-engine.md): Historical TypeScript engine proposal (Superseded by 0002).
- [0002: Super Slides AgentSkill Specification](./0002-super-slides-skill-specification.md): Single-file offline AgentSkill architecture (Amended by current `SKILL.md` & `library/` refactor).
- [0003: Dual-Modality Interaction & Motion Architecture](./0003-dual-modality-interaction-architecture.md): Macro/micro input isolation and crossfade amendment.

## Invariants
- Every proposed architectural change or core feature addition must have a corresponding EGM design document in this directory.
- Specifications must adhere to the EGM design doc schema before submission to review.
- Active design proposals must be indexed within [SITEMAP.md](./SITEMAP.md).

## Side Effects
- Documents architectural decisions and binds future implementation tasks to verified specifications.

## Verification
- Run: `npm test`
