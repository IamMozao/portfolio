# ADR 0003: Signals, zoneless, prerendered

**Status:** accepted

## Decision

- **Angular 22, zoneless, OnPush by default.** No zone.js in the bundle. All state is signals; RxJS appears once, to adapt router events (`toSignal`).
- **`@Service()`** (v22) for root services, `inject()` everywhere, no constructor injection.
- **Static prerendering** (`outputMode: "static"`). Every page and every `/technologies/:slug` (via `getPrerenderParams`) is HTML at build time. Hydration with event replay makes the IDE interactive.
- **Hydration-safe state.** Anything restored from `localStorage` that changes DOM structure (open tabs, panel visibility) is applied in `afterNextRender`. Theme and font size live on `<html>` attributes and are applied by a tiny inline script before first paint. Angular doesn't allow `autoCsp` together with prerendering, so the CSP is sent as a header instead (`security-headers.conf`).
- **`injectAsync()`** for the `matrix` easter egg: the code is downloaded only when someone types the command.
- **Runtime i18n** with a typed dictionary instead of `@angular/localize`, because the terminal switches language live (`lang pt`). Missing keys are compile errors.

## Consequences

- Fast first paint and real HTML for crawlers and link previews; deployable to any static host (GitHub Pages workflow and an nginx Docker image are included).
- Browser-only APIs (IntersectionObserver, fullscreen, canvas) are reached through `afterRenderEffect`, `afterNextRender` or the `WINDOW` token, never globals.
