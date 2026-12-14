import memesData from "@/games/memeler/data/memes.json";
import type { Locale } from "@/shared/i18n/config";

export type Meme = {
  /** Stable meme id (its Know Your Meme slug when it was added), stored in saves. */
  id: string;
  /** The meme's name, as on Know Your Meme. */
  title: string;
  /** Hebrew name, shown on Hebrew pages when there is one. */
  titleHe?: string;
  /** The year the meme first appeared (Know Your Meme's "Year"). */
  year: number;
  /** The meme's Know Your Meme page: knowyourmeme.com/memes/{kym}. */
  kym: string;
  /** The meme itself, an image or a GIF, hot-linked from Know Your Meme's CDN. */
  picture: string;
  /** A sentence or two about the meme, from its Know Your Meme page (English). */
  about: string;
};

export const MEMES: Meme[] = memesData;

const MEME_BY_ID = new Map(MEMES.map((f) => [f.id, f]));

/** Finds a meme by its stable id. */
export function getMeme(id: string | undefined): Meme | undefined {
  return id === undefined ? undefined : MEME_BY_ID.get(id);
}

/** The name to show in a language. */
export function memeTitle(meme: Pick<Meme, "title" | "titleHe">, lang: Locale): string {
  return lang === "he" ? (meme.titleHe ?? meme.title) : meme.title;
}

/** A link to the meme's Know Your Meme page. */
export function memeUrl(meme: Pick<Meme, "kym">): string {
  return `https://knowyourmeme.com/memes/${meme.kym}`;
}
