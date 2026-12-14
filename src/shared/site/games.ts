import { type Locale, localePath } from "@/shared/i18n/config";

/** The games under Timelinedel's roof. Each one lives under its own path: `/en/spindle`. */
export type GameId = "spindle" | "filmdle" | "memeler";

/** The games in the order the home page shows them. */
export const GAMES: readonly GameId[] = ["spindle", "filmdle", "memeler"];

/**
 * A game's path without the language prefix: `gameAppPath("spindle", "/sort")` →
 * `/spindle/sort`. Share links use it, so a friend lands in their own language.
 */
export function gameAppPath(game: GameId, path: string): string {
  return path === "/" ? `/${game}` : `/${game}${path}`;
}

/** A game page's URL in a language: `gamePath("filmdle", "he", "/daily")` → `/he/filmdle/daily`. */
export function gamePath(game: GameId, lang: Locale, path: string): string {
  return localePath(lang, gameAppPath(game, path));
}
