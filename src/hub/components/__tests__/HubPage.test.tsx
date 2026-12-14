import "@/app/globals.css";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import HubPage from "@/app/[lang]/page";
import { HUB_MESSAGES } from "@/hub/i18n/messages";
import { dirOf, type Locale, LOCALES } from "@/shared/i18n/config";
import { GAMES } from "@/shared/site/games";
import { expectAccessible } from "@/shared/test/expectAccessible";

// The page's language, which Next reads from the URL. `next/root-params` only exists inside
// a Next build, so this is the one module tests can't run for real.
const current = vi.hoisted(() => ({ lang: "en" as Locale }));
// oxlint-disable-next-line vitest/no-restricted-vi-methods -- see above
vi.mock("@/hub/i18n/server", () => ({
  getHubI18n: () => Promise.resolve({ lang: current.lang, t: HUB_MESSAGES[current.lang] }),
}));

afterEach(cleanup);

/** What the root layout puts around the page: `<html lang dir>` and the body classes. */
async function renderHub(lang: Locale) {
  current.lang = lang;
  document.documentElement.lang = lang;
  document.documentElement.dir = dirOf(lang);
  document.title = HUB_MESSAGES[lang].meta.title;
  document.body.className = "flex min-h-full flex-col";
  return render(await HubPage());
}

it.for(LOCALES)("links to every game in the page's language (%s)", async (lang) => {
  await renderHub(lang);
  const games = screen.getByRole("navigation", { name: HUB_MESSAGES[lang].gamesLabel });
  const hrefs = [...games.querySelectorAll("a")].map((a) => a.getAttribute("href"));
  expect(hrefs).toEqual(GAMES.map((game) => `/${lang}/${game}`));
});

it.for(LOCALES)(
  "has no accessibility violations and does not scroll sideways (%s)",
  async (lang) => {
    const { container } = await renderHub(lang);
    await expectAccessible(container);
  },
);
