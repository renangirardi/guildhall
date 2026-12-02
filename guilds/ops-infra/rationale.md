# Ops/Infra Guild — Rationale

> Annex of `guilds/ops-infra.md` (see its "Annexes" index). Read when:
> questioning or changing why the pipeline is shaped as it is.
> A section cited as "above" or "below" may live in `guilds/ops-infra.md` or
> another annex; its "Annexes" index says where.

## Where the branch-naming and commit-format checks run
The Code Style Guild states their enforcement ambiguously by
design — "a CI check (or pre-push hook)" for branch naming, "commit-msg
hook or CI check" for commits — and leaves resolving that to whichever
Guild owns the pipeline, the same way it leaves *where* lint and format
run to this Guild rather than claiming a pipeline position itself.
Resolution: both, the same split lint and format already use. A local
`commit-msg` hook (`commitlint` via `husky`, installed at scaffold time)
gives fast feedback on the developer's own machine, mirroring how
ESLint/Prettier already run locally through editor integration before
CI ever sees them. But the actual gate is the CI job (steps 1-2): a local
hook can be skipped (`--no-verify`) or simply never installed on a
fresh clone or CI runner, so nothing this Guild calls "blocking" can
depend on a local hook alone.

## Why PR hygiene is a separate tier
Branch-name and commit-format checks say nothing about the code that ends up in
production — a PR with a perfectly safe, well-tested diff can fail
only because of how the branch was named or a commit message was
phrased. That distinction stops being academic the moment the PR
merges: a deploy-safety failure would have meant something is now
live and broken, while a hygiene failure means nothing about
production at all — a branch name and a commit message don't outlive
the merge in any way that touches the running app. They still gate
merge, and on this pipeline merge and deploy are the same event, so
mechanically they still block *this* deploy — but they're a
process gate on how the change was made, not a judgment on whether
the change itself is safe to run, which is why they're listed
separately instead of alongside the checks that are.
