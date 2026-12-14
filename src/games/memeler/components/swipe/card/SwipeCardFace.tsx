"use client";

import { clsx } from "clsx";
import { SwipeCardPicture } from "@/games/memeler/components/swipe/card/SwipeCardPicture";
import { useI18n } from "@/games/memeler/i18n/I18nProvider";
import type { LineItem } from "@/games/memeler/lib/line/timeline";

/** The class that colours a card: answered right or wrong, or the starting year. */
function cardVariant(item: LineItem): string {
  return item.meme
    ? { plain: "", good: "card-good", bad: "card-bad" }[item.variant ?? "plain"]
    : "card-anchor";
}

/** A card's face: a placed meme's picture, or the starting year. */
export function SwipeCardFace({ item, className }: { item: LineItem; className?: string }) {
  const { t } = useI18n();
  if (item.meme) {
    return (
      <SwipeCardPicture
        meme={item.meme}
        note={item.note}
        className={clsx(cardVariant(item), className)}
      />
    );
  }
  return (
    <div className={clsx("card swipe-card justify-center", cardVariant(item), className)}>
      <span className="text-2xl leading-none font-black tabular-nums lg:text-3xl">{item.year}</span>
      <span className="text-sm text-muted lg:text-base">{t.common.startingYear}</span>
      {item.note ? <span className="swipe-note text-xs font-semibold">{item.note}</span> : null}
    </div>
  );
}
