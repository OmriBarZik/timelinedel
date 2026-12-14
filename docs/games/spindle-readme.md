> Spindle's original README, kept for its game rules and catalog notes. Development and deploying
> are in the root README.

# Spindle 🎶

A daily music game: **guess-the-year meets daily puzzle**. Listen to songs with no
title, thumbnail, or comments visible, and work out when they were released.

## Game modes

### 🎚️ Daily Five
Five songs, same for everyone each day, played **one at a time**. The line starts with a
single year card (e.g. *1980*). Place the first song *before* or *after* it, then the next
song into one of the gaps, and so on. Each right placement scores a 🟩; a wrong one is shown
in red and moved to its real spot so the line stays accurate. Perfect days build a streak.

### ❤️ Marathon
Once a day, as many songs as you can. The line starts with a single year card, and songs
keep coming one at a time, each placed into one of the gaps. A wrong placement costs one of
your **three hearts** (and the song moves to its real spot). When the last heart is gone,
your score for the day is how many songs you placed right. Same songs for everyone.

Songs with the same year as a neighbour count as correct on either side.

Progress is stored in the browser (`localStorage`) — no accounts, no backend. A new day
starts at the player's local midnight.

## How audio works

Spindle hosts no audio. Each song is a YouTube video played through the
[YouTube IFrame Player API](https://developers.google.com/youtube/iframe_api_reference)
(`youtube-nocookie.com`, no controls, no related videos). The iframe sits **underneath an
opaque vinyl record**, so the player never sees the title, channel, thumbnail, or
comments — playback is driven entirely by Spindle's own play/pause/restart buttons. After
answering, each song gets a "watch" link to YouTube.


## Adding songs

Add an entry to `src/games/spindle/data/songs.json`:

```json
{ "artist": "a-ha", "title": "Take On Me", "year": 1985, "youtubeId": "djV11Xbc914" }
```

- `youtubeId` is the `v=` part of the YouTube URL. Prefer the artist's official upload.
- `year` is the original release year of the song (not the video or a remaster).
- Optional `"start": 12` skips a long intro (seconds).
- For Hebrew songs, add `"titleHe"` and `"artistHe"` (Hebrew script). Hebrew pages show
  those; English pages show the transliterated `title` and `artist`.
- Run `pnpm validate-songs` — videos with embedding disabled won't play.

Daily picks are derived from the catalog, so **changing the catalog changes future (and
past) puzzles**. Adding songs is fine; avoid editing on a day people are mid-puzzle.


## License

[MIT](./LICENSE). Songs and videos belong to their respective rights holders and are
streamed from YouTube.
