import { expect, it } from "vitest";
import { splitLocale } from "@/shared/i18n/config";
import { gameAppPath, gamePath } from "@/shared/site/games";

it.for([
  { game: "spindle", path: "/", app: "/spindle", he: "/he/spindle" },
  { game: "filmdle", path: "/daily", app: "/filmdle/daily", he: "/he/filmdle/daily" },
  { game: "memeler", path: "/marathon", app: "/memeler/marathon", he: "/he/memeler/marathon" },
] as const)("puts $game's $path under the game and the language", ({ game, path, app, he }) => {
  expect(gameAppPath(game, path)).toBe(app);
  expect(gamePath(game, "he", path)).toBe(he);
  // The language switch splits the language off and puts another one in front.
  expect(splitLocale(he)).toEqual(["he", app]);
});
