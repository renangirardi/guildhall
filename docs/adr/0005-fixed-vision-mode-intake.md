# ADR 0005: A fixed round of intake questions in Herald's Vision Mode

## Status
Accepted

## Context
Decided 2026-08-30, from real use of `/quest-embark`. Agents in that
phase — Herald above all — decided too much on their own, and the Quest
Brief sometimes didn't reflect what the developer wanted. Root cause:
the Product/Ideation rule of the time told Herald to infer whatever the
idea didn't settle and to ask only when something was genuinely
ambiguous ("one question, not an intake form").

## Decision
In Vision Mode only, Herald always asks six questions, together, in one
short numbered message, before drafting `docs/quest-brief.md`:
1. Problem and audience.
2. Confirmed `type` (`web-app | api | cli | script`), and single- or
   multi-user for `web-app`/`api`.
3. v1 limits — what's essential now versus deliberately later.
4. A verifiable success criterion.
5. Known constraints — technical preference, required integration,
   specific runtime environment (later also: a dependency on another
   app not built yet, ADR 0007).
6. Explicit non-goals — distinct from "left out of v1".

Feature Brief Mode (`/quest-forge`) keeps the old model: one question
only when the feature is ambiguous. Loremaster gets no intake round —
considered and rejected in the same change; it applies Architecture and
Data defaults and flags deviations at its Checkpoint.

Changes: Product/Ideation `0.1.9`→`0.1.10` ("Vision Mode intake";
"Herald's authority" restricted to Feature Brief Mode);
`quest-embark/SKILL.md` briefs Herald to run the intake and wait for
answers (`agentTemplatesVersion` `0.1.1`→`0.1.2`).

## Consequences
- The Brief is anchored to explicit answers instead of inference.
- The intake is not a Checkpoint: it asks before Herald works, rather
  than approving what Herald produced. It uses the same "ask and end
  the turn" mechanism.
- `herald.md` still says "never a full intake form"; the skill's
  delegation brief overrides it until the template is rewritten.
