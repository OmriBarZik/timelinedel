import { expect, it } from "vitest";
import { movedGenreLink } from "@/games/spindle/lib/games/oldGenreLinks";

const MOVED = [
  {
    name: "a genre link",
    pathname: "/en/spindle/marathon",
    search: "?genre=metal",
    to: { pathname: "/en/spindle/marathon/metal", search: "" },
  },
  {
    name: "a genre link without a language",
    pathname: "/spindle/marathon/",
    search: "?genre=jazz",
    to: { pathname: "/spindle/marathon/jazz", search: "" },
  },
  {
    name: "a friend's genre run",
    pathname: "/he/spindle/marathon",
    search: "?run=abc123xyz0&songs=he&genre=disney",
    to: { pathname: "/he/spindle/marathon/disney", search: "?run=abc123xyz0&songs=he" },
  },
];

it.for(MOVED)("movedGenreLink: sends $name to the genre's page", ({ pathname, search, to }) => {
  expect(movedGenreLink(pathname, search)).toEqual(to);
});

const KEPT = [
  { name: "the plain Marathon", pathname: "/en/spindle/marathon", search: "" },
  {
    name: "a challenge with no genre",
    pathname: "/en/spindle/marathon",
    search: "?run=abc123xyz0",
  },
  { name: "an unknown genre", pathname: "/en/spindle/marathon", search: "?genre=polka" },
  { name: "a genre's page", pathname: "/en/spindle/marathon/metal", search: "" },
  { name: "another game", pathname: "/en/filmdle/marathon", search: "?genre=metal" },
];

it.for(KEPT)("movedGenreLink: leaves $name alone", ({ pathname, search }) => {
  expect(movedGenreLink(pathname, search)).toBeUndefined();
});
