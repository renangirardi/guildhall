# ADR 0007: Mocks and an integration contract for not-yet-built dependencies

## Status
Accepted

## Context
Decided 2026-08-30, from real use. Nothing handled a Quest that depends
on another application nobody has built yet. The canonical case is a
frontend needing a backend, but the same applies in any direction: an
API depending on another API, a CLI depending on a service. The Quest
couldn't be tested on its own, and nothing recorded what the other app
would have to implement.

## Decision
Herald's Vision Mode intake (ADR 0005, question 5) asks about such a
dependency explicitly. When there is one, Loremaster makes one more
architecture decision in `/quest-embark`: the mock strategy.
- Default: static fixtures, not network interception. Mock data lives
  in one root `mocks/` directory. A thin data-access layer in `/lib`
  reads `mocks/` and switches to the real call when the dependency's
  base URL is configured (`.env.example`). A network-interception
  library (e.g. MSW) is an allowed deviation, with justification.
- `docs/integration-contract.md` records what the other app must
  implement, written incrementally. Loremaster writes a skeleton in
  `/quest-embark`. Each `/quest-forge` that touches the dependency has
  Artificer add one entry per new operation (request/response, errors,
  auth), using the same shape as the fixture added to `mocks/`. Warden
  checks that both describe the same thing.
- Each contract entry carries enough "why" for the file to be pasted as
  the idea for that dependency's own future `/quest-embark`.

Changes: Architecture `0.1.10`→`0.1.11` (the rule); AI/Agents
`0.1.9`→`0.1.10` (output-location rows); Product/Ideation
`0.1.10`→`0.1.11` (intake question); Documentation `0.1.11`→`0.1.12`
(README points to `mocks/` and the contract). `guildhallVersion`
`0.1.14`. No skill or template change: Loremaster and Artificer already
read the whole Guild.

## Consequences
- A dependent Quest is testable alone from day one.
- The rule covers only the consuming side; the shape of an API the
  Quest itself exposes stays out of scope.
