import type { Meme } from "@/games/memeler/lib/catalog/memes";

export type DailyPlacement = { slot: number; correct: boolean };

export type DailyDay = {
  /** The year card the day's line starts with. */
  anchorYear: number;
  /** The five memes, in the order they're played. */
  memeIds: string[];
  /** One entry per meme placed so far (same order as memeIds). */
  placements: DailyPlacement[];
};

/** One card on the Daily Five line. */
export type DailyLineCard =
  | { kind: "anchor"; year: number }
  | { kind: "meme"; meme: Meme; year: number; correct: boolean };

export type DailyStats = {
  played: number;
  perfect: number;
  /** Consecutive days with a perfect order. */
  streak: number;
  maxStreak: number;
  lastPerfect: string | null;
  /** distribution[n] = days with n memes placed correctly. */
  distribution: number[];
};

type MarathonPlacement = { memeId: string; slot: number; correct: boolean };

export type MarathonDay = {
  /** The year card the day's line starts with. */
  anchorYear: number;
  /** Every meme placed so far, in order. */
  placements: MarathonPlacement[];
  /** Memes skipped because the picture couldn't load. */
  skipped: string[];
};

/**
 * A free-play Marathon, started with "Play again" once the day's run is over. It has its
 * own random shuffle (`seed`) and never touches the daily run or the stats.
 */
export type MarathonFreeRun = MarathonDay & {
  /** The day it was started: it only shows on that day. */
  day: string;
  /** Picks the run's memes (`marathonFreeMemesFor`); shared links carry it. */
  seed: string;
  /** Opened from a friend's link (so it can be played before the day's run). */
  shared?: boolean;
};

export type MarathonStats = {
  played: number;
  /** Most memes placed right in one day. */
  best: number;
  /** Memes placed right over every finished day, for the average. */
  totalHits: number;
};

export type SaveData = {
  version: 1;
  daily: { days: Record<string, DailyDay>; stats: DailyStats };
  marathon: { days: Record<string, MarathonDay>; stats: MarathonStats; free?: MarathonFreeRun };
};
