import { marathonFreeAnchorYearFor } from "@/games/spindle/lib/catalog/daily";
import { type Genre, isGenre } from "@/games/spindle/lib/catalog/genres";
import type { MarathonDay, MarathonFreeRun, SaveData } from "@/games/spindle/lib/save/saveData";
import { type Locale, LOCALES } from "@/shared/i18n/config";
import {
  isValidMarathonDay,
  marathonCurrent,
  marathonHits,
  placeInRun,
  placeMarathonSong,
  skipInRun,
  skipMarathonSong,
} from "./marathonState";

/**
 * Free play: once the day's Marathon is over, the player can start another run as often as
 * they like. It isn't tomorrow's or yesterday's run but a detached one with its own random
 * songs, it never counts toward the stats, and it's shared as free play, not as the daily.
 * The share link carries only the run's seed, so a friend gets the same songs
 * (a challenge). A challenge can be played before the day's run.
 *
 * A genre run (picked on the home page) is a free-play run of one genre's songs. It can be
 * played any time, even before the day's run, and "Play again" keeps its genre. Each genre
 * has its own page (`/marathon/metal`), and a run only shows on its own genre's page: the
 * plain Marathon (`/marathon`) is the one with no genre.
 */

const SEED_LENGTH = 10;
const SEED = /^[a-z0-9]{10}$/;

/**
 * A seed as `newFreeSeed` makes it: ten lowercase letters and digits. Seeds come from links
 * and from storage, so anything else is refused.
 */
function isValidSeed(seed: unknown): seed is string {
  return typeof seed === "string" && SEED.test(seed);
}

function isValidFreeRun(r: Partial<MarathonFreeRun> | undefined): r is MarathonFreeRun {
  return (
    typeof r?.day === "string" &&
    isValidSeed(r.seed) &&
    (r.shared === undefined || typeof (r.shared as unknown) === "boolean") &&
    (r.genre === undefined || isGenre(r.genre)) &&
    isValidMarathonDay(r)
  );
}

function dailyDone(data: SaveData, day: string): boolean {
  const daily = data.marathon.days[day];
  return isValidMarathonDay(daily) && !marathonCurrent(day, daily);
}

/**
 * The free-play run to show today on the page of `genre` (none: the plain Marathon): one
 * started today on that page, after the daily run, from a friend's link or from the home
 * page's genres.
 */
function marathonFreeRun(
  data: SaveData,
  day: string,
  genre: Genre | undefined,
): MarathonFreeRun | undefined {
  const free = data.marathon.free;
  if (!isValidFreeRun(free) || free.day !== day || free.genre !== genre) {
    return undefined;
  }
  return dailyDone(data, day) || free.shared === true || free.genre !== undefined
    ? free
    : undefined;
}

/** What the Marathon screen plays, and the day's run beside it. */
export type MarathonRun = {
  state: MarathonDay | MarathonFreeRun;
  /** Free play: today's score in the daily run (so far), else null. */
  daily: number | null;
  /** Whether today's daily run is over. */
  dailyDone: boolean;
};

/**
 * The run the Marathon screen plays on the page of `genre` (none: the plain Marathon): today's
 * free-play run there if there is one, else the daily.
 */
export function marathonRun(data: SaveData, day: string, genre?: Genre): MarathonRun | undefined {
  const today = data.marathon.days[day];
  const free = marathonFreeRun(data, day, genre);
  const done = dailyDone(data, day);
  if (free && today) {
    return { state: free, daily: marathonHits(today), dailyDone: done };
  }
  return today ? { state: today, daily: null, dailyDone: done } : undefined;
}

/** What picks a free-play run's songs. */
type RunPick = { seed: string; languages: Locale[]; genre?: Genre };

function withRun(
  data: SaveData,
  day: string,
  { seed, languages, genre, shared }: RunPick & { shared?: boolean },
): SaveData {
  const free: MarathonFreeRun = {
    day,
    seed,
    anchorYear: marathonFreeAnchorYearFor(seed, languages, genre),
    languages,
    placements: [],
    skipped: [],
    ...(shared ? { shared } : {}),
    ...(genre ? { genre } : {}),
  };
  return { ...data, marathon: { ...data.marathon, free } };
}

/**
 * Start a new free-play run (replacing any earlier one): once the daily run is over, or at
 * any time for a genre run.
 */
export function startFreeMarathon(
  data: SaveData,
  day: string,
  seed: string,
  genre?: Genre,
): SaveData {
  if (!genre && !dailyDone(data, day)) {
    return data;
  }
  return withRun(data, day, { seed, languages: [...data.settings.songLanguages], genre });
}

/**
 * On a genre's page, start a run of that genre, unless there is one today already (a reload,
 * or back to the home page and in again): then carry on with it, or show how it ended.
 */
export function startGenre(
  data: SaveData,
  day: string,
  genre: Genre | undefined,
  seed: string,
): SaveData {
  const free = marathonFreeRun(data, day, genre);
  if (!genre || free) {
    return data;
  }
  return startFreeMarathon(data, day, seed, genre);
}

/** A friend's run from a shared link: the same songs. */
export type MarathonChallenge = RunPick;

/** Start a friend's run, unless it's already the run on screen (a reload). */
export function startChallenge(
  data: SaveData,
  day: string,
  challenge: MarathonChallenge | undefined,
): SaveData {
  const free = data.marathon.free;
  if (
    !challenge ||
    (free?.day === day && free.seed === challenge.seed && free.genre === challenge.genre)
  ) {
    return data;
  }
  return withRun(data, day, { ...challenge, shared: true });
}

/** Leave free play for the day's run (after a challenge opened before it). */
export function leaveFreeMarathon(data: SaveData): SaveData {
  const { free: _, ...marathon } = data.marathon;
  return { ...data, marathon };
}

function withFree(data: SaveData, free: MarathonFreeRun | undefined): SaveData {
  return free ? { ...data, marathon: { ...data.marathon, free } } : data;
}

/** Place the current song of the run on the page of `genre` (free play or the daily). */
export function placeMarathon(data: SaveData, day: string, slot: number, genre?: Genre): SaveData {
  const free = marathonFreeRun(data, day, genre);
  return free ? withFree(data, placeInRun(day, free, slot)) : placeMarathonSong(data, day, slot);
}

/** Skip the current song of the run on the page of `genre` (free play or the daily). */
export function skipMarathon(data: SaveData, day: string, genre?: Genre): SaveData {
  const free = marathonFreeRun(data, day, genre);
  return free ? withFree(data, skipInRun(day, free)) : skipMarathonSong(data, day);
}

/** A random seed for a new free-play run. It has nothing to do with the day. */
export function newFreeSeed(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(SEED_LENGTH));
  return Array.from(bytes, (b) => (b % 36).toString(36)).join("");
}

/** The address of a genre's page (`/marathon/metal`), where its runs are played. */
export function genrePath(genre: Genre): string {
  return `/marathon/${genre}`;
}

/**
 * The link that opens a free-play run for a friend: its genre's page (or the plain Marathon),
 * with its seed and song languages.
 */
export function challengePath(run: MarathonFreeRun): string {
  const params = new URLSearchParams({ run: run.seed });
  if (run.languages.length < LOCALES.length) {
    params.set("songs", run.languages.join(","));
  }
  return `${run.genre ? genrePath(run.genre) : "/marathon"}?${params.toString()}`;
}

/**
 * Reads a challenge link's query string, on the page of `genre` (none: the plain Marathon);
 * undefined when there's none or anything in it is off. The address is anyone's to write, so
 * every part is checked against what Spindle itself makes: the seed's exact format and only
 * known song languages (the genre comes from the page, which only exists for known genres).
 * Nothing from it is shown on the page; the seed only picks songs.
 */
export function parseChallenge(search: string, genre?: Genre): MarathonChallenge | undefined {
  const params = new URLSearchParams(search);
  const seed = params.get("run");
  const asked = params.get("songs")?.split(",") ?? [...LOCALES];
  const languages = LOCALES.filter((l) => asked.includes(l));
  if (!isValidSeed(seed) || languages.length !== asked.length) {
    return undefined;
  }
  return genre ? { seed, languages, genre } : { seed, languages };
}
