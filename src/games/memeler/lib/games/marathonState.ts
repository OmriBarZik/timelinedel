import type { Messages } from "@/games/memeler/i18n/messages";
import {
  marathonAnchorYearFor,
  marathonFreeMemesFor,
  marathonMemesFor,
} from "@/games/memeler/lib/catalog/daily";
import { getMeme, type Meme } from "@/games/memeler/lib/catalog/memes";
import { correctSlot, isSlotCorrect } from "@/games/memeler/lib/line/timeline";
import type {
  MarathonDay,
  MarathonFreeRun,
  MarathonStats,
  SaveData,
  DailyLineCard,
} from "@/games/memeler/lib/save/saveData";
import type { GameOpenEvent } from "@/games/memeler/lib/services/analytics";

/** Wrong guesses a Marathon can take. The day ends when they're all gone. */
export const MARATHON_HEARTS = 3;

/** A run that can be played: well formed, and every meme placed in it still in the catalog. */
export function isValidMarathonDay(d: Partial<MarathonDay> | undefined): d is MarathonDay {
  return (
    d !== undefined &&
    typeof d.anchorYear === "number" &&
    Array.isArray(d.placements) &&
    Array.isArray(d.skipped) &&
    d.placements.every((p) => getMeme(p.memeId) !== undefined)
  );
}

/** Prepare today's Marathon. */
export function ensureMarathonDay(data: SaveData, day: string): SaveData {
  if (isValidMarathonDay(data.marathon.days[day])) {
    return data;
  }
  const fresh: MarathonDay = {
    anchorYear: marathonAnchorYearFor(day),
    placements: [],
    skipped: [],
  };
  return {
    ...data,
    marathon: { ...data.marathon, days: { ...data.marathon.days, [day]: fresh } },
  };
}

function marathonMisses(d: MarathonDay): number {
  return d.placements.filter((p) => !p.correct).length;
}

export function marathonHits(d: MarathonDay): number {
  return d.placements.filter((p) => p.correct).length;
}

/** The memes a run plays, in order: the day's for the daily run, its own for free play. */
function runMemes(day: string, d: MarathonDay | MarathonFreeRun): Meme[] {
  return "seed" in d ? marathonFreeMemesFor(d.seed) : marathonMemesFor(day);
}

/** The memes still to come, in order (none once the run is over). */
function upcoming(day: string, d: MarathonDay | MarathonFreeRun): Meme[] {
  if (marathonMisses(d) >= MARATHON_HEARTS) {
    return [];
  }
  const used = new Set([...d.placements.map((p) => p.memeId), ...d.skipped]);
  const memes = runMemes(day, d);
  const at = memes.findIndex((f) => !used.has(f.id));
  return at === -1 ? [] : memes.slice(at, at + 2).filter((f) => !used.has(f.id));
}

/** The meme to place next, or undefined when the run is over. */
export function marathonCurrent(day: string, d: MarathonDay | MarathonFreeRun): Meme | undefined {
  return upcoming(day, d)[0];
}

/** The line as it stands. A meme placed wrong is still added, at its real position. */
export function marathonLine(d: MarathonDay): DailyLineCard[] {
  const line: DailyLineCard[] = [{ kind: "anchor", year: d.anchorYear }];
  for (const p of d.placements) {
    const meme = getMeme(p.memeId);
    if (meme) {
      const at = p.correct ? p.slot : correctSlot(line, meme.year);
      line.splice(at, 0, { kind: "meme", meme, year: meme.year, correct: p.correct });
    }
  }
  return line;
}

function addMarathonResult(prev: MarathonStats, hits: number): MarathonStats {
  return {
    played: prev.played + 1,
    best: Math.max(prev.best, hits),
    totalHits: prev.totalHits + hits,
  };
}

/** A run with its current meme placed into `slot`, or undefined when that can't be done. */
export function placeInRun<T extends MarathonDay>(
  day: string,
  run: T,
  slot: number,
): T | undefined {
  const meme = marathonCurrent(day, run);
  const line = marathonLine(run);
  if (!meme || slot < 0 || slot > line.length) {
    return undefined;
  }
  const correct = isSlotCorrect(line, slot, meme.year);
  return { ...run, placements: [...run.placements, { memeId: meme.id, slot, correct }] };
}

/** A run with its current meme skipped, or undefined when there's none. */
export function skipInRun<T extends MarathonDay>(day: string, run: T): T | undefined {
  const meme = marathonCurrent(day, run);
  return meme ? { ...run, skipped: [...run.skipped, meme.id] } : undefined;
}

/** Place today's current meme into `slot` (0 = before the first card). */
export function placeMarathonMeme(data: SaveData, day: string, slot: number): SaveData {
  const current = data.marathon.days[day];
  const next = isValidMarathonDay(current) ? placeInRun(day, current, slot) : undefined;
  if (!next) {
    return data;
  }
  const done = !marathonCurrent(day, next);
  return {
    ...data,
    marathon: {
      ...data.marathon,
      days: { ...data.marathon.days, [day]: next },
      stats: done
        ? addMarathonResult(data.marathon.stats, marathonHits(next))
        : data.marathon.stats,
    },
  };
}

/** What placing a run's current meme into `slot` would do: right or wrong, and whether the run ends. */
export function marathonOutcome(day: string, run: MarathonDay, slot: number) {
  const after = placeInRun(day, run, slot);
  const correct = after?.placements.at(-1)?.correct ?? false;
  return {
    correct,
    ends: !after || !marathonCurrent(day, after),
    score: marathonHits(run) + (correct ? 1 : 0),
  };
}

/** Skip today's current meme because its video won't play. */
export function skipMarathonMeme(data: SaveData, day: string): SaveData {
  const current = data.marathon.days[day];
  const next = isValidMarathonDay(current) ? skipInRun(day, current) : undefined;
  if (!next) {
    return data;
  }
  return { ...data, marathon: { ...data.marathon, days: { ...data.marathon.days, [day]: next } } };
}

/** Everything the Marathon screen shows about the day so far. */
export function marathonView(day: string, d: MarathonDay | MarathonFreeRun) {
  const [current, next] = upcoming(day, d);
  const line = marathonLine(d);
  const lastPlacement = d.placements.at(-1);
  const last = getMeme(lastPlacement?.memeId);
  const misses = marathonMisses(d);
  return {
    done: !current,
    line,
    turn: d.placements.length,
    current,
    next,
    last,
    lastCorrect: lastPlacement?.correct ?? false,
    hits: marathonHits(d),
    hearts: Math.max(0, MARATHON_HEARTS - misses),
    // Where the meme just placed really went.
    lastAt: last ? line.findIndex((c) => c.kind === "meme" && c.meme.id === last.id) : -1,
  };
}

/** How today's game looked when the screen opened. */
export function marathonOpenEvent(data: SaveData, day: string): GameOpenEvent {
  const d = data.marathon.days[day];
  if (d && !marathonCurrent(day, d)) {
    return { mode: "marathon", status: "done" };
  }
  return { mode: "marathon", status: d && d.placements.length > 0 ? "in_progress" : "new" };
}

/** The end-of-day headline and score line. */
export function marathonEndText(t: Messages, hearts: number, hits: number) {
  return {
    title: hearts === 0 ? t.marathon.over : t.marathon.ranOut,
    score: t.marathon.final(hits),
  };
}
