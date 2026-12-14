import { anchorYearFor, dailyMemesFor } from "@/games/memeler/lib/catalog/daily";
import { addDays } from "@/games/memeler/lib/catalog/dates";
import { getMeme } from "@/games/memeler/lib/catalog/memes";
import { correctSlot, isSlotCorrect, type LineItem } from "@/games/memeler/lib/line/timeline";
import type {
  SaveData,
  DailyDay,
  DailyLineCard,
  DailyPlacement,
  DailyStats,
} from "@/games/memeler/lib/save/saveData";
import type { GameOpenEvent } from "@/games/memeler/lib/services/analytics";

/**
 * A day that can be played: well formed, and every one of its memes still in the catalog
 * (a day saved with memes that were since removed is picked again).
 */
function isValidDailyDay(d: Partial<DailyDay> | undefined): d is DailyDay {
  return (
    d !== undefined &&
    typeof d.anchorYear === "number" &&
    Array.isArray(d.placements) &&
    Array.isArray(d.memeIds) &&
    d.memeIds.every((id) => getMeme(id) !== undefined)
  );
}

/** Prepare today's Daily Five. */
export function ensureDailyDay(data: SaveData, day: string): SaveData {
  if (isValidDailyDay(data.daily.days[day])) {
    return data;
  }
  return {
    ...data,
    daily: {
      ...data.daily,
      days: {
        ...data.daily.days,
        [day]: {
          anchorYear: anchorYearFor(day),
          memeIds: dailyMemesFor(day).map((s) => s.id),
          placements: [],
        },
      },
    },
  };
}

export function dailyDayDone(d: DailyDay): boolean {
  return d.placements.length >= d.memeIds.length;
}

/**
 * The line as it stands: the anchor year plus every placed meme. A meme placed
 * in the wrong spot is still added — at its real position — so the line stays
 * accurate for the next meme.
 */
export function dailyLine(d: DailyDay): DailyLineCard[] {
  const line: DailyLineCard[] = [{ kind: "anchor", year: d.anchorYear }];
  for (const [i, p] of d.placements.entries()) {
    const meme = getMeme(d.memeIds[i]);
    if (meme) {
      const at = p.correct ? p.slot : correctSlot(line, meme.year);
      line.splice(at, 0, { kind: "meme", meme, year: meme.year, correct: p.correct });
    }
  }
  return line;
}

/** Stats after finishing `day` with these placements. */
function addDailyResult(prev: DailyStats, day: string, placements: DailyPlacement[]): DailyStats {
  const hits = dailyHits(placements);
  const stats = { ...prev, distribution: prev.distribution.slice() };
  stats.played += 1;
  stats.distribution[hits] = (stats.distribution[hits] ?? 0) + 1;
  if (hits === placements.length) {
    stats.perfect += 1;
    stats.streak = stats.lastPerfect === addDays(day, -1) ? stats.streak + 1 : 1;
    stats.maxStreak = Math.max(stats.maxStreak, stats.streak);
    stats.lastPerfect = day;
  } else {
    stats.streak = 0;
  }
  return stats;
}

/** Place the current meme into `slot` (0 = before the first card). */
export function placeDailyMeme(data: SaveData, day: string, slot: number): SaveData {
  const current = data.daily.days[day];
  if (!isValidDailyDay(current) || dailyDayDone(current)) {
    return data;
  }
  const meme = getMeme(current.memeIds[current.placements.length]);
  if (!meme) {
    return data;
  }
  const line = dailyLine(current);
  if (slot < 0 || slot > line.length) {
    return data;
  }

  const placements = [
    ...current.placements,
    { slot, correct: isSlotCorrect(line, slot, meme.year) },
  ];
  const next: DailyDay = { ...current, placements };
  let daily = { ...data.daily, days: { ...data.daily.days, [day]: next } };

  if (dailyDayDone(next)) {
    daily = { ...daily, stats: addDailyResult(daily.stats, day, placements) };
  }
  return { ...data, daily };
}

export function dailyHits(placements: readonly DailyPlacement[]): number {
  return placements.filter((p) => p.correct).length;
}

/** Everything a Daily Five screen shows about the day so far. */
export function dailyView(d: DailyDay) {
  const done = dailyDayDone(d);
  const line = dailyLine(d);
  const turn = d.placements.length;
  const last = getMeme(d.memeIds[turn - 1]);
  return {
    done,
    line,
    turn,
    total: d.memeIds.length,
    current: done ? undefined : getMeme(d.memeIds[turn]),
    next: getMeme(d.memeIds[turn + 1]),
    last,
    lastCorrect: d.placements[turn - 1]?.correct ?? false,
    hits: dailyHits(d.placements),
    // Where the meme just placed really went.
    lastAt: last ? line.findIndex((c) => c.kind === "meme" && c.meme.id === last.id) : -1,
  };
}

/** The line as swipe-line cards. A meme placed wrong is red, at its real spot. */
export function dailyLineItems(line: readonly DailyLineCard[]): LineItem[] {
  return line.map((card) =>
    card.kind === "anchor"
      ? { key: "anchor", year: card.year, meme: null }
      : {
          key: card.meme.id,
          year: card.year,
          meme: card.meme,
          variant: card.correct ? "good" : "bad",
        },
  );
}

/** How today's game looked when the screen opened. */
export function dailyOpenEvent(data: SaveData, day: string): GameOpenEvent {
  const d = data.daily.days[day];
  if (d && dailyDayDone(d)) {
    return { mode: "daily_five", status: "done" };
  }
  return { mode: "daily_five", status: d && d.placements.length > 0 ? "in_progress" : "new" };
}
