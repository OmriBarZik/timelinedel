@AGENTS.md

# Timelinedel: notes for agents

Timelinedel is one site with three daily timeline games, the Hitster-meets-Wordle idea with
different things to place:

| Game | Path | You place | Notes |
| --- | --- | --- | --- |
| **Spindle** | `/{lang}/spindle` | Songs, heard through a hidden YouTube player | [docs/games/spindle.md](docs/games/spindle.md) |
| **Filmdle** | `/{lang}/filmdle` | Film posters (Wikimedia), with Wikipedia's summary after | [docs/games/filmdle.md](docs/games/filmdle.md) |
| **Memeler** | `/{lang}/memeler` | Memes (Know Your Meme's CDN) | [docs/games/memeler.md](docs/games/memeler.md) |

The home page (`/{lang}`) links to all three. The games were separate repositories (Filmdle and
Memeler started as copies of Spindle), merged here with their history. **Before changing a game,
read its notes in `docs/games/`**: they hold its modes, save format, catalog rules and the
product rules (like "never show a song's title before the answer"). This file holds what's shared.

It is open source (MIT) and deployed on Vercel from `main` with no environment variables.
Production runs **Node 26**: `engines.node` in `package.json` (`26.x`) sets it for Vercel and
CI (`node-version-file`), and `@types/node` matches it. Change all of them together.

## Commands

```bash
pnpm install            # install dependencies (pnpm is pinned in package.json's packageManager)
pnpm dev                # http://localhost:3000
pnpm test               # vitest projects: unit (node), lint-rules, browser (Chromium) and performance (Chromium on a slowed CPU)
pnpm lint               # oxlint (.oxlintrc.json): React Compiler rules, type-aware TS, jsx-a11y, Next.js
pnpm lint:css           # stylelint (.stylelintrc.json): every style on the design tokens
pnpm lint:fix           # oxlint --fix and stylelint --fix
pnpm format             # oxfmt (.oxfmtrc.json): also sorts imports and Tailwind classes
pnpm typecheck          # next typegen + tsc --noEmit (TypeScript 7, the native compiler)
pnpm knip               # unused files, exports and dependencies
pnpm check              # format check + lint + CSS lint + knip + typecheck + tests (what CI runs, minus the build)
pnpm build              # production build; all routes are static
pnpm validate-songs     # Spindle: checks every YouTube ID via oEmbed (needs youtube.com access)
pnpm validate-posters   # Filmdle: checks every poster and Wikipedia page
pnpm validate-pictures  # Memeler: checks every meme picture
```

Run `pnpm check` and `pnpm build` before pushing. CI (`.github/workflows/ci.yml`)
runs format, lint, CSS lint, knip, typecheck, tests and build on every PR and on `main`.

**On a remote or cloud machine (e.g. Claude Code on the web), skip the CPU check.** The
`performance` project times swipes on a throttled CPU, and shared machines are too noisy for it.
Run the other checks one by one and test with `pnpm vitest run --project '!performance-*'`;
CI runs the performance test on every PR.

## Layout

```text
src/
  app/[lang]/layout.tsx     the root layout (fonts, <html lang dir>, Google Analytics)
  app/[lang]/page.tsx       the home page (src/hub)
  app/[lang]/<game>/        each game's pages; its layout.tsx sets its messages and theme
  app/globals.css           Tailwind, the shared tokens and styles, then every game's styles
  proxy.ts                  sends URLs without a language to the player's language
  hub/                      the home page: its messages, game cards, styles and mark
  shared/                   what every game uses: i18n/config.ts (the languages), site/games.ts
                            (game ids and paths), styles/ (tokens.css, base.css), and the pieces
                            that were identical in all three games (lib/, components/, test/)
  games/<game>/             one game: components, hooks, lib, i18n, data, styles, test
```

- **Each game stands alone.** A game imports `@/shared/*` and its own `@/games/<game>/*`, never
  another game or the hub; `@/shared` imports neither (lint enforces both). Within a game, `lib/`
  and `i18n/` know nothing about React, and `hooks/` know nothing about components.
- **Moving code to `src/shared`:** only when every game would use it *as it is*. Most of the
  games' code is near-identical but names its own things (records, posters, pictures; songs,
  films, memes) and reads its own messages, saves and analytics: leave that per game.
- **Paths.** A game's pages are under `/{lang}/<game>`. Build its links with
  `gamePath(game, lang, path)` and share links with `gameAppPath(game, path)` (no language, so
  the proxy picks the friend's), both from `src/shared/site/games.ts`. Never write `/sort` or
  `/marathon` alone.
- **Saves** stay per game in `localStorage` (`spindle:v1`, `filmdle:v1`, `memeler:v1`).
  Don't rename those keys: players' progress would be lost.
- **Analytics.** Google Analytics 4 runs on every page (`src/shared/components/GoogleAnalytics.tsx`,
  in the root layout); each game sends its own events through its `lib/services/analytics.ts`.
  Never send what a player is guessing (title, year, picture) to analytics.
- **Security headers** are in `next.config.ts`, with one CSP per game: add a host there when a
  game needs a new image or API host, and only for that game.

## Styling: design tokens only

All styles come from `src/shared/styles/tokens.css` (and each game's `styles/tokens.css` for its
swipe-line sizes). Nothing else holds a raw colour, length or duration, and the linters enforce it.

- **Spacing is named in hundreds on a 4px grid:** `--spacing-100` = 0.5rem (8px), `50` = 4px,
  `150` = 12px, `200` = 1rem. Tailwind uses the same scale (`p-100`, `gap-150`, `w-600`);
  Tailwind's own numbers (`p-3`) are switched off. `25` (2px) is only for hairlines and optical nudges.
- **Colours have roles:** `page`, `surface`, `line`, `ink` / `muted` / `faint` (text), `hover`,
  `primary` (the main action), `secondary` (the violet: focus, the line's glow, the starting
  year), `tertiary`, `success` / `danger` / `warning-ink`, `heart`, and a set per game mode
  (`daily`, `marathon`, `timeline`). Use them as Tailwind classes (`bg-surface`, `text-muted`) or
  `var(--color-…)`. Raw colours live only in `--palette-*`.
- **Light and dark:** each themed role is `light-dark(light, dark)` and follows the system setting.
  Component tests run in both schemes, so axe checks contrast in each.
- **One stylesheet for the whole site.** `globals.css` loads every game's styles on every page,
  so a game's rules must not clash with another's:
  - its home page and swipe line (`home.css`, `swipe.css`) and its swipe sizes (`tokens.css`)
    are nested under `.theme-<game>`, the wrapper its layout puts around its pages (and its
    test helpers around what they render);
  - everything else it draws uses class names of its own (`record-*`/`deck-*`, `poster-*`,
    `picture-*`, `reel`, `grin`).
- **Desktop (`lg:`, 64rem and up):** pages widen to `max-w-wide`; phones must look exactly as before.
- **Lint:** stylelint's `timelinedel/tokens-only` and `timelinedel/spacing-grid`
  (`lint/stylelint-tokens.mjs`), and oxlint's `timelinedel/no-raw-style` in TS/TSX. The only
  exceptions are the `palette.ts` files (`src/shared/display/`, each game's `lib/display/`), for
  images drawn by `next/og` and the theme colour, which can't read CSS.

## Languages (i18n)

The site is fully bilingual: **English (`en`) and Hebrew (`he`) are equal**. Neither one
is a "default" served without a prefix.

- `src/shared/i18n/config.ts` is the **one place** that knows which languages exist. Never write
  out the language list anywhere else; loop over `LOCALES`. **Don't reorder it**: every game's
  daily picks walk it in order, so that would change everyone's puzzles.
- `src/proxy.ts` redirects any URL without a prefix (`/`, `/spindle/marathon?run=…`) to the
  `timelinedel-lang` cookie's language (set by every language switch), else the browser's
  `Accept-Language`, else English.
- All UI text is in messages files, never in components: each game's `i18n/messages.tsx`, and the
  home page's `src/hub/i18n/messages.tsx`. The types force both languages to have every key.
- **RTL layout:** use logical utilities (`ms-*`, `ps-*`, `text-start`/`text-end`) and the
  `rtl:` variant where needed (wide letter-spacing breaks Hebrew). Wrap Latin titles in `<bdi>`.
- Fonts: Roboto (and Roboto Mono) for Latin, with Heebo (`--font-hebrew`) for Hebrew glyphs.

## Gotchas

- **Next.js 16** with `cacheComponents` enabled. APIs differ from older versions, so read
  `node_modules/next/dist/docs/` before using unfamiliar APIs (see AGENTS.md).
- The **React Compiler lint rules** (oxlint's `react/refs`, `react/set-state-in-effect`,
  `react/purity`, …) are strict. Avoid `setState` inside effects and ref
  access during render. Prefer lazy `useState(() => ...)` initialisers in `ssr: false`
  components.
- **Tailwind v4.** `.card` and the other classes in the CSS files are unlayered, so they
  **beat Tailwind utilities**. To change a card's border or background, add a custom class
  (like `.card-good`, `.card-bad` or `.card-anchor`) instead of utility classes.
- **CSS minifier:** in the CSS files, an `animation` shorthand without a name is
  minified to `animation: none`. Use longhands (`animation-duration`, …) when the name is set
  by another class, and check the built CSS in `.next/static/chunks/*.css`. If a CSS edit
  doesn't show up there, Turbopack's cache is stale: `rm -rf .next` and build again.
- The site has a light and a dark theme (see "Styling"). Check new colours in both.
- **Years** are the original release year (a song's single or album, a film's release, a
  meme's first appearance), not a video, a remaster or a re-release.

## Code style

- No ESLint or Prettier: oxlint lints (type-aware rules come from `oxlint-tsgolint`, built
  on TypeScript 7) and oxfmt formats everything except the catalogs in each game's `data/` (one entry per
  line) and Markdown. Disable comments use `// oxlint-disable-next-line <rule>` plus a reason.
- **TypeScript 7** is the native (Go) compiler. It has no JavaScript API yet, so `next build`
  type-checks by running the local `tsc` CLI (Next's default `experimental.useTypeScriptCli`).
- TypeScript is strict with `noUncheckedIndexedAccess`: indexing an array or record gives
  `T | undefined`, so handle the missing case .
- Lint is strict and type-aware. Don't silence a rule without a comment saying why.
- House style (one component per file, specific file names, no barrels, `a ? <B /> : null`, no
  `typeof` in types, …) is in `.claude/rules/code-style.md`; lint enforces most of it.
- **Accessibility is checked in two layers; keep both green:**
  1. **Lint:** every `jsx-a11y` rule is an error in `.oxlintrc.json` (listed explicitly, since
     oxlint only turns on some of them by category). Only `prefer-tag-over-role` is off, with its reason.
  2. **Component tests:** `expectAccessible(container)` runs axe (WCAG A/AA + best practices,
     colour contrast included) on each game state, the settings pages and the home pages, in Chromium at phone
     width (390px) with the real site CSS (`globals.css` through `@tailwindcss/vite`). It also
     fails if the page scrolls sideways. axe can't measure contrast over the gradient at the top of the page (it reports
     "needs review" there, which doesn't fail), and it skips `aria-hidden` text. Check those by hand:
     small text needs **4.5:1** in both themes (`--color-muted` and the rail's `--color-faint`), and
     icons and borders need 3:1.
- Every control needs an accessible name; decorative emoji/SVGs get `aria-hidden`; results are
  announced through `Announce`; the YouTube host (`.player-host`) is `inert`. Anything that moves respects
  `prefers-reduced-motion` (CSS media query, or `canAnimate()` in JavaScript). Focus rings must
  stay visible: where a mask or `overflow` would clip one (the swipe line), draw it on a parent.

## Testing

- Project test rules live in `.claude/rules/testing.md` (import everything, never use
  `describe`, avoid mocks, parameterized tests use `it.for`); oxlint enforces them.
- Tests sit in a `__tests__/` folder next to the code. Logic runs in Node (`unit`); components
  run in **Vitest Browser Mode** (headless Chromium at 390px, both colour schemes, with the real
  site CSS). Each game's `test/` has its fakes (YouTube, Wikipedia, pictures), `setupGameTests()`
  and `renderIn(lang, ui)`, which wraps the game's `.theme-<game>` around what it renders.
- Each game's `lib/catalog/__tests__/golden.test.ts` snapshots a month of daily picks. If it
  fails, the daily puzzles changed for everyone: fix the code, don't update the snapshot (unless
  you added to the catalog on purpose).
- For UI checks, use the pre-installed Playwright/Chromium against `next start`. YouTube,
  Wikimedia and Know Your Meme may be blocked in sandboxes; see the game notes for stubs.

## Git workflow

- Feature work goes on a branch and is merged into `main` by PR. `main` deploys to
  production on Vercel, and other branches get preview URLs.
- Don't commit model identifiers.
