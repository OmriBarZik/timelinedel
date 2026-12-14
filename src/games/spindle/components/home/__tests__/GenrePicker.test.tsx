import { cleanup, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { GenrePicker } from "@/games/spindle/components/home/GenrePicker";
import { MESSAGES } from "@/games/spindle/i18n/messages";
import { GENRES } from "@/games/spindle/lib/catalog/genres";
import { renderIn } from "@/games/spindle/test/renderIn";
import { setupGameTests } from "@/games/spindle/test/setupGameTests";
import { type Locale, LOCALES } from "@/shared/i18n/config";

// GenrePicker is a Server Component that reads the page's language from `next/root-params`,
// which only exists inside a Next build, so this is the one module the test can't run for real.
const current = vi.hoisted(() => ({ lang: "en" as Locale }));
// oxlint-disable-next-line vitest/no-restricted-vi-methods -- see above
vi.mock("@/games/spindle/i18n/server", () => ({
  getI18n: () => Promise.resolve({ lang: current.lang, t: MESSAGES[current.lang] }),
}));
setupGameTests();

afterEach(() => {
  cleanup();
});

async function renderGenres(lang: Locale) {
  current.lang = lang;
  renderIn(lang, await GenrePicker());
}

const CASES = LOCALES.flatMap((lang) =>
  GENRES.map((genre) => ({ name: `${lang}: ${genre}`, lang, genre })),
);

// A tap on a genre must open that genre. The records' sheen (`.record::after`) once
// stretched over the whole row, so every tap landed on the last card (jazz).
it.for(CASES)("a tap on the $name card opens that genre", async ({ lang, genre }) => {
  await renderGenres(lang);
  const card = screen.getByRole("link", { name: MESSAGES[lang].genres.names[genre] });
  card.scrollIntoView({ block: "center", inline: "center" });

  const href = `/${lang}/spindle/marathon?genre=${genre}`;
  expect(card.getAttribute("href")).toBe(href);

  // Tap the middle of the card, and the record on it: the link there must be this one.
  const record = card.querySelector<HTMLElement>(".genre-record");
  for (const target of [card, record]) {
    const box = target?.getBoundingClientRect();
    expect(box).toBeDefined();
    const hit = box
      ? document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)
      : null;
    expect(hit?.closest("a")?.getAttribute("href")).toBe(href);
  }
});
