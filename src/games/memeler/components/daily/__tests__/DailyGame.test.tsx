// Each move depends on the previous one, so the loops click one step at a time.
/* oxlint-disable no-await-in-loop */
import { fireEvent, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { DailyGame } from "@/games/memeler/components/daily/DailyGame";
import { MESSAGES } from "@/games/memeler/i18n/messages";
import { anchorYearFor, dailyMemesFor } from "@/games/memeler/lib/catalog/daily";
import { getMeme } from "@/games/memeler/lib/catalog/memes";
import { correctSlot, slotLabel } from "@/games/memeler/lib/line/timeline";
import { expectAccessible } from "@/games/memeler/test/expectAccessible";
import { trackedEvents } from "@/games/memeler/test/fakes/fakeAnalytics";
import { fakeClipboard } from "@/games/memeler/test/fakes/fakeClipboard";
import { movePictureTo, seePicture, pictureGap } from "@/games/memeler/test/input/pictureControls";
import { renderIn } from "@/games/memeler/test/renderIn";
import { savedData } from "@/games/memeler/test/savedData";
import { setupGameTests } from "@/games/memeler/test/setupGameTests";

setupGameTests();

const DAY = "2026-11-01";

/** The line as the player sees it, rebuilt from the save. */
function currentLine(): { year: number }[] {
  const d = savedData().daily.days[DAY]!;
  const line: { year: number }[] = [{ year: d.anchorYear }];
  for (const [i, p] of d.placements.entries()) {
    const year = getMeme(d.memeIds[i])!.year;
    line.splice(p.correct ? p.slot : correctSlot(line, year), 0, { year });
  }
  return line;
}

function placeButton() {
  return screen.getByRole("button", { name: /^Place it: / });
}

/** Place meme `i` (0-based) right or wrong, then let the picture's animation end. */
async function place(i: number, right: boolean, container: HTMLElement) {
  const line = currentLine();
  const year = dailyMemesFor(DAY)[i]!.year;
  const good = correctSlot(line, year);
  const bad = good === 0 ? line.length : 0;
  const slot = right ? good : bad;
  await seePicture();
  await movePictureTo(container, slot);
  // The button says where the meme goes; its name adds the action.
  const where = slotLabel(line, slot, MESSAGES.en.placeAt);
  expect(placeButton().textContent).toBe(where);
  expect(placeButton().getAttribute("aria-label")).toBe(`Place it: ${where}`);
  await userEvent.click(placeButton());
  // Locked until the picture's result animation ends (the last meme has no button left).
  const locked = screen.queryByRole("button", { name: /^Place it: / });
  expect(locked?.hasAttribute("disabled") ?? true).toBe(true);
  const swap = container.querySelector(".picture-swap");
  expect(swap).not.toBeNull();
  fireEvent.animationEnd(swap!);
  expect(container.querySelector(".picture-swap")).toBeNull();
}

it("starts from the day's starting year with two gaps", async () => {
  const { container } = renderIn("en", <DailyGame />);
  const year = anchorYearFor(DAY);
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Daily Five");
  expect(container.textContent).toContain(`Your line starts at ${year}`);
  expect(container.querySelectorAll("[data-gap]")).toHaveLength(2);
  // No placing a meme before its picture is on screen.
  const unseen = screen.getByRole("button", { name: "Loading the meme…" });
  expect(unseen).toHaveProperty("disabled", true);
  await seePicture();
  // The picture starts on a gap, so the button is ready to answer.
  expect(placeButton().textContent).toBe(`After ${year}`);
  expect(placeButton()).toHaveProperty("disabled", false);
  await movePictureTo(container, 0);
  expect(placeButton().textContent).toBe(`Before ${year}`);
  expect(screen.getByRole("button", { name: "Earlier" })).toHaveProperty("disabled", true);
  expect(screen.getByText("Meme 1 of 5")).toBeTruthy();
});

it("plays a whole day, revealing each meme and keeping score", async () => {
  const copied = fakeClipboard();
  const { container } = renderIn("en", <DailyGame />);
  const memes = dailyMemesFor(DAY);
  const right = [true, false, true, true, false];

  for (let i = 0; i < 4; i++) {
    await place(i, right[i]!, container);
    expect(container.textContent).toContain(right[i]! ? "✅ Correct!" : "❌ Not quite.");
    expect(container.textContent).toContain(`“${memes[i]!.title}” was born in ${memes[i]!.year}`);
  }
  await place(4, right[4]!, container);

  expect(container.textContent).toContain("3 / 5 placed right");
  expect(container.textContent).toContain("🟩🟥🟩🟩🟥");
  // Wrong memes are shown red at their real spot, with no extra label.
  expect(container.querySelectorAll(".card-bad")).toHaveLength(2);
  expect(container.querySelector("[data-gap]")).toBeNull();
  expect(savedData().daily.stats.played).toBe(1);

  await userEvent.click(screen.getByRole("button", { name: "Share result" }));
  await vi.waitFor(() =>
    expect(copied).toEqual([
      `Memeler Daily Five 3/5\n🟩🟥🟩🟩🟥\n${window.location.origin}/memeler/daily`,
    ]),
  );
  await screen.findByRole("button", { name: "Copied!" });
});

it("sends analytics events through the day, without meme details", async () => {
  fakeClipboard();
  const { container } = renderIn("en", <DailyGame />);
  await seePicture();
  await userEvent.keyboard(" ");
  await userEvent.keyboard("{Escape}");
  for (let i = 0; i < 5; i++) {
    await place(i, i !== 1, container);
  }
  await userEvent.click(screen.getByRole("button", { name: "Share result" }));
  await vi.waitFor(() => expect(trackedEvents().at(-1)?.[0]).toBe("share"));

  const mode = "daily_five";
  expect(trackedEvents()).toEqual([
    ["game_open", { mode, status: "new" }],
    ["picture_zoom", { mode, turn: 1 }],
    ["meme_place", { mode, turn: 1, correct: true }],
    ["meme_place", { mode, turn: 2, correct: false }],
    ["meme_place", { mode, turn: 3, correct: true }],
    ["meme_place", { mode, turn: 4, correct: true }],
    ["meme_place", { mode, turn: 5, correct: true }],
    ["game_complete", { mode, score: 4, total: 5, perfect: false }],
    ["share", { content_type: mode, method: "copied" }],
  ]);
  // Reopening a finished day says so.
  container.remove();
  renderIn("en", <DailyGame />);
  expect(trackedEvents().at(-1)).toEqual(["game_open", { mode, status: "done" }]);
});

it("restores a day in progress", async () => {
  const first = renderIn("en", <DailyGame />);
  await place(0, true, first.container);
  first.unmount();
  const { container } = renderIn("en", <DailyGame />);
  expect(screen.getByText("Meme 2 of 5")).toBeTruthy();
  expect(container.querySelectorAll("[data-gap]")).toHaveLength(3);
});

it("announces each result to screen readers", async () => {
  const { container } = renderIn("en", <DailyGame />);
  const status = () =>
    screen
      .getAllByRole("status")
      .map((el) => el.textContent)
      .join("|");
  await place(0, true, container);
  expect(status()).toContain("✅ Correct!");
  await place(1, false, container);
  expect(status()).toContain("❌ Not quite.");
});

it("moves the picture with the arrow keys, with nothing focused", async () => {
  const { container } = renderIn("en", <DailyGame />);
  const year = anchorYearFor(DAY);
  await seePicture();
  await userEvent.keyboard("{ArrowLeft}");
  expect(placeButton().textContent).toBe(`Before ${year}`);
  await userEvent.keyboard("{ArrowRight}");
  expect(placeButton().textContent).toBe(`After ${year}`);
  await userEvent.keyboard("{Home}");
  expect(pictureGap(container)).toBe(0);
  await userEvent.keyboard("{End}");
  expect(pictureGap(container)).toBe(1);
});

it("swaps the arrow keys on right-to-left pages", async ({ onTestFinished }) => {
  document.documentElement.dir = "rtl";
  onTestFinished(() => {
    document.documentElement.removeAttribute("dir");
  });
  const { container } = renderIn("he", <DailyGame />);
  await userEvent.keyboard("{Home}");
  await userEvent.keyboard("{ArrowLeft}");
  expect(pictureGap(container)).toBe(1);
  await userEvent.keyboard("{ArrowRight}");
  expect(pictureGap(container)).toBe(0);
});

it("leaves the browser's own arrow shortcuts alone", async () => {
  const { container } = renderIn("en", <DailyGame />);
  await userEvent.keyboard("{Home}");
  await userEvent.keyboard("{Alt>}{ArrowRight}{/Alt}");
  expect(pictureGap(container)).toBe(0);
});

it("ignores the arrow keys while the answer is showing", async () => {
  const { container } = renderIn("en", <DailyGame />);
  await seePicture();
  await userEvent.click(placeButton());
  const before = pictureGap(container);
  await userEvent.keyboard("{ArrowLeft}");
  await userEvent.keyboard("{ArrowRight}");
  expect(pictureGap(container)).toBe(before);
  fireEvent.animationEnd(container.querySelector(".picture-swap")!);
});

it("shows where the meme really went while the picture glows", async () => {
  const { container } = renderIn("en", <DailyGame />);
  const year = dailyMemesFor(DAY)[0]!.year;
  const slot = correctSlot(currentLine(), year);
  await seePicture();
  await movePictureTo(container, slot === 0 ? 1 : 0);
  await userEvent.click(placeButton());
  // The answer sits beside the picture, and the choosing glow is gone.
  expect(container.querySelector(".swipe-gap-on")).toBeNull();
  expect(container.querySelector(".swipe-lit")).toBeNull();
  expect(container.querySelector(".card-bad")).not.toBeNull();
  fireEvent.animationEnd(container.querySelector(".picture-swap")!);
  expect(container.querySelector(".swipe-gap-on")).not.toBeNull();
});

it("never names the meme before it is placed", async () => {
  const { container } = renderIn("en", <DailyGame />);
  const meme = dailyMemesFor(DAY)[0]!;
  await seePicture();
  // The picture is the only clue: no title anywhere, not even for screen readers.
  expect(container.textContent).not.toContain(meme.title);
  const picture = container.querySelector<HTMLImageElement>(".picture-img")!;
  expect(picture.alt).toBe("");
  expect(screen.getByRole("button", { name: MESSAGES.en.common.pictureLabel })).toBeTruthy();
  expect(document.body.innerHTML).not.toContain(meme.title);
});

it("opens the picture full screen with a tap or Space, and closes it", async () => {
  renderIn("en", <DailyGame />);
  await seePicture();
  const zoomed = () => document.querySelector<HTMLDialogElement>("dialog.sheet-zoom")?.open;
  await userEvent.click(screen.getByRole("button", { name: MESSAGES.en.common.pictureLabel }));
  expect(zoomed()).toBe(true);
  await userEvent.click(screen.getByRole("button", { name: "Close" }));
  expect(zoomed()).toBe(false);
  await userEvent.keyboard(" ");
  expect(zoomed()).toBe(true);
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() => expect(zoomed()).toBe(false));
});

it("tells all about a meme once it's placed", async () => {
  const { container } = renderIn("en", <DailyGame />);
  const meme = dailyMemesFor(DAY)[0]!;
  await place(0, true, container);
  await userEvent.click(screen.getByRole("button", { name: "More about this meme" }));
  const details = await screen.findByRole("dialog", { name: "More about this meme" });
  expect(details.textContent).toContain(meme.title);
  expect(details.textContent).toContain(`Born in ${meme.year}`);
  expect(details.textContent).toContain(meme.about);
  const link = screen.getByRole("link", { name: /Read more on Know Your Meme/ });
  expect(link.getAttribute("href")).toBe(`https://knowyourmeme.com/memes/${meme.kym}`);
  await userEvent.click(screen.getByRole("button", { name: "Close" }));
  expect(screen.queryByRole("dialog")).toBeNull();

  // Its card on the line opens the same details.
  await userEvent.click(
    screen.getByRole("button", { name: `${meme.year} ${meme.title} (details)` }),
  );
  expect((await screen.findByRole("dialog")).textContent).toContain(meme.title);
});

it("still lets a meme be placed when its picture can't load", async () => {
  const { container } = renderIn("en", <DailyGame />);
  await seePicture();
  // A fresh meme whose picture fails, as a broken image link would.
  fireEvent.error(container.querySelector(".picture-img")!);
  expect(container.textContent).toContain("This meme couldn't load.");
  expect(placeButton()).toHaveProperty("disabled", false);
});

it("has no accessibility violations, in both languages and when done", async () => {
  const en = renderIn("en", <DailyGame />);
  await seePicture();
  await expectAccessible(en.container);
  for (let i = 0; i < 5; i++) {
    await place(i, i % 2 === 0, en.container);
  }
  await expectAccessible(en.container);
  en.unmount();
  const he = renderIn("he", <DailyGame />);
  await expectAccessible(he.container);
});
