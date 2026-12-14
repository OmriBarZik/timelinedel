"use client";

import { clsx } from "clsx";
import { SwipeCardFace } from "@/games/memeler/components/swipe/card/SwipeCardFace";
import { SwipeRailSpot } from "@/games/memeler/components/swipe/SwipeRailSpot";
import type { LineItem } from "@/games/memeler/lib/line/timeline";

export function SwipeCard({ item, index, lit }: { item: LineItem; index: number; lit: boolean }) {
  return (
    <li className={clsx("swipe-item", lit && "swipe-lit")} data-item={index}>
      <SwipeCardFace item={item} />
      <SwipeRailSpot year={item.year} />
    </li>
  );
}
