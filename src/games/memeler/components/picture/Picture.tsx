"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import { PictureZoom } from "@/games/memeler/components/meme/PictureZoom";
import { PictureFrame } from "@/games/memeler/components/picture/PictureFrame";
import { PictureStatus } from "@/games/memeler/components/picture/PictureStatus";
import type { PictureSeen, PictureSwap } from "@/games/memeler/hooks/game/useGameScreen";
import { useKeyShortcut } from "@/games/memeler/hooks/game/useKeyShortcut";
import { usePreloadPicture } from "@/games/memeler/hooks/game/usePreloadPicture";
import { useI18n } from "@/games/memeler/i18n/I18nProvider";
import type { Meme } from "@/games/memeler/lib/catalog/memes";

type Props = {
  /** The meme to place. */
  meme: Meme | undefined;
  /** The meme after it, whose picture loads in the background. */
  next?: Meme;
  seen: PictureSeen;
  onSeen: (seen: PictureSeen) => void;
  label?: string;
  onSkip?: () => void;
  /** While set, the picture just placed glows and flies off, and nothing can be placed. */
  swap?: PictureSwap | null;
  onSwapEnd?: () => void;
  /** Called when the player opens the picture full screen. */
  onZoom?: () => void;
  /** Puts the picture inside something else (the swipe line). */
  around?: (picture: ReactNode) => ReactNode;
};

/** The meme to place: its picture (tap for full screen) and a status line under it. */
export function Picture({
  meme,
  next,
  seen,
  onSeen,
  label,
  onSkip,
  swap,
  onSwapEnd,
  onZoom,
  around,
}: Props) {
  const { t } = useI18n();
  const [zoom, setZoom] = useState(false);
  // While it glows, the picture is still the one just placed.
  const shown = swap?.meme ?? meme ?? null;
  const status = pictureStatus(shown, seen);
  // The meme after this one, and the one after the swap, load while the player thinks.
  usePreloadPicture(swap ? meme : next);

  const canZoom = Boolean(shown) && status === "loaded" && !swap;
  const openZoom = () => {
    setZoom(true);
    onZoom?.();
  };
  useKeyShortcut(" ", canZoom && !zoom, openZoom);

  const frame = (
    <PictureFrame
      meme={shown}
      status={status}
      swap={swap}
      onSwapEnd={onSwapEnd}
      onLoad={() => shown && !swap && onSeen({ id: shown.id, failed: false })}
      onError={() => shown && !swap && onSeen({ id: shown.id, failed: true })}
      onZoom={openZoom}
    />
  );

  return (
    <div className="flex flex-col items-center gap-100">
      {around ? around(frame) : frame}
      <PictureStatus status={status} label={label} onSkip={onSkip} />
      {shown ? (
        <PictureZoom
          src={shown.picture}
          alt={t.info.pictureAlt}
          open={zoom && canZoom}
          onClose={() => setZoom(false)}
        />
      ) : null}
    </div>
  );
}

/** What the picture shows: still loading, there, or missing. */
function pictureStatus(meme: Meme | null, seen: PictureSeen): "loading" | "loaded" | "failed" {
  if (!meme || seen?.id !== meme.id) {
    return "loading";
  }
  return seen.failed ? "failed" : "loaded";
}
