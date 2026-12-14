import { MEMES } from "@/games/memeler/lib/catalog/memes";

/** A 2×3 grey GIF: loads at once, with no network. */
const PICTURE =
  "data:image/gif;base64,R0lGODlhAgADAIAAAICAgP///yH5BAAAAAAALAAAAAACAAMAAAIChF8AOw==";

/**
 * Points every meme's picture at a local image, so tests never reach Know Your Meme and every
 * picture loads. The catalogue's objects are the app's own, so the screens see it.
 */
export function installFakePictures(): void {
  for (const meme of MEMES) {
    meme.picture = PICTURE;
  }
}
