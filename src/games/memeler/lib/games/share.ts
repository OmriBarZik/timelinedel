import type { Messages } from "@/games/memeler/i18n/messages";
import type { MarathonDay, MarathonFreeRun, DailyDay } from "@/games/memeler/lib/save/saveData";
import { dailyHits } from "./dailyState";
import { challengePath } from "./marathonFree";
import { marathonHits } from "./marathonState";

/** Shares through the phone's share sheet, or copies to the clipboard elsewhere. */
export async function shareOrCopy(text: string): Promise<"shared" | "copied" | "failed"> {
  try {
    if (
      typeof navigator.share === "function" &&
      /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)
    ) {
      await navigator.share({ text });
      return "shared";
    }
  } catch {
    // fall through to clipboard
  }
  try {
    await navigator.clipboard.writeText(text);
    return "copied";
  } catch {
    return "failed";
  }
}

const lines = (...parts: string[]) => parts.join("\n");

// Share links point at the game itself (`/memeler/daily`, `/memeler/marathon`) without a language prefix,
// so the proxy sends each friend to it in their own language.

/** Daily Five share text: head, one square per meme, link to the game. */
export function dailyShareText(t: Messages, dailyDay: DailyDay, origin: string): string {
  const head = t.daily.shareHead(dailyHits(dailyDay.placements), dailyDay.memeIds.length);
  return lines(head, dailyEmoji(dailyDay), `${origin}/memeler/daily`);
}

export function dailyEmoji(dailyDay: DailyDay): string {
  return dailyDay.placements.map((p) => (p.correct ? "🟩" : "🟥")).join("");
}

const SQUARES_PER_ROW = 10;

/** One square per meme, ten a row. */
function squareRows(marathonDay: MarathonDay): string[] {
  const squares = marathonDay.placements.map((p) => (p.correct ? "🟩" : "🟥"));
  return Array.from({ length: Math.ceil(squares.length / SQUARES_PER_ROW) }, (_, i) =>
    squares.slice(i * SQUARES_PER_ROW, (i + 1) * SQUARES_PER_ROW).join(""),
  );
}

/**
 * Marathon share text: head with the score, one square per meme (ten a row), link. Free play
 * isn't the day's puzzle, so it says so and dares friends to beat the score on the same memes:
 * its link carries only the run's seed.
 */
export function marathonShareText(
  t: Messages,
  marathonDay: MarathonDay | MarathonFreeRun,
  origin: string,
): string {
  const hits = marathonHits(marathonDay);
  if ("seed" in marathonDay) {
    return lines(
      t.marathon.freeShareHead(hits),
      ...squareRows(marathonDay),
      t.marathon.shareDare(hits),
      `${origin}/memeler${challengePath(marathonDay)}`,
    );
  }
  const head = t.marathon.shareHead(hits);
  return lines(head, ...squareRows(marathonDay), `${origin}/memeler/marathon`);
}
