import { isGenre } from "@/games/spindle/lib/catalog/genres";

/** Where a link goes: a path and its query string (`?…`, or empty). */
export type LinkTarget = { pathname: string; search: string };

const MARATHON = /\/spindle\/marathon\/?$/;

/**
 * Genre links used to carry the genre in the query: `/spindle/marathon?genre=metal`, and a
 * friend's genre run, `?run=…&genre=metal`. Each genre now has its own page, so the proxy
 * sends those links there (`/spindle/marathon/metal?run=…`). Any other link: undefined.
 */
export function movedGenreLink(pathname: string, search: string): LinkTarget | undefined {
  if (!MARATHON.test(pathname)) {
    return undefined;
  }
  const params = new URLSearchParams(search);
  const genre = params.get("genre");
  if (!isGenre(genre)) {
    return undefined;
  }
  params.delete("genre");
  const query = params.toString();
  return {
    pathname: `${pathname.replace(/\/$/, "")}/${genre}`,
    search: query ? `?${query}` : "",
  };
}
