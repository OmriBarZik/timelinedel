// Each move depends on the previous one, so the loops click one step at a time.
/* oxlint-disable no-await-in-loop */
import { fireEvent, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { MarathonGame } from "@/games/memeler/components/marathon/MarathonGame";
import { marathonAnchorYearFor, marathonMemesFor } from "@/games/memeler/lib/catalog/daily";
import { marathonRun } from "@/games/memeler/lib/games/marathonFree";
import { marathonCurrent, marathonLine } from "@/games/memeler/lib/games/marathonState";
import { gapToSlot, slotToGap, stackSizes } from "@/games/memeler/lib/line/stacks";
import { correctSlot, isSlotCorrect } from "@/games/memeler/lib/line/timeline";
import { expectAccessible } from "@/games/memeler/test/expectAccessible";
import { trackedEvents } from "@/games/memeler/test/fakes/fakeAnalytics";
import { fakeClipboard } from "@/games/memeler/test/fakes/fakeClipboard";
import { movePictureTo, seePicture } from "@/games/memeler/test/input/pictureControls";
import { renderIn } from "@/games/memeler/test/renderIn";
import { savedData } from "@/games/memeler/test/savedData";
import { setupGameTests } from "@/games/memeler/test/setupGameTests";

setupGameTests();

const DAY = "2026-11-01";

function placeButton() {
  return screen.getByRole("button", { name: /^Place it: / });
}

/** Place the current meme right or wrong, then let the picture's animation end. */
async function place(right: boolean, container: HTMLElement) {
  const { state } = marathonRun(savedData(), DAY)!;
  const meme = marathonCurrent(DAY, state)!;
  const line = marathonLine(state);
  // The picture moves between gaps, and same-year memes share one stack with no gap inside.
  const sizes = stackSizes(line);
  const good = slotToGap(sizes, correctSlot(line, meme.year));
  const bad = [0, sizes.length].find((g) => !isSlotCorrect(line, gapToSlot(sizes, g), meme.year))!;
  await seePicture();
  await movePictureTo(container, right ? good : bad);
  await userEvent.click(placeButton());
  fireEvent.animationEnd(container.querySelector(".picture-swap")!);
}

function hearts() {
  return screen.getByRole("img", { name: /hearts left$/ }).getAttribute("aria-label");
}

it("starts from the day's starting year with three hearts", async () => {
  const { container } = renderIn("en", <MarathonGame />);
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Marathon");
  expect(container.textContent).toContain(`Your line starts at ${marathonAnchorYearFor(DAY)}`);
  expect(hearts()).toBe("3 of 3 hearts left");
  expect(container.textContent).toContain("Score: 0");
  expect(screen.getByText("Meme 1")).toBeTruthy();
  // The meme can be placed once its picture is on screen.
  const unseen = screen.getByRole("button", { name: "Loading the meme…" });
  expect(unseen).toHaveProperty("disabled", true);
  await seePicture();
  expect(placeButton()).toHaveProperty("disabled", false);
});

it("plays until the third wrong answer, then shows and shares the score", async () => {
  const copied = fakeClipboard();
  const { container } = renderIn("en", <MarathonGame />);
  const memes = marathonMemesFor(DAY);
  const answers = [true, false, true, true, false];
  for (const [i, right] of answers.entries()) {
    await place(right, container);
    expect(container.textContent).toContain(right ? "✅ Correct!" : "❌ Not quite.");
    expect(container.textContent).toContain(`“${memes[i]!.title}” was born in ${memes[i]!.year}`);
  }
  expect(hearts()).toBe("1 of 3 hearts left");
  expect(container.textContent).toContain("You lost a heart.");
  expect(container.textContent).toContain("Score: 3");
  expect(screen.getByText("Meme 6")).toBeTruthy();

  await place(false, container);
  expect(hearts()).toBe("0 of 3 hearts left");
  expect(container.textContent).toContain("Out of hearts!");
  expect(container.textContent).toContain("3 memes placed right");
  expect(container.querySelector("[data-gap]")).toBeNull();
  expect(savedData().marathon.stats).toEqual({ played: 1, best: 3, totalHits: 3 });

  // Every meme of the run is a picture card on the line that opens its details.
  const line = screen.getByRole("group", { name: /^Your timeline/ });
  for (const meme of memes.slice(0, 6)) {
    expect(line.textContent).toContain(meme.title);
    const card = screen.getByRole("button", { name: `${meme.year} ${meme.title} (details)` });
    expect(card.querySelector("img")?.getAttribute("src")).toBe(meme.picture);
  }
  // Earlier / Later step through the cards fgriny.
  line.scrollLeft = 0;
  await userEvent.click(screen.getByRole("button", { name: "Later" }));
  await vi.waitFor(() => expect(line.scrollLeft).toBeGreaterThan(100));
  const after = line.scrollLeft;
  await userEvent.click(screen.getByRole("button", { name: "Earlier" }));
  await vi.waitFor(() => expect(line.scrollLeft).toBeLessThan(after));

  await userEvent.click(screen.getByRole("button", { name: "Share result" }));
  await vi.waitFor(() =>
    expect(copied).toEqual([
      `Memeler Marathon · 3 🐸\n🟩🟥🟩🟩🟥🟥\n${window.location.origin}/memeler/marathon`,
    ]),
  );
});

it("sends analytics events, without meme details", async () => {
  const { container } = renderIn("en", <MarathonGame />);
  for (const right of [true, false, false, false]) {
    await place(right, container);
  }
  const mode = "marathon";
  expect(trackedEvents()).toEqual([
    ["game_open", { mode, status: "new" }],
    ["meme_place", { mode, turn: 1, correct: true }],
    ["meme_place", { mode, turn: 2, correct: false }],
    ["meme_place", { mode, turn: 3, correct: false }],
    ["meme_place", { mode, turn: 4, correct: false }],
    ["game_complete", { mode, score: 1, free_play: false }],
  ]);
  container.remove();
  renderIn("en", <MarathonGame />);
  expect(trackedEvents().at(-1)).toEqual(["game_open", { mode, status: "done" }]);
});

it("plays again after the day's run, as free play that doesn't count", async () => {
  const copied = fakeClipboard();
  const { container } = renderIn("en", <MarathonGame />);
  for (const right of [false, false, false]) {
    await place(right, container);
  }
  const stats = savedData().marathon.stats;
  await userEvent.click(screen.getByRole("button", { name: "Play again" }));
  expect(container.textContent).toContain("Free play, just for fun");
  expect(hearts()).toBe("3 of 3 hearts left");
  expect(screen.getByText("Meme 1")).toBeTruthy();
  expect(savedData().marathon.free?.day).toBe(DAY);

  for (const right of [true, false, false, false]) {
    await place(right, container);
  }
  expect(container.textContent).toContain("1 meme placed right");
  expect(savedData().marathon.stats).toEqual(stats);
  expect(savedData().marathon.days[DAY]!.placements).toHaveLength(3);
  await userEvent.click(screen.getByRole("button", { name: "Challenge a friend" }));
  const seed = savedData().marathon.free!.seed;
  await vi.waitFor(() =>
    expect(copied).toEqual([
      `Memeler Marathon · Free play · 1 🐸\n🟩🟥🟥🟥\nSame memes. Can you beat my 1? 🎯\n${window.location.origin}/memeler/marathon?run=${seed}`,
    ]),
  );
  expect(trackedEvents()).toContainEqual(["play_again", { mode: "marathon" }]);
  expect(trackedEvents()).toContainEqual([
    "game_complete",
    { mode: "marathon", score: 1, free_play: true },
  ]);
  await expectAccessible(container);

  // Again and again: each run starts fresh.
  await userEvent.click(screen.getByRole("button", { name: "Play again" }));
  expect(hearts()).toBe("3 of 3 hearts left");
  expect(container.textContent).toContain("Score: 0");
});

it("opens a friend's challenge link: the same memes, from the seed alone", async () => {
  const seed = "friend1234";
  window.history.replaceState(null, "", `/en/marathon?run=${seed}`);
  const { container } = renderIn("en", <MarathonGame />);
  expect(container.textContent).toContain("Challenge: a friend sent you the memes they played");
  expect(savedData().marathon.free).toMatchObject({ seed, shared: true, placements: [] });
  // The link is used up, so a reload after "Play again" won't bring it back.
  expect(window.location.search).toBe("");
  expect(trackedEvents()).toContainEqual(["challenge_open", { mode: "marathon" }]);

  for (const right of [true, true, false, false, false]) {
    await place(right, container);
  }
  expect(container.textContent).toContain("2 memes placed right");
  await expectAccessible(container);
  // The day's own run is still waiting.
  expect(savedData().marathon.days[DAY]!.placements).toEqual([]);
  await userEvent.click(screen.getByRole("button", { name: "Play today's marathon" }));
  expect(container.textContent).toContain(`Your line starts at ${marathonAnchorYearFor(DAY)}`);
  expect(hearts()).toBe("3 of 3 hearts left");
});

it("restores a run in progress", async () => {
  const first = renderIn("en", <MarathonGame />);
  await place(false, first.container);
  first.unmount();
  const { container } = renderIn("en", <MarathonGame />);
  expect(hearts()).toBe("2 of 3 hearts left");
  expect(screen.getByText("Meme 2")).toBeTruthy();
  expect(container.querySelectorAll("[data-gap]")).toHaveLength(3);
});

it("offers a different meme when the picture can't load", async () => {
  const { container } = renderIn("en", <MarathonGame />);
  const [first, second] = marathonMemesFor(DAY);
  await seePicture();
  fireEvent.error(container.querySelector(".picture-img")!);
  expect(container.textContent).toContain("This meme couldn't load.");
  await userEvent.click(screen.getByRole("button", { name: "Give me a different meme" }));
  const state = savedData().marathon.days[DAY]!;
  expect(state.skipped).toEqual([first!.id]);
  expect(marathonCurrent(DAY, state)?.id).toBe(second!.id);
  expect(hearts()).toBe("3 of 3 hearts left");
  expect(trackedEvents().at(-1)).toEqual(["meme_skip", { mode: "marathon" }]);
});

it("has no accessibility violations, in both languages and when done", async () => {
  const en = renderIn("en", <MarathonGame />);
  await seePicture();
  await expectAccessible(en.container);
  for (const right of [true, false, false, false]) {
    await place(right, en.container);
  }
  await expectAccessible(en.container);
  en.unmount();
  const he = renderIn("he", <MarathonGame />);
  await expectAccessible(he.container);
});
