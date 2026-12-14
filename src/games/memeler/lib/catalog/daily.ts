import { seededShuffle } from "@/shared/lib/catalog/random";
import { type Meme, MEMES } from "./memes";

export const DAILY_SIZE = 5;

/** Starting year if the catalog somehow has no other year to offer. */
const FALLBACK_YEAR = 2010;

/**
 * The 5 memes for the "Daily Five" puzzle, in the order they are played. Everyone
 * gets the same memes on the same calendar day. Years are kept distinct.
 */
export function dailyMemesFor(day: string): Meme[] {
  const picked: Meme[] = [];
  const years = new Set<number>();
  for (const meme of seededShuffle(MEMES, `daily:${day}`)) {
    if (years.has(meme.year)) {
      continue;
    }
    picked.push(meme);
    years.add(meme.year);
    if (picked.length === DAILY_SIZE) {
      break;
    }
  }
  return picked;
}

/**
 * The starting year card for the daily five, e.g. 2008. Taken from another meme
 * in the catalog (so it's a realistic year) whose year differs from all five.
 */
export function anchorYearFor(day: string): number {
  const used = new Set(dailyMemesFor(day).map((s) => s.year));
  const pick = seededShuffle(MEMES, `anchor:${day}`).find((s) => !used.has(s.year));
  return pick?.year ?? FALLBACK_YEAR;
}

/**
 * The day's Marathon memes, in the order they're played: the whole catalog, seeded by the
 * day, without the day's Daily Five memes (no spoilers). Everyone gets the same run.
 */
export function marathonMemesFor(day: string): Meme[] {
  // The screen asks on every render, and the answer never changes: shuffle once.
  if (marathonCache?.key !== day) {
    const five = new Set(dailyMemesFor(day).map((s) => s.id));
    marathonCache = {
      key: day,
      memes: seededShuffle(MEMES, `marathon:${day}`).filter((s) => !five.has(s.id)),
    };
  }
  return marathonCache.memes;
}

let marathonCache: { key: string; memes: Meme[] } | null = null;

/** The Marathon's starting year, different from the first meme's year. */
export function marathonAnchorYearFor(day: string): number {
  const first = marathonMemesFor(day)[0];
  const pick = seededShuffle(MEMES, `marathon-anchor:${day}`).find((s) => s.year !== first?.year);
  return pick?.year ?? FALLBACK_YEAR;
}

/**
 * A free-play Marathon's memes: the catalog in the run's own random order. Only the `seed`
 * (made when a player presses "Play again") picks them, never the day, so a friend who opens
 * a shared run gets exactly the same memes whenever they play it.
 */
export function marathonFreeMemesFor(seed: string): Meme[] {
  if (freeCache?.key !== seed) {
    freeCache = { key: seed, memes: seededShuffle(MEMES, `marathon-free:${seed}`) };
  }
  return freeCache.memes;
}

let freeCache: { key: string; memes: Meme[] } | null = null;

/** A free-play Marathon's starting year, different from its first meme's year. */
export function marathonFreeAnchorYearFor(seed: string): number {
  const first = marathonFreeMemesFor(seed)[0];
  const pick = seededShuffle(MEMES, `marathon-free-anchor:${seed}`).find(
    (s) => s.year !== first?.year,
  );
  return pick?.year ?? FALLBACK_YEAR;
}
