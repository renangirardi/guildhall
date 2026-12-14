# Code Style Guild — Lint config for size and boundaries

> Annex of `guilds/code-style.md` (see its "Annexes" index). Read when:
> scaffolding a Quest, or changing its ESLint or dependency-cruiser config.
> A section cited as "above" or "below" may live in `guilds/code-style.md` or
> another annex; its "Annexes" index says where.

## ESLint
Add these entries to the flat config (`eslint.config.mjs`) the scaffold
generates, after `eslint-config-next` and before `eslint-config-prettier`:

```js
{
  rules: {
    "max-lines": ["error", { max: 300, skipBlankLines: true, skipComments: true }],
    "max-lines-per-function": [
      "error",
      { max: 50, skipBlankLines: true, skipComments: true },
    ],
  },
},
{
  files: ["**/*.test.*", "**/*.spec.*"],
  rules: { "max-lines-per-function": "off" },
},
```

Generated code stays in the config's `ignores` (e.g. the Prisma client
output directory), so the limits apply only to code people and agents
write.

## dependency-cruiser
Install `dependency-cruiser` as a dev dependency and commit
`.dependency-cruiser.cjs` at the Quest root:

```js
module.exports = {
  forbidden: [
    {
      name: "no-circular",
      severity: "error",
      from: {},
      to: { circular: true },
    },
    {
      name: "lib-stays-pure",
      comment: "Architecture Guild, Separation of concerns",
      severity: "error",
      from: { path: "^lib/" },
      to: { path: "^(components|app|hooks)/" },
    },
    {
      name: "hooks-below-ui",
      comment: "Architecture Guild, Folder structure",
      severity: "error",
      from: { path: "^hooks/" },
      to: { path: "^(components|app)/" },
    },
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    tsPreCompilationDeps: true, // also checks type-only imports
    tsConfig: { fileName: "tsconfig.json" },
  },
};
```

And a script in `package.json`, which CI runs as its own step:

```json
"lint:deps": "depcruise lib hooks components app --config .dependency-cruiser.cjs"
```

Folders that don't exist yet are dropped from the script until they do;
`depcruise` fails on a missing path.

## Pure folders: globals too
An import rule such as `lib-stays-pure` can't see the `process` global,
so a "pure" module can still read `process.env` or write to
`process.stdout`. Pair it with an ESLint override on the same folders:

```js
{
  files: ["lib/**/*.ts"],
  ignores: ["**/*.test.*"],
  rules: {
    "no-restricted-globals": ["error", "process"],
    "no-restricted-imports": ["error", "node:process", "process"],
  },
},
```

Why: quest-ledger's no-I/O rules passed while a pure module read the
environment.
