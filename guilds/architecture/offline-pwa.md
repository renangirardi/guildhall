# Architecture Guild — Offline / PWA

> Annex of `guilds/architecture.md` (see its "Annexes" index). Read when:
> the Quest Brief requires the app to work offline or be installable.
> Applies to: web-app Quests on the default stack.
> Evidence for every rule: storva (2026-11/12), one Quest so far.

Data that lives on the device follows the Data Guild's annex
`client-side-persistence.md`. An offline app can have a backend, so the
two annexes apply independently.

## Service worker and routes
- Serwist (or its then-current equivalent) is the default tool.
- A route that must work offline is static. An ID created on the client
  goes in the query string, not in a dynamic segment. Other routes are
  not restricted.
- Every offline route is precached. `/api/*` is network-only, so a
  cached response never stands in for a live one.
- No automatic `skipWaiting`: a waiting version shows a visible update
  prompt and takes over when the user accepts.
- `sw.js` is served with `Cache-Control: no-cache`, so a new deploy is
  always noticed.
> Enforcement: agent-reviewed — Warden. The header and route-matching
> rules are candidates for a script once a second Quest uses this annex.

## Client-side navigation works offline
Moving between offline routes stays a client-side navigation while
offline, with no console errors and no failed requests. A page that
renders only because Next.js fell back to a full reload does not meet
this. How to achieve it is the Quest's choice; the recipe below is a
known-working starting point, not a rule.
> Enforcement: agent-reviewed — verified by "The offline check" below.

## The offline check
Run before a feature that touches offline routes, the service worker or
its configuration is approved, and after any Next.js or service-worker
tool upgrade:
1. Use a production build, loaded once online.
2. **Stop the server.** Page-level network emulation alone does not
   count: the service worker's own fetches may still reach the server.
3. Navigate between the offline routes, and reload each one normally. A
   force reload bypasses the service worker by design and is expected
   to fail.
4. Pass means no console errors and no failed requests, not only that
   pages render. Include a route with a query string and the manifest.
> Enforcement: agent-reviewed — Artificer reports the result at its
> Checkpoint and Warden confirms it covers the four points. It stays
> manual until the Testing/QA Guild's "Integration/e2e tests" gap closes.

## Recipe (Serwist 9.6, checked 2026-12)
Depends on tool defaults and on internal Next.js conventions; re-run the
offline check instead of trusting it after an upgrade.
- Configurator mode (`@serwist/next/config`, `serwist build` after
  `next build`) works with the default Turbopack build.
- It precaches prerendered HTML, but not the RSC payloads that
  client-side navigation fetches. At install, fetch `<route>?_rsc=` with
  the header `RSC: 1` for each precached page, into a cache named per
  build; fail the install if one fails; delete old caches on activate.
- Answer RSC navigation requests from that cache first. Send prefetch
  requests to the network. Return `204` when the network fails.
- Precache a not-found fallback, and the web app manifest, which the
  default patterns leave out.
- Set `precacheOptions.ignoreURLParametersMatching` so query-string
  routes match, keeping `_rsc` un-ignored.
- Put a `NetworkOnly` rule for `/api/*` before `defaultCache`, which
  otherwise caches `/api` GETs.
- Set `reloadOnOnline={false}` on `SerwistProvider`; its default reloads
  the page on reconnect.
