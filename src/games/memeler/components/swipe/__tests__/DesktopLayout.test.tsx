import { screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { DailyGame } from "@/games/memeler/components/daily/DailyGame";
import { PITCH } from "@/games/memeler/hooks/swipe/useSwipePitch";
import { expectAccessible } from "@/games/memeler/test/expectAccessible";
import {
  gapUnderPicture,
  lineTrack,
  placeWithEnter,
  seePicture,
  pointOn,
  pictureGap,
  tapAt,
} from "@/games/memeler/test/input/pictureControls";
import { renderIn } from "@/games/memeler/test/renderIn";
import { setupGameTests } from "@/games/memeler/test/setupGameTests";

setupGameTests();

/** A laptop-sized window for this test; the others stay at phone width. */
async function desktop(onTestFinished: (fn: () => Promise<void>) => void) {
  await page.viewport(1280, 800);
  onTestFinished(() => page.viewport(390, 844));
}

/** The distance between two neighbouring gaps, as laid out now. */
function gapPitch(container: HTMLElement) {
  const left = (gap: number) =>
    container.querySelector(`[data-gap="${gap}"]`)!.getBoundingClientRect().left;
  return left(1) - left(0);
}

it("widens the line on a desktop and keeps the buttons in a column", async ({ onTestFinished }) => {
  await desktop(onTestFinished);
  const { container } = renderIn("en", <DailyGame />);
  // A gap plus a card at the desktop sizes (`--swipe-*` under `lg` in tokens.css).
  expect(gapPitch(container)).toBe(328);
  await seePicture();
  const place = screen.getByRole("button", { name: /^Place it: / });
  expect(lineTrack(container).clientWidth).toBeGreaterThan(1.5 * place.clientWidth);
  await expectAccessible(container);
});

it("keeps the picture on its gap with the bigger cards, and when the window resizes", async ({
  onTestFinished,
}) => {
  await desktop(onTestFinished);
  const { container } = renderIn("en", <DailyGame />);
  await placeWithEnter(container, 2);
  const track = lineTrack(container);
  const pitch = gapPitch(container);
  await userEvent.keyboard("{Home}");
  await userEvent.keyboard("{ArrowRight}");
  await expect.poll(() => gapUnderPicture(container)).toEqual({ gap: 1, centred: true });

  // A click one gap to the left of the picture, at the desktop's spacing.
  const [x, y] = pointOn(track, 0.5, 0.3);
  tapAt(track, [x - pitch, y], "mouse");
  await expect.poll(() => pictureGap(container)).toBe(0);
  await expect.poll(() => gapUnderPicture(container)).toEqual({ gap: 0, centred: true });
  await userEvent.keyboard("{ArrowRight}");
  await expect.poll(() => gapUnderPicture(container)).toEqual({ gap: 1, centred: true });

  // Back to a phone: smaller cards, and the picture stays on the same gap.
  await page.viewport(390, 844);
  await expect.poll(() => gapPitch(container)).toBe(PITCH);
  await expect.poll(() => gapUnderPicture(container)).toEqual({ gap: 1, centred: true });
  expect(pictureGap(container)).toBe(1);
});
