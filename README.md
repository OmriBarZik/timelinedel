# Timelinedel

Three daily timeline games under one roof. Each one gives you something with no date on it and
asks you to place it on a timeline by the year it came out:

| Game | You place | How you see it |
| --- | --- | --- |
| 🎶 **Spindle** | Songs | Heard through a hidden YouTube player: no title, no thumbnail |
| 🎬 **Filmdle** | Films | The poster and nothing else (posters from Wikimedia) |
| 🐸 **Memeler** | Memes | The picture (hot-linked from Know Your Meme) |

Every game has a **Daily Five** (five picks, the same for everyone each day) and a **Marathon**
(keep placing until you've lost three hearts, then play again with free play or a friend's
challenge link). Spindle also has genre runs. The site is in English and Hebrew, works on phones
and desktops, and keeps progress in the browser (`localStorage`): no accounts, no backend.

## Development

```bash
pnpm install
pnpm dev                # http://localhost:3000
pnpm test               # unit + component tests (vitest, Testing Library, axe)
pnpm lint               # oxlint; pnpm lint:css for stylelint
pnpm format             # oxfmt
pnpm typecheck
pnpm check              # everything CI runs except the build
pnpm build
pnpm validate-songs     # Spindle: every video still exists and allows embedding
pnpm validate-posters   # Filmdle: every poster and Wikipedia page
pnpm validate-pictures  # Memeler: every meme picture
```

Built with Next.js (App Router), React, TypeScript 7 and Tailwind CSS.

### Project layout

| Path | What |
| --- | --- |
| `src/app/[lang]/` | The home page, and each game's pages under `spindle/`, `filmdle/` and `memeler/` |
| `src/hub/` | The home page's parts |
| `src/shared/` | What every game uses: languages, game paths, design tokens, shared components and helpers |
| `src/games/<game>/` | One game: its components, hooks, logic, messages, catalog (`data/`) and styles |
| `docs/games/` | Each game's notes: modes, save format, catalog rules ([Spindle](docs/games/spindle.md), [Filmdle](docs/games/filmdle.md), [Memeler](docs/games/memeler.md)) |

The three games used to be separate repositories
([spindle](https://github.com/OmriBarZik/spindle), [Filmdle](https://github.com/OmriBarZik/Filmdle)
and memeler); their full histories are merged into this one. Agent and contributor notes are in
[CLAUDE.md](CLAUDE.md).

## Adding to a catalog

Each game's catalog is a JSON file in `src/games/<game>/data/` (`songs.json`, `films.json`,
`memes.json`); its notes in `docs/games/` say what an entry needs. Daily picks are derived from
the catalog, so **changing a catalog changes future (and past) puzzles**: add entries rather
than reorder or remove them, and avoid doing it mid-day.

## Deploying

One Vercel project builds the whole site from `main` (framework: Next.js, no environment
variables). Pull requests get preview URLs.

## License

[MIT](./LICENSE). Songs, films, posters and memes belong to their rights holders: songs stream
from YouTube, posters and film details come from Wikipedia, and memes from Know Your Meme.
