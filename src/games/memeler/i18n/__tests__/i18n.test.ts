import { expect, it } from "vitest";
import { MESSAGES } from "@/games/memeler/i18n/messages";
import { memeTitle, memeUrl } from "@/games/memeler/lib/catalog/memes";
import { slotLabel } from "@/games/memeler/lib/line/timeline";
import { localePath, matchAcceptLanguage, splitLocale } from "@/shared/i18n/config";

it("i18n routing: prefixes every language the same way", () => {
  expect(localePath("en", "/")).toBe("/en");
  expect(localePath("he", "/")).toBe("/he");
  expect(localePath("en", "/daily")).toBe("/en/daily");
  expect(localePath("he", "/marathon")).toBe("/he/marathon");
});
it("i18n routing: splits a language prefix off a path", () => {
  expect(splitLocale("/he/daily")).toEqual(["he", "/daily"]);
  expect(splitLocale("/en")).toEqual(["en", "/"]);
  expect(splitLocale("/daily")).toEqual([null, "/daily"]);
  expect(splitLocale("/hello")).toEqual([null, "/hello"]);
});
it("i18n routing: matches Accept-Language", () => {
  expect(matchAcceptLanguage("he-IL,he;q=0.9,en-US;q=0.8")).toBe("he");
  expect(matchAcceptLanguage("en-US,en;q=0.9,he;q=0.8")).toBe("en");
  expect(matchAcceptLanguage("fr-FR,iw;q=0.5")).toBe("he");
  expect(matchAcceptLanguage("fr-FR,de;q=0.5")).toBeNull();
  expect(matchAcceptLanguage("en;q=0.2,he;q=0.7")).toBe("he");
  expect(matchAcceptLanguage(null)).toBeNull();
});

it("messages: has the same keys in every language", () => {
  const shape = (o: Record<string, unknown>): string[] =>
    Object.entries(o).flatMap(([k, v]) =>
      v && typeof v === "object" && !Array.isArray(v) && !("$$typeof" in v)
        ? shape(v as Record<string, unknown>).map((s) => `${k}.${s}`)
        : [k],
    );
  expect(shape(MESSAGES.he).toSorted()).toEqual(shape(MESSAGES.en).toSorted());
  expect(MESSAGES.he.home.rules).toHaveLength(MESSAGES.en.home.rules.length);
});
it("messages: labels slots in Hebrew", () => {
  const cards = [{ year: 1994 }, { year: 1997 }, { year: 2000 }];
  expect(slotLabel(cards, 0, MESSAGES.he.slots)).toBe("לפני 1994");
  expect(slotLabel(cards, 3, MESSAGES.he.slots)).toBe("אחרי 2000");
  expect(MESSAGES.he.common.memes(1)).toBe("מם אחד");
  expect(MESSAGES.he.common.memes(3)).toBe("3 ממים");
});

it("meme names: shows Hebrew names on Hebrew pages when there is one", () => {
  const meme = { title: "Doge", titleHe: "דוג'" };
  expect(memeTitle(meme, "he")).toBe("דוג'");
  expect(memeTitle(meme, "en")).toBe("Doge");
  expect(memeTitle({ title: "Untranslated" }, "he")).toBe("Untranslated");
});

it("meme pages: links the meme's Know Your Meme page", () => {
  expect(memeUrl({ kym: "doge" })).toBe("https://knowyourmeme.com/memes/doge");
});
