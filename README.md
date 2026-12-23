# Murilo Rosa · Portfolio IDE

> A portfolio you can browse like a website, or drive like a developer.

### 🌐 [Open the live site →](https://iammozao.github.io/portfolio/)

Hi! 👋 I'm Murilo, a senior front-end developer and Angular expert based in Kraków, Poland. This repository is my personal website, and it's a little unusual: instead of a regular page, it's a code editor running in your browser.

## The idea

Developers spend their days inside an IDE, so I built my portfolio as one. Work with what you know, right?

- **Every page is a file.** `welcome.page.mz`, `about.page.mz`, `projects.page.mz`, `techs.page.mz` and `email.page.mz` open in editor tabs, with line numbers and breadcrumbs.
- **My career is the source code.** The About page is a TypeScript class, each job is a function, and every technology in a project links to a chart of how long I've worked with it.
- **The terminal really works.** Type `help` to start, `ls` and `cd` around a file system built from my CV, `techs` for a bar chart, or `contact` to reach me. A few commands are hidden. 👀
- **You can write to me from here.** `email.page.mz` is a small email editor, already addressed to me. `Ctrl/⌘+Enter` sends it.
- **No terminal skills needed.** Everything also works with clicks, menus and the search bar (`Ctrl/⌘+K`).

## Designed in Figma first

Design is part of how I work: I design the screens before I write the code. This whole site started as a Figma file, from the IDE layout and colour palette to the logo watermark and the year rail on the Projects page.

### 🎨 [See the design on Figma →](https://www.figma.com/design/fLx2WYcTuPeC94Fi8yZste)

It's the same in my day-to-day work: I gather requirements, design mockups and prototypes in Figma, then build them. UI/UX design is one of my skills, not a step I hand off.

## Things to try

| Type this                        | And you get                                            |
| -------------------------------- | ------------------------------------------------------ |
| `help`                           | every command                                          |
| `whoami`                         | a short introduction                                   |
| `cat about.ts`                   | the About page, as a file                              |
| `projects --tech=angular`        | every job where I used Angular                         |
| `techs angular`                  | years of experience, plus the projects behind them     |
| `neofetch`                       | system info, Linux style                               |
| `theme light` · `lang pt`        | another theme or language (English, Português, Polski) |
| `download cv` · `download print` | my CV, designed or printable                           |
| `email`                          | a new email, addressed to me                           |
| `Ctrl/⌘+K`                       | search for anything                                    |

## Run it locally

```bash
npm install
npm start          # http://localhost:4200
npm run verify     # format, lint, types, contrast, unit tests, production build
npm run e2e        # end-to-end tests with Playwright
```

## Under the hood

Built with **Angular 22**: zoneless, signals everywhere, prerendered and installable as an app. It's deliberately over-engineered, because a portfolio is also a code sample.

- **Layered architecture enforced by ESLint**, with a framework-free `domain` layer that runs in plain Node. [ADR 0002](docs/adr/0002-layered-architecture.md)
- **Everything is a command**: menus, shortcuts, the command palette and the help dialog all come from one registry. [ADR 0001](docs/adr/0001-everything-is-a-command.md)
- **Terminal commands are plugins**, registered through dependency injection, with shell-style exit codes for `&&`.
- **Modern Angular**: `@Service()`, `injectAsync()` (the code for one easter egg loads only when you find it), `afterRenderEffect`, `@let` and route params bound straight to inputs. [ADR 0003](docs/adr/0003-signals-zoneless-prerendered.md)
- **The strictest settings**: `strict`, `noUncheckedIndexedAccess`, `strictTemplates` and every extended template check as an error.
- **Accessible**: keyboard-friendly menus, tabs and search; a skip link; reduced-motion support; and four themes, each checked against WCAG AA contrast before every build.
- **Secure and fast**: prerendered pages, a hash-based content security policy, Subresource Integrity, hardened nginx headers and offline support.
- **Tested**: Vitest unit tests, Playwright on three browser engines, and Lighthouse budgets in CI.
- **Tooling**: Prettier, Husky, Conventional Commits, Dependabot, GitHub Actions and a Docker image.

```mermaid
flowchart LR
  subgraph domain [domain: pure TS]
    period & experience & parser & vfs & fuzzy & code
  end
  data[data: content + queries] --> domain
  core[core: settings, i18n, commands, shortcuts, workbench] --> data
  shared[shared: icon, kbd, code view] --> core
  terminal[terminal: shell + command plugins] --> shared
  shell[shell: IDE chrome] --> terminal
  features[features: lazy pages] --> shared
```

## Updating the content

Everything on the site comes from three files in `src/app/data/content/`:

| File                      | What it drives                                                     |
| ------------------------- | ------------------------------------------------------------------ |
| `profile.content.ts`      | About page, `whoami`, `contact`, SEO, `~/about.ts`                 |
| `projects.content.ts`     | Projects page, year rail, `projects`, `~/projects/*.ts`, timelines |
| `technologies.content.ts` | Technology tiles, chart colours and years, `techs`, sitemap        |

A technology's `years` field holds the number from my CV. Technologies without it get their years calculated from the jobs that use them, with overlapping jobs counted once.

The CVs live in `public/cv/`: `murilo-rosa-cv.pdf` (designed) and `murilo-rosa-cv-print.pdf` (print version). To update them, replace the files and keep the names.

### Email delivery

The site is static, so emails from `email.page.mz` are delivered by [Web3Forms](https://web3forms.com). Its access key goes in `WEB3FORMS_ACCESS_KEY` in `src/app/core/email/email.config.ts`. The key is public by design: all it can do is send email to the address it was created for. Without a key, **Send email** opens the visitor's email app with everything filled in.

While `npm start` runs, the **WARNINGS** tab points out content problems, like a technology id with a typo.

## From Figma to code

A few deliberate differences from the design:

- The text comes from the hidden "Real" layers, with typos fixed.
- Syntax like `const` and brackets is dimmed, so the content stands out; the dimmest colours still meet WCAG AA contrast.
- **Focus terminal is ``Ctrl+` ``**, not Ctrl+T, because browsers reserve Ctrl+T for a new tab.
- The File menu opens the real pages.
- The placeholder symbol on the landing page is my logo.
- Added: a phone layout, four themes, the email page and the chart split view on the Technologies page.

## Deploy

- **GitHub Pages** (where the live site runs): push to `main` and the deploy workflow publishes it after CI passes. The build picks up the `/portfolio/` path automatically. One-time setup: Settings › Pages › Source: GitHub Actions.
- **Docker**: `docker build -t portfolio . && docker run -p 8080:8080 portfolio`.
- **Any static host**: upload `dist/portfolio/browser` and serve `index.csr.html` for unknown paths.

## Say hi

Looking for a front-end developer for your project? [Write to me from the site](https://iammozao.github.io/portfolio/contact/), email me at [murilo.dev@proton.me](mailto:murilo.dev@proton.me) or find me on [LinkedIn](https://www.linkedin.com/in/mozao).
