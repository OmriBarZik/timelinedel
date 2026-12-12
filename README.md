# Memeler 🐸

A daily meme game: **guess-the-year meets daily puzzle**. You see a meme (an image or a GIF)
and nothing else, and slide it onto a timeline where you think it was born. Only after you
place it do you learn its name, its year and its story.

Built mainly for phones: one screen, no scrolling, swipe the line and tap to place. It's the
meme sibling of [Spindle](https://github.com/OmriBarZik/spindle) (songs) and
[Filmdle](https://github.com/OmriBarZik/Filmdle) (movie posters).

## Game modes

### 🗓️ Daily Five
Five memes, the same for everyone each day, shown **one at a time**. The line starts with a
single year card (e.g. *2010*). Swipe the first meme *before* or *after* it, then the next one
into one of the gaps, and so on. Each right placement scores a 🟩; a wrong one is shown in red
and moved to its real spot so the line stays accurate. Perfect days build a streak.

### ❤️ Marathon
Once a day, as many memes as you can. The line starts with a single year card, and memes keep
coming one at a time. A wrong placement costs one of your **three hearts** (and the meme moves
to its real spot). When the last heart is gone, your score for the day is how many memes you
placed right. Same memes for everyone. Afterwards, **Play again** starts free-play runs, and
their share link challenges a friend to the same memes.

Memes from the same year count as correct on either side. The year is when the meme first
appeared, as [Know Your Meme](https://knowyourmeme.com) records it.

### What you see, and when
- **Before placing:** only the meme. Tap it (or press Space) to see it full screen. The page
  never shows the meme's name, not even to screen readers.
- **After placing:** the name, the year, and a card on the line with the meme. Tap any card,
  or "More about this meme", for its story: Know Your Meme's summary and a link to its page.

Progress is stored in the browser (`localStorage`): no accounts, no backend. A new day starts
at the player's local midnight. The site is fully bilingual (English and Hebrew).

## Where the memes come from

Memeler hosts no images. Each meme in [`src/data/memes.json`](src/data/memes.json) was looked
up on [Know Your Meme](https://knowyourmeme.com): its year (the page's "Year"), its picture
(hot-linked from Know Your Meme's CDN, `i.kym-cdn.com`; a GIF for memes that move) and a short
summary, with a link back to the page. Images belong to their rights holders.

## Development

```bash
pnpm install
pnpm dev                # http://localhost:3000
pnpm test               # unit + component tests (vitest, Testing Library, axe)
pnpm lint               # oxlint (React, type-aware TypeScript, accessibility, Next.js rules)
pnpm format             # oxfmt
pnpm typecheck
pnpm check              # everything CI runs except the build
pnpm build
pnpm validate-pictures  # check every meme picture and Know Your Meme page still exists
```

Built with Next.js (App Router), React, TypeScript 7 and Tailwind CSS. Linted with oxlint and
formatted with oxfmt.

### Project layout

| Path | What |
| --- | --- |
| `src/data/memes.json` | The meme catalog |
| `src/lib/catalog/` | The catalog and deterministic daily meme selection (seeded by date) |
| `src/lib/games/`, `src/lib/save/` | Every game's state transitions, and the save format |
| `src/lib/line/` | Slot / placement rules |
| `src/components/` | One folder per screen (`daily/`, `marathon/`, `home/`) and per shared part (`picture/` for the meme being placed, `meme/` for the full-screen meme and details, `swipe/` for the line) |

Folders hold at most 7 files each (enforced by lint): group new files into feature folders.

## Adding memes

Add an entry to `src/data/memes.json` (one meme per line):

```json
{"id":"doge","title":"Doge","year":2010,"kym":"doge","picture":"https://i.kym-cdn.com/entries/icons/original/000/013/564/doge.jpg","about":"Doge is a slang term for \"dog\" that is primarily associated with pictures of Shiba Inus…"}
```

- `id` is a stable slug (it is stored in saves): never change it.
- `year` is the "Year" on the meme's Know Your Meme page.
- `kym` is the page's slug; `picture` the meme's image or GIF on `i.kym-cdn.com`; `about` a
  sentence or two about it. `titleHe` (optional) is a Hebrew name for Hebrew pages.
- Keep it safe for work.
- Run `pnpm validate-pictures`.

Daily picks are derived from the catalog, so **changing the catalog changes future (and
past) puzzles**. Adding memes is fine; avoid editing on a day people are mid-puzzle.

## Deploying to Vercel

1. Go to [vercel.com/new](https://vercel.com/new) and import this GitHub repository.
2. Keep the defaults (framework: Next.js, build: `next build`). No environment variables
   are needed.
3. Deploy. Every push to `main` redeploys automatically; pull requests get preview URLs.

## License

[MIT](./LICENSE). Meme images and texts belong to their respective rights holders and are
loaded from Know Your Meme.
