# ADR 0002: Layered architecture enforced by lint

**Status:** accepted

## Context

A portfolio is a showcase: the code will be read. It should show how a large Angular codebase stays maintainable, even though this one is small.

## Decision

`src/app` is split into layers. A layer may only import from the layers to its left:

```
domain → data → core → shared → terminal → shell
                         ↘ features
```

| Layer      | Contains                                                                             | May import                    |
| ---------- | ------------------------------------------------------------------------------------ | ----------------------------- |
| `domain`   | Pure TypeScript: models, experience maths, parser, VFS, fuzzy search, code tokens    | nothing (no Angular, no RxJS) |
| `data`     | Content files, repository port and adapter, read-model queries                       | domain                        |
| `core`     | App-wide services: settings, i18n, shortcuts, commands, workbench state, SEO, errors | domain, data                  |
| `shared`   | Presentational building blocks: icon, kbd, code view                                 | domain, core                  |
| `terminal` | Shell engine and commands                                                            | domain, data, core, shared    |
| `shell`    | IDE chrome: title bar, activity bar, tabs, panel, palette, dialogs                   | everything above              |
| `features` | Lazy-loaded pages                                                                    | domain, data, core, shared    |

`eslint-plugin-boundaries` fails the lint on any violation, and `no-restricted-imports` keeps Angular out of `domain`.

## Consequences

- The domain layer runs in plain Node and is unit-tested without TestBed (the specs run in milliseconds).
- Features can't reach into the terminal or the shell; they talk to them through `CommandRegistry` and `WorkbenchStore`.
