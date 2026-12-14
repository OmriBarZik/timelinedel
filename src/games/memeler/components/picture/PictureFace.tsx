"use client";

import { clsx } from "clsx";
import type { Meme } from "@/games/memeler/lib/catalog/memes";

/** Inside the picture's button: the image, a shimmer while it loads, or 🖼️ if it can't. */
export function PictureFace({
  meme,
  status,
  zoomable,
  onLoad,
  onError,
}: {
  meme: Meme | null;
  status: "loading" | "loaded" | "failed";
  /** Shows the full-screen hint in the corner. */
  zoomable: boolean;
  onLoad: () => void;
  onError: () => void;
}) {
  return (
    <>
      {status === "loading" ? <span aria-hidden className="picture-shimmer" /> : null}
      {status === "failed" ? (
        <span aria-hidden className="picture-missing">
          🖼️
        </span>
      ) : null}
      {meme ? (
        // Hot-linked from Know Your Meme's CDN, which serves its own sizes: next/image can't help.
        // A new element per meme, so `onLoad` always fires for it, even from the cache.
        // oxlint-disable-next-line nextjs/no-img-element
        <img
          key={meme.id}
          src={meme.picture}
          alt=""
          referrerPolicy="no-referrer"
          decoding="async"
          draggable={false}
          className={clsx("picture-img", status === "loaded" && "picture-img-on")}
          onLoad={onLoad}
          onError={onError}
        />
      ) : null}
      {status === "loaded" && zoomable ? (
        <span aria-hidden className="picture-zoom-hint">
          ⤢
        </span>
      ) : null}
    </>
  );
}
