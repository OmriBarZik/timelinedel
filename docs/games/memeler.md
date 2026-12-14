# Memeler: notes for agents

> Memeler is one of Timelinedel's games (see the root CLAUDE.md for the shared rules, the
> layout of the repo and the commands). Its code is in `src/games/memeler/` and its pages are
> under `src/app/[lang]/memeler/` (`/{lang}/memeler`). These notes were written when Memeler was its own
> repository; the paths have been updated, but where they disagree with the code, the code
> wins. Shared pieces (the language config, the design tokens, dates, seeded random, some
> components and test helpers) now live in `src/shared/`.

Memeler is a daily meme game that combines Hitster and Wordle. Players see a meme (an image
or a GIF, and nothing else: no name, no year) and place it on a timeline by the year it was
born. Only after placing do they get the name, the year and the meme's details (a short summary
from Know Your Meme, with a link to its page). It is mainly for phones. It started as a copy of
Filmdle (the same game with movie posters), itself a copy of Spindle (with songs), so the three
share their structure, tooling and rules.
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
pnpm validate-pictures  # checks every meme picture and Know Your Meme page (needs knowyourmeme.com / i.kym-cdn.com access)
```

Run `pnpm check` and `pnpm build` before pushing. CI (`.github/workflows/ci.yml`)
runs format, lint, CSS lint, knip, typecheck, tests and build on every PR and on `main`.

**On a remote or cloud machine (e.g. Claude Code on the web), skip the CPU check.** The
`performance` project times swipes on a throttled CPU, and shared machines are too noisy for it:
it fails there even on an untouched `main`. Run the other checks one by one and test with
`pnpm vitest run --project '!performance-*'`; CI runs the performance test on every PR.

## Styling: design tokens only

All styles come from `src/games/memeler/styles/tokens.css`. Nothing else holds a raw colour, length or
duration, and the linters enforce it.

- **Spacing is named in hundreds on a 4px grid:** `--spacing-100` = 0.5rem (8px), `50` = 4px,
  `150` = 12px, `200` = 1rem. Tailwind uses the same scale (`p-100`, `gap-150`, `w-600`,
  `-inset-150`); Tailwind's own numbers (`p-3`) are switched off. `25` (2px) is only for hairlines
  and optical nudges. The root font size stays 16px. Component sizes (`--swipe-*`, `--size-grin*`,
  …) are built from spacing tokens (`var(--spacing-1300)`, `calc()` of them), never raw rem.
- **Colours have roles:** `page`, `surface`, `line`, `ink` / `muted` / `faint` (text), `hover`,
  `primary` (the main action: Place it, Share), `secondary` (Memeler's violet: focus, the line's
  glow, the starting year), `tertiary` (quiet fills: off, still to come), `success` / `danger` /
  `warning-ink`, `heart`, `scrim` / `on-scrim` (text over a picture), `backdrop` (behind a sheet), and
  one set per game mode: `daily`, `marathon` (sleeve colour, `-ink` for text on it, `-label` for its grin). Use them as Tailwind classes (`bg-surface`,
  `text-muted`) or `var(--color-…)`. Raw colours live only in `--palette-*`.
- **Light and dark:** each themed role is `light-dark(light, dark)` and follows the system setting.
  A browser without `light-dark()` gets the dark values. The home page's grins stay dark in both.
  Component tests run in both schemes (`browser-dark`, `browser-light`), so axe checks contrast in each.
- **Desktop (`lg:`, 64rem and up):** pages widen to `max-w-wide`. The home page becomes two
  columns (`.home` grid in `styles/home.css`: headline, "This week" and "How to play" beside bigger
  sleeves). A game screen's line uses the full width with bigger cards and picture (the `--swipe-*`
  overrides under `@variant lg` in `tokens.css`), while its header, buttons and result stay in the
  narrow `max-w-page` column. Phones must look exactly as before.
- **Game colours:** a game screen passes `game` to `ScreenMain` (`.game-*`); a home sleeve passes
  `game` to `ModeSleeve`.
- **Lint:** stylelint (`stylelint-config-standard` plus `lint/stylelint-tokens.mjs`):
  `timelinedel/tokens-only` rejects raw colours outside `--palette-*`, lengths outside `--spacing-*`,
  `--text-*`, `--border-thin`/`--border-thick` and `--tracking-*`, and durations outside
  `--duration-*`; `timelinedel/spacing-grid` checks that `--spacing-N` is `N / 200` rem and on the 4px
  grid. In TS/TSX, oxlint's `timelinedel/no-raw-style` rejects hex/rgb colours, Tailwind's own colours
  (`text-white`), arbitrary values (`text-[13px]`) and off-scale spacing (`gap-3`). The only
  exception is `src/games/memeler/lib/display/palette.ts` (the link preview image and favicon can't read CSS).

## Game modes

| Mode | Route | Internal name | Rules |
| --- | --- | --- | --- |
| **Daily Five** | `/{lang}/memeler/daily` | "daily" (`DailyGame`, `data.daily`, `dailyMemesFor`) | The line starts with one **starting year**. Five pictures come **one at a time**, and each is placed into a gap. A wrong placement is marked red and moved to its real spot. Score is x/5. Everyone gets the same memes each day. |
| **Marathon** | `/{lang}/memeler/marathon` | "marathon" (`MarathonGame`, `data.marathon`, `marathonMemesFor`) | Once a day. The line starts with one **starting year**, then pictures come one at a time, as many as the player can place. Each wrong placement costs one of **3 hearts** (`MARATHON_HEARTS`) and the meme is moved to its real spot; when the last heart goes, the day's score (memes placed right) is final. Everyone gets the same run each day. After that, **Play again** starts a **free-play** run (`marathonFree.ts`, `data.marathon.free`) as often as the player likes: its own random memes (`marathonFreeMemesFor`, seeded by a stored random `seed` of ten letters and digits; only the seed picks the memes, never the day). It never changes the stats and shares as "Free play". The share is a **challenge**: its link (`/marathon?run=<seed>`, `challengePath`) carries only the seed and gives a friend the same memes (`parseChallenge` refuses anything not exactly in that shape), even before their own daily run (then "Play today's marathon" takes them back to it). |

Shared rules:
- **Slot `i`** means "insert before `cards[i]`"; `slot === cards.length` is the end.
- **Desktop controls:** Space opens the picture full screen and Enter places, from anywhere on the
  page (`useKeyShortcut`). A focused button keeps Space, but never gets Enter while the place button
  is on screen (it's claimed: a clicked picture keeps the focus, and Enter must place); links keep it,
  alongside the arrow keys, Home and End.
  With a mouse, the strip can be dragged, a click moves the picture to the nearest gap
  (`useSwipeDrag`), and the wheel moves it one gap per notch (`useSwipeWheel`). `KeyHints` lists
  the keys under the place button, only for fine pointers. Every control has tests:
  `KeyboardControls`, `MouseControls`, `WheelControls` and `DesktopLayout` (at 1280px) in
  `src/games/memeler/components/swipe/__tests__/`, plus the arrow keys in `DailyGame.test.tsx`. Add one with any new control.
- **Placing is swipe-then-tap.** The picture always sits on a gap (it starts in the middle,
  `defaultSlot`), so the place button is ready as soon as the picture has loaded, and the whole
  line, picture and button fit on one phone screen. Keep it that way: no scrolling up and down.
- **Equal years are correct on either side** (`isSlotCorrect` in `src/games/memeler/lib/line/timeline.ts`).
  So neighbouring memes from the same year are one **stack** on the line (`SwipeStack`): one spot
  on the rail, the cards behind peeking out, a "1/2" button to flip, and no gap inside it.
  The strip counts gaps between stacks; `useStackedLine` converts them to card slots.
- A new day starts at the **player's local midnight** (`dayKey()` in `src/games/memeler/lib/catalog/dates.ts`).

## Languages (i18n)

The site is fully bilingual: **English (`en`) and Hebrew (`he`) are equal**. Neither one
is a "default" served without a prefix.

- `src/shared/i18n/config.ts` is the **one place** that knows which languages exist: `Locale`, `LOCALES`,
  and each language's name, direction and aliases. Never write out the language list anywhere
  else; loop over `LOCALES`. (Unlike Spindle and Filmdle, the memes have no per-language pools
  and no settings page: there is one catalog, the same for everyone.)

- Every page lives under `src/app/[lang]/memeler/` (`/en`, `/he/daily`, …). `[lang]/layout.tsx` is the
  root layout. It sets `<html lang dir>` (`rtl` for Hebrew) and statically generates both
  languages.
- `src/proxy.ts` redirects any URL without a prefix (`/`, `/daily`) to the
  `timelinedel-lang` cookie's language (set by the header switch), else the browser's
  `Accept-Language`, else English.
- All UI text is in `src/games/memeler/i18n/messages.tsx` (one `Messages` object per language; the
  types force both languages to have every key). Server components use `getI18n()` from
  `src/games/memeler/i18n/server.ts`; client components use `useI18n()` from `src/games/memeler/i18n/I18nProvider.tsx`.
  **Never hard-code UI text in components**; add it to both languages.
- `slotLabel(cards, slot, t.slots)` takes the language's slot labels.
- Meme names: use `memeTitle(meme, lang)` (`src/games/memeler/lib/catalog/memes.ts`): `titleHe` on Hebrew pages
  when there is one (most memes keep their English name). The summary (`about`) is English on
  both languages, so it's marked `lang="en" dir="ltr"`.
- Saves are shared between languages, so switching language keeps progress.
- **RTL layout:** use logical utilities (`ms-*`, `ps-*`, `text-start`/`text-end`, `start-*`)
  instead of `ml`/`pl`/`text-left`, and the `rtl:` variant where needed (e.g.
  `rtl:tracking-normal`, since wide letter-spacing breaks Hebrew). Wrap Latin meme
  titles in `<bdi>` inside sentences, and give titles on their own `dir="auto"`.
- Fonts: Roboto (and Roboto Mono) for Latin. Roboto has no Hebrew, so Heebo
  (`--font-hebrew`, Roboto's Hebrew companion) is the fallback for Hebrew glyphs.

## Architecture

- **No backend.** All state lives in `localStorage` under the key `memeler:v1`
  (`src/games/memeler/lib/save/storage.ts`, with the shape in `src/games/memeler/lib/save/saveData.ts`). There are no accounts and no API routes.
- **External content, loaded by the browser only:** meme pictures (images and GIFs) are
  hot-linked from Know Your Meme's CDN, `i.kym-cdn.com` (each `<img>` has
  `referrerPolicy="no-referrer"`). A placed meme's details (`about`, a sentence or two from its
  Know Your Meme page) are in the catalog, so nothing is fetched for them. Nothing is proxied.
- **Analytics.** Off by default: `track()` in `src/games/memeler/lib/services/analytics.ts` sends to Google
  Analytics 4 only when a `gtag` snippet is on the page (there is none yet; add one to the root
  layout with a measurement ID of Memeler's own). Its `Events` type lists every event and its
  parameters (component tests check them with `trackedEvents()`). **Never send meme details**
  (title, year, picture) to analytics.
- **Client-only game screens.** `src/app/[lang]/memeler/{daily,marathon}/page.tsx` are server components
  that render `DailyGameClient` and `MarathonGameClient` from `src/games/memeler/components/LazyScreens.tsx`.
  The home page's "This week" strip (`WeekStripClient`) loads the same way.
  These use `next/dynamic` with `ssr: false`, because the initial state reads
  `localStorage` and the local date. `ssr: false` is only allowed inside a client
  component, which is why `LazyScreens.tsx` exists.
- **Deterministic daily picks.** `src/games/memeler/lib/catalog/daily.ts` runs `seededShuffle(MEMES, seed)`
  (`src/games/memeler/lib/catalog/random.ts`, FNV-1a + mulberry32) with these seed strings:
  `daily:${day}`, `anchor:${day}`, `marathon:${day}`, `marathon-anchor:${day}`,
  `marathon-free:${seed}` and `marathon-free-anchor:${seed}`. Everyone gets the same puzzle.
  The Marathon plays the day's whole shuffle in order, minus the day's Daily Five memes.
  **Never change these strings or the shuffle algorithm**: doing so changes everyone's
  past and future puzzles. Editing `memes.json` also reshuffles the picks, so add memes
  rather than reorder or remove them, and avoid doing it mid-day.
- **Pure state transitions.** Every game action is a pure function
  `(SaveData, day, ...) => SaveData`, for example `ensureDailyDay` and `placeDailyMeme` in
  `dailyState.ts`, and `ensureMarathonDay`, `placeMarathonMeme` and `skipMarathonMeme` in
  `marathonState.ts`.
  A no-op returns the **same object** (the tests check identity). Components call them
  through `useSave()` (`src/games/memeler/hooks/game/useSave.ts`), which persists only when the object changes.

### Folders

At most **7 files per folder** (`timelinedel/max-files-per-folder`; see `.claude/rules/code-style.md`),
grouped by feature, with each folder's tests in its own `__tests__/`:

| Folder | What |
| --- | --- |
| `src/games/memeler/components/` | `LazyScreens.tsx`, plus `picture/` (the picture being placed), `meme/` (the full-screen picture, the meme details sheet and the `<dialog>` they share), `swipe/` (the line; `swipe/card/` its cards and stacks), `game/` (pieces every game screen uses: `ScreenMain`, `PlaceButton`, `KeyHints`, `Announce`, `GameLoading`), `result/` (`ResultCard`, `ShareButton`, `Stats`), one folder per screen (`daily/`, `marathon/`), `home/` (sleeves, "This week", footer), `brand/` (the grin mark) and `site/` (header, language switch, `ExternalLink`, and the pages test) |
| `src/games/memeler/hooks/` | `game/` (screen state, save, key shortcuts, picture preloading, meme details) and `swipe/` (the strip's controls) |
| `src/games/memeler/lib/` | `catalog/` (memes, daily picks, seeded random, dates), `games/` (each mode's state and the share texts), `line/` (cards, slots, stacks, the live gap), `save/` (save format, storage, the week), `display/` (motion, smooth scroll, palette, which meme's details are open) and `services/` (analytics) |
| `src/games/memeler/test/` | Test setup at the top, `fakes/` (pictures, analytics, clipboard) and `input/` (real mouse, picture controls, CPU throttling) |

### File map

| Path | What |
| --- | --- |
| `src/games/memeler/data/memes.json` | Meme catalog, one meme per line, oldest first: `{ id, title, titleHe?, year, kym, picture, about }`. `id` (stored in saves) is a stable slug (the Know Your Meme slug when it was added): never change it. `year` is Know Your Meme's "Year" (when the meme first appeared). `kym` is the page slug (`knowyourmeme.com/memes/{kym}`), `picture` the meme itself on `i.kym-cdn.com` (the entry's image, or a GIF for memes that move), `about` its page's short description. Only well-known, safe-for-work memes. |
| `src/games/memeler/lib/catalog/memes.ts` | Loads the catalog; `getMeme(id)`, `memeTitle`, `memeUrl` |
| `src/games/memeler/lib/catalog/daily.ts` | Daily meme and starting-year selection |
| `src/games/memeler/lib/save/saveData.ts` | The save format's types |
| `src/games/memeler/lib/save/storage.ts` | Reading and writing the save (migrations-on-load), `emptySave` |
| `src/games/memeler/lib/games/dailyState.ts` | Daily Five: pure state transitions, stats, and what the screen shows (`dailyView`, `dailyLineItems`) |
| `src/games/memeler/lib/games/marathonState.ts` | Marathon: pure state transitions, hearts, stats and what the screen shows (`marathonView`, which also gives the `next` meme so its picture preloads) |
| `src/games/memeler/lib/games/marathonFree.ts` | Marathon free play after the daily run and challenge links: `startFreeMarathon`, `marathonRun` (the run on screen), `placeMarathon`, `skipMarathon`, `challengePath` / `parseChallenge` / `startChallenge` (opened by `useMarathonScreen`) |
| `src/games/memeler/lib/line/timeline.ts` | `LineItem`, `isSlotCorrect`, `correctSlot`, `defaultSlot`, `recordSlot`, `slotLabel` |
| `src/games/memeler/lib/save/week.ts` | `weekDays()`: the home page's "This week", Sunday to Saturday in reading direction (a day counts once any meme was placed) |
| `src/games/memeler/lib/line/stacks.ts` | Same-year memes as one stack on the line, and converting the strip's gaps to card slots (`SwipeStack`, `useStackedLine`) |
| `src/games/memeler/hooks/game/useGameScreen.ts` | What both game screens start from: today's save, the picture's state (`seen`: loaded or failed, per meme), the line state, the result animation (`PictureSwap`) and the `game_open` event |
| `src/games/memeler/components/picture/Picture.tsx` | The meme to place: `PictureFrame` (a button showing the picture; tap or Space opens `PictureZoom`), `PictureFace` (image or GIF, letterboxed with `object-fit: contain`, loading shimmer, 🖼️ when it fails) and `PictureStatus` (loading / failed, with "Give me a different meme" in the Marathon). Preloads the next meme's picture (`usePreloadPicture`). |
| `src/games/memeler/components/meme/MemeDetails.tsx` | The details sheet of a placed meme (`MemeDetailsBody`): picture, name, year, Know Your Meme's summary and link. Opened through the small store in `src/games/memeler/lib/display/memeDetails.ts` by a card on the line (`SwipeCardPicture`) or "More about this meme" in the feedback box. `Sheet` is the shared native `<dialog>` (focus trap, Escape, tap outside to close). |
| `src/games/memeler/hooks/swipe/useSwipeTrack.ts` | Keeps the scrolling strip and the chosen gap in step (`PITCH`) |
| `src/games/memeler/hooks/swipe/useSwipeKeys.ts` | Arrow keys, Home and End move the picture from anywhere on the page |
| `src/games/memeler/hooks/game/useKeyShortcut.ts` | A page-wide key (Space zooms in `Picture`, Enter places in `PlaceButton`) |
| `src/games/memeler/hooks/swipe/useSwipePitch.ts` | `PITCH` (the phone's gap-to-gap distance) and the strip's measured pitch, kept in a ref and re-measured on resize |
| `src/games/memeler/hooks/swipe/useSwipeDrag.ts`, `useSwipeWheel.ts` | Mouse controls for the strip: drag, click to a gap, wheel |
| `src/games/memeler/lib/games/share.ts` | `shareOrCopy()` plus the pure share-text builders (`dailyShareText`, `marathonShareText`); share texts carry no puzzle number |
| `src/games/memeler/lib/display/motion.ts` | `canAnimate()` (Web Animations + reduced-motion check) |
| `src/games/memeler/lib/display/smoothScroll.ts` | `smoothScrollToCenter()`: brings the picture into view after a guess |
| `src/games/memeler/components/home/Footer.tsx` | The home page's site footer (where pictures come from, and the GitHub link) |
| `src/games/memeler/components/daily/DailyGame.tsx` | Daily Five screen |
| `src/games/memeler/components/marathon/MarathonGame.tsx` | Marathon screen (with `MarathonHeader`, `Hearts`, `MarathonFeedback`, `MarathonResult`) |
| `src/app/[lang]/memeler/page.tsx` | Home page: each mode is a sleeve (`ModeSleeve`, `.sleeve-*` in `styles/home.css`) with its grin peeking out, then `WeekStrip` and "How to play" |
| `src/games/memeler/components/swipe/SwipeLine.tsx` | With `SwipeCard`, `SwipeGap`, `SwipeOverview` and `useSwipeTrack`, the line both games use: a sideways strip of picture cards on a time rail. While placing, `Picture` puts itself in the middle (`around` prop) and the player swipes the strip under it; the two cards beside it light up and the rail between their years glows. Earlier / Later buttons, arrow keys and an overview bar move it too. `reveal` holds the answer beside the picture while it glows; when not placing the picture sits above the strip, centered on `focus`. With `browse` (a finished Marathon), `SwipeBrowse` adds Earlier / Later buttons that scroll the strip a card at a time (`DONE_PITCH`). Styles are the `.swipe-*` classes in `styles/swipe.css`, sized by the `--swipe-*` tokens. **Swiping must stay cheap**: the glow lives inside each gap so the browser scrolls it; the gap under the picture comes from `scrollLeft / pitch` (no layout reads: `useSwipePitch` measures only on mount and resize, and `PITCH` must match the phone sizes); a move from outside the strip centres the gap by measuring it (`centreGap`); crossing a gap only moves CSS classes (`light()`) and sets the live gap (`src/games/memeler/lib/line/liveSlot.ts`), which the place button and the overview bar read with `useSyncExternalStore`. `SwipeLine.perf.test.tsx` fails if this regresses. Don't render React per scroll frame, and only transition `opacity`/`transform` there. |
| `src/games/memeler/components/game/PlaceButton.tsx` | Says where the meme goes ("Between 1992 and 1997", from `t.placeAt`); its accessible name adds "Place it: ". Locked ("Loading the picture…") until the picture has loaded or failed |
| `src/games/memeler/components/game/Announce.tsx` | Screen-reader live region |
| `src/games/memeler/components/site/ExternalLink.tsx` | `target="_blank"` link that tells screen readers it opens a new tab |
| `src/games/memeler/test/` | Test setup and fakes: `fakePictures` (every picture becomes a local image), `fakeAnalytics`, `fakeClipboard`, `setupGameTests`, `renderIn(lang, ui)`, `expectAccessible`, `pictureControls` (moving and reading the picture, `seePicture`), `realMouse` (Playwright's real mouse, for drags and wheels) |
| `lint/timelinedel-rules.mjs` | House lint rules oxlint has no built-in rule for |
| `src/games/memeler/i18n/` | Locale config, `messages.tsx` (all UI text), `I18nProvider`/`useI18n`, `getI18n` |
| `src/proxy.ts` | Redirects unprefixed URLs to the player's language |
| `src/games/memeler/components/site/LanguageSwitch.tsx` | English / עברית toggle in the header |
| `src/app/[lang]/memeler/opengraph-image.tsx` | Link preview image (the grin + "Memeler"), drawn with `next/og` and prerendered per language |
| `src/games/memeler/styles/tokens.css` | The design tokens: palette, colour roles (light/dark), spacing, type, radii, shadows, motion, component sizes |
| `src/games/memeler/styles/memeler.css` | Imports Tailwind and the tokens, plus shared classes (`.card`, `.btn-primary`, `.game-*`); `styles/home.css`, `picture.css` (the picture, its result animation, the sheets, the grins) and `swipe.css` (`.swipe-*`) hold the rest |
| `src/games/memeler/lib/display/palette.ts` | The few raw colours TypeScript needs (link preview image, favicon, theme colour); mirrors `tokens.css` |
| `scripts/validate-pictures.mts` | Checks every picture and Know Your Meme page still exists |

## Save format (`memeler:v1`)

- `daily.days[day]` = `{ anchorYear, memeIds, placements: {slot, correct}[] }`. The day
  is done when `placements.length === memeIds.length` (`dailyDayDone`). `dailyLine(dailyDay)` rebuilds
  the visible line: the anchor plus placed memes, with wrong ones moved to their correct position.
- `marathon.days[day]` = `{ anchorYear, placements: {memeId, slot, correct}[], skipped }`.
  The next meme is the first of `marathonMemesFor(day)` not yet placed or skipped;
  the day is over after `MARATHON_HEARTS` wrong placements. `marathon.stats` =
  `{ played, best, totalHits }`, updated once when a day ends.
  `marathon.free` (optional) = the latest free-play run: a `MarathonDay` plus `{ day, seed, shared? }`
  (`shared` = opened from a friend's link). It shows only on its `day`, after that
  day's run is over (or at once for a challenge), and never counts toward the stats.
- **Be backward compatible** once players have saves. `loadSave()` merges with defaults and
  `ensureDailyDay` replaces malformed days. Follow that pattern rather than bumping the
  version, which would wipe everyone's progress.

## Picture rules (product requirement)

- **Before a meme is placed, the page shows its picture and nothing else about it**: no name,
  no year, no Know Your Meme link, not in the DOM either (the picture's `alt` is empty and its button
  is named "The meme to place…"). `DailyGame.test.tsx` checks this. The picture itself may
  show its caption or name; that's the clue.
- **Seen before placing:** the place button stays locked ("Loading the picture…") until the
  current picture has loaded (`seen` in `useGameScreen`), or failed to: a failed picture shows 🖼️,
  and the Marathon offers "Give me a different meme" (`skipMarathonMeme`); it costs no heart.
- **After placing**, everything is shown: the feedback box names the meme and year and offers
  "More about this meme"; its card on the line shows the picture, year and title and opens the
  details sheet.
- **Avoid layout shift.** The picture's box has a fixed size (`--swipe-picture-*`) and a shimmer
  while loading; the status line under it has a fixed height. Keep it that way.
- **Result animation:** after a guess, `Picture`'s `swap` prop keeps showing the meme just placed
  (`swap.meme`), which glows green or red and flies off in the reading direction (separate `-rtl`
  keyframes under `[dir="rtl"]`); then the next picture eases in (`.picture-enter`). Keep `var()`
  out of `@keyframes`: Safari can't run those off the main thread. "Place it" stays locked until
  `onSwapEnd`.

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
- **Meme years** are Know Your Meme's "Year": when the meme (or the image/video it grew from)
  first appeared, not when it peaked. Check a new meme's year on its Know Your Meme page.

## Code style

- No ESLint or Prettier: oxlint lints (type-aware rules come from `oxlint-tsgolint`, built
  on TypeScript 7) and oxfmt formats everything except `memes.json` (one meme per line)
  and Markdown. Disable comments use `// oxlint-disable-next-line <rule>` plus a reason.
- **TypeScript 7** is the native (Go) compiler. It has no JavaScript API yet, so `next build`
  type-checks by running the local `tsc` CLI (Next's default `experimental.useTypeScriptCli`).
- TypeScript is strict with `noUncheckedIndexedAccess`: indexing an array or record gives
  `T | undefined`, so handle the missing case (`getMeme` accepts `undefined` for this).
- Lint is strict and type-aware. Don't silence a rule without a comment saying why.
- House style (one component per file, specific file names, no barrels, `a ? <B /> : null`, no
  `typeof` in types, …) is in `.claude/rules/code-style.md`; lint enforces most of it.
- **Accessibility is checked in two layers; keep both green:**
  1. **Lint:** every `jsx-a11y` rule is an error in `.oxlintrc.json` (listed explicitly, since
     oxlint only turns on some of them by category). Only `prefer-tag-over-role` is off, with its reason.
  2. **Component tests:** `expectAccessible(container)` runs axe (WCAG A/AA + best practices,
     colour contrast included) on each game state, in Chromium at phone
     width (390px) with the real site CSS (`globals.css` through `@tailwindcss/vite`). It also
     fails if the page scrolls sideways. The home page is a server component and isn't covered.
     axe can't measure contrast over the gradient at the top of the page (it reports
     "needs review" there, which doesn't fail), and it skips `aria-hidden` text. Check those by hand:
     small text needs **4.5:1** in both themes (`--color-muted` and the rail's `--color-faint`), and
     icons and borders need 3:1.
- Every control needs an accessible name; decorative emoji/SVGs get `aria-hidden`; results are
  announced through `Announce`. Anything that moves respects
  `prefers-reduced-motion` (CSS media query, or `canAnimate()` in JavaScript). Focus rings must
  stay visible: where a mask or `overflow` would clip one (the swipe line), draw it on a parent.

## Testing tips

- Project test rules live in `.claude/rules/testing.md` (import everything, never use `describe`, avoid mocks, parameterized tests use `it.for`); oxlint enforces them.

- Put logic tests in a `__tests__/` folder next to the code they test (`src/games/memeler/lib/games/__tests__/`, …; vitest, node environment, `@/` alias set in
  `vitest.config.mts`).
- `src/games/memeler/lib/catalog/__tests__/golden.test.ts` snapshots a month of daily picks. If it fails, the
  daily puzzles changed for everyone: fix the code, don't update the snapshot (unless
  you added memes on purpose, then run `pnpm vitest -u`).
- Component tests live in a `__tests__/` folder inside each component folder (`src/games/memeler/components/daily/__tests__/`, …) and run in **Vitest Browser Mode**
  (headless Chromium through `@vitest/browser-playwright`; the `browser` project in
  `vitest.config.mts`). The site CSS is loaded (`globals.css` via `@tailwindcss/vite`) and the viewport is 390px wide, in both colour schemes. Click with `await userEvent.click(el)`
  from `vitest/browser` (real pointer events), so helpers that click are `async`. Locally,
  a fresh machine needs `pnpm exec playwright install chromium` once. `setupGameTests()` points every
  picture at a local image (`fakePictures`), so tests never touch the network. Wait for the picture with `seePicture()` before placing, render with
  `renderIn("en", <DailyGame />)`, and call `expectAccessible(container)` (axe).
  Fire `animationEnd` on `.picture-swap` to finish the result animation, and `fireEvent.error` on
  `.picture-img` to simulate a broken picture.
- For UI checks, use the pre-installed Playwright/Chromium against `next start`. Know Your
  Meme's CDN may be blocked in sandboxes; route `https://i.kym-cdn.com/**` to a local image if so.
- To simulate later days, use `page.clock.setSystemTime(new Date('2026-11-02T10:00:00'))`
  and reload.

## Git workflow

- Feature work goes on a branch and is merged into `main` by PR. `main` deploys to
  production on Vercel, and other branches get preview URLs.
- Don't commit model identifiers.
