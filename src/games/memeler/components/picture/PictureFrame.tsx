"use client";

import { clsx } from "clsx";
import { useLayoutEffect, useRef } from "react";
import type { PictureSwap } from "@/games/memeler/hooks/game/useGameScreen";
import { useI18n } from "@/games/memeler/i18n/I18nProvider";
import type { Meme } from "@/games/memeler/lib/catalog/memes";
import { smoothScrollToCenter } from "@/games/memeler/lib/display/smoothScroll";
import { PictureFace } from "./PictureFace";

/**
 * The picture of the meme to place, as a button that opens it full screen. Its alt text
 * never names the meme: the picture is the whole clue.
 */
export function PictureFrame({
  meme,
  status,
  swap,
  onSwapEnd,
  onLoad,
  onError,
  onZoom,
}: {
  meme: Meme | null;
  status: "loading" | "loaded" | "failed";
  swap?: PictureSwap | null;
  onSwapEnd?: () => void;
  onLoad: () => void;
  onError: () => void;
  onZoom: () => void;
}) {
  const { t } = useI18n();

  // After a guess the player may be down at the "Place it" button: bring the picture
  // into view so they see it glow. A layout effect, so the glide starts at once.
  const boxRef = useRef<HTMLDivElement>(null);
  const swapping = Boolean(swap);
  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!swapping || !box) {
      return;
    }
    const r = box.getBoundingClientRect();
    if (r.top >= 0 && r.bottom <= window.innerHeight) {
      return;
    }
    return smoothScrollToCenter(box);
  }, [swapping]);

  return (
    <div ref={boxRef} className="picture-box">
      {/* One per meme, so each new picture eases in once the last one has flown off. */}
      <div
        key={meme?.id}
        className={clsx(
          "absolute inset-0",
          swap
            ? `picture-swap picture-swap-${swap.kind === "flash" ? "flash" : "last"}`
            : "picture-enter",
        )}
        onAnimationEnd={(e) => {
          if (e.target === e.currentTarget && swap) {
            onSwapEnd?.();
          }
        }}
      >
        <button
          type="button"
          className="picture-button"
          disabled={!meme || Boolean(swap) || status !== "loaded"}
          onClick={onZoom}
          aria-label={t.common.pictureLabel}
          aria-keyshortcuts="Space"
        >
          <PictureFace
            meme={meme}
            status={status}
            zoomable={!swap}
            onLoad={onLoad}
            onError={onError}
          />
        </button>
        {/* Green or red glow over the picture after a guess. */}
        <div
          aria-hidden
          className={clsx(
            "picture-glow pointer-events-none absolute inset-0 rounded-control",
            swap?.correct === true && "picture-glow-good",
            swap?.correct === false && "picture-glow-bad",
          )}
        />
      </div>
    </div>
  );
}
