import { screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { DailyGame } from "@/games/memeler/components/daily/DailyGame";
import { SwipeLine } from "@/games/memeler/components/swipe/SwipeLine";
import { PITCH } from "@/games/memeler/hooks/swipe/useSwipePitch";
import { MEMES } from "@/games/memeler/lib/catalog/memes";
import { createLiveSlot } from "@/games/memeler/lib/line/liveSlot";
import type { LineItem } from "@/games/memeler/lib/line/timeline";
import { expectAccessible } from "@/games/memeler/test/expectAccessible";
import { renderIn } from "@/games/memeler/test/renderIn";
import { setupGameTests } from "@/games/memeler/test/setupGameTests";

setupGameTests();

it("spaces its gaps as far apart as the code that scrolls it expects", () => {
  const { container } = renderIn("en", <DailyGame />);
  const left = (gap: number) =>
    container.querySelector(`[data-gap="${gap}"]`)!.getBoundingClientRect().left;
  expect(left(1) - left(0)).toBe(PITCH);
});

/** Two memes from the same year, between the starting year and a later meme. */
function sameYearLine(): LineItem[] {
  const [a, b] = MEMES.filter((s, _, all) => all.filter((o) => o.year === s.year).length > 1)
    .toSorted((x, y) => x.year - y.year)
    .slice(0, 2);
  const later = MEMES.find((s) => s.year > a!.year)!;
  return [
    { key: "anchor", year: a!.year - 5, meme: null },
    { key: a!.id, year: a!.year, meme: a! },
    { key: b!.id, year: b!.year, meme: b! },
    { key: later.id, year: later.year, meme: later },
  ];
}

it("stacks memes from the same year on one spot of the rail", async () => {
  const items = sameYearLine();
  const [, a, b] = items;
  const slots: number[] = [];
  const { container } = renderIn(
    "en",
    <SwipeLine items={items} slot={1} onSlot={(s) => slots.push(s)} live={createLiveSlot()} />,
  );
  // Three spots on the rail, one year each, and a gap only between stacks.
  expect(container.querySelectorAll("[data-item]")).toHaveLength(3);
  expect(container.querySelectorAll(".swipe-node")).toHaveLength(3);
  expect(container.querySelectorAll(".swipe-year")).toHaveLength(3);
  expect(container.querySelectorAll("[data-gap]")).toHaveLength(4);
  expect(container.querySelectorAll(".swipe-map-dot")).toHaveLength(3);
  // Both cards are in the stack; the one in front is the only one in reach.
  const stack = container.querySelector('[data-item="1"]')!;
  expect(stack.querySelectorAll(".swipe-card")).toHaveLength(2);
  const front = () => stack.querySelector(".swipe-stack-layer:not([inert])")!.textContent;
  expect(front()).toContain(b!.meme!.title);
  await userEvent.click(
    screen.getByRole("button", { name: `2/2 from ${a!.year}: show the next meme` }),
  );
  expect(front()).toContain(a!.meme!.title);
  screen.getByRole("button", { name: `1/2 from ${a!.year}: show the next meme` });
  await expectAccessible(container);

  // The game still hears card slots: past the stack is before the later meme (slot 3).
  await userEvent.click(screen.getByRole("button", { name: "Later" }));
  await userEvent.keyboard("{End}");
  expect(slots).toEqual([3, 4]);
});
