import { DAILY_SIZE } from "@/games/memeler/lib/catalog/daily";
import type {
  MarathonDay,
  MarathonFreeRun,
  MarathonStats,
  SaveData,
  DailyDay,
  DailyStats,
} from "./saveData";

const STORAGE_KEY = "memeler:v1";

export function emptySave(): SaveData {
  return {
    version: 1,
    daily: {
      days: {},
      stats: {
        played: 0,
        perfect: 0,
        streak: 0,
        maxStreak: 0,
        lastPerfect: null,
        distribution: Array.from({ length: DAILY_SIZE + 1 }, () => 0),
      },
    },
    marathon: { days: {}, stats: { played: 0, best: 0, totalHits: 0 } },
  };
}

/** What may be in storage: anything from an older version, or hand-edited junk. */
type StoredSave = {
  version?: unknown;
  daily?: { days?: Record<string, DailyDay>; stats?: Partial<DailyStats> };
  marathon?: {
    days?: Record<string, MarathonDay>;
    stats?: Partial<MarathonStats>;
    free?: MarathonFreeRun;
  };
} | null;

export function loadSave(): SaveData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return emptySave();
    }
    const parsed = JSON.parse(raw) as StoredSave;
    if (parsed?.version !== 1) {
      return emptySave();
    }
    const base = emptySave();
    return {
      version: 1,
      daily: {
        days: parsed.daily?.days ?? {},
        stats: { ...base.daily.stats, ...parsed.daily?.stats },
      },
      marathon: {
        days: parsed.marathon?.days ?? {},
        stats: { ...base.marathon.stats, ...parsed.marathon?.stats },
        ...(parsed.marathon?.free ? { free: parsed.marathon.free } : {}),
      },
    };
  } catch {
    return emptySave();
  }
}

export function writeSave(data: SaveData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Private mode / storage full: the game still works for this session.
  }
}
