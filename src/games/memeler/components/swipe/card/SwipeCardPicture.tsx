"use client";

import { clsx } from "clsx";
import { useI18n } from "@/games/memeler/i18n/I18nProvider";
import { type Meme, memeTitle } from "@/games/memeler/lib/catalog/memes";
import { openMemeDetails } from "@/games/memeler/lib/display/memeDetails";

/**
 * A placed meme on the line: its picture, with its year and title on top. It is a
 * button that opens the meme's details (its name is what it shows, plus "details").
 */
export function SwipeCardPicture({
  meme,
  note,
  className,
}: {
  meme: Meme;
  note?: string;
  className?: string;
}) {
  const { lang, t } = useI18n();
  const title = memeTitle(meme, lang);
  return (
    <button
      type="button"
      className={clsx("card swipe-card swipe-meme", className)}
      onClick={() => openMemeDetails(meme.id)}
    >
      {/* Hot-linked from Know Your Meme's CDN, which serves its own sizes: next/image can't help. */}
      {/* oxlint-disable-next-line nextjs/no-img-element */}
      <img
        src={meme.picture}
        alt=""
        loading="lazy"
        referrerPolicy="no-referrer"
        draggable={false}
        className="swipe-meme-img"
      />
      <span className="swipe-meme-year">{meme.year}</span>
      {note ? <span className="swipe-note text-xs font-semibold">{note}</span> : null}
      {/* Its own direction (dir="auto"), so a long English name is cut at its end even on
          a Hebrew page. */}
      <span dir="auto" className="swipe-meme-title line-clamp-3">
        {title}
      </span>
      <span className="sr-only">{t.common.cardDetails}</span>
    </button>
  );
}
