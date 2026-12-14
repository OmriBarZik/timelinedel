import { type NextRequest, NextResponse } from "next/server";
import { movedGenreLink } from "@/games/spindle/lib/games/oldGenreLinks";
import {
  FALLBACK_LOCALE,
  hasLocale,
  LOCALE_COOKIE,
  localePath,
  matchAcceptLanguage,
  splitLocale,
} from "@/shared/i18n/config";

/**
 * Every page lives under a language prefix (`/en/...` or `/he/...`). A URL without one
 * (`/`, or a shared link such as `/spindle/marathon?run=…`) is sent to the language the
 * player picked before (cookie), else the browser's language, else English. An old Spindle
 * genre link (`?genre=metal`) is sent to its genre's page on the way.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const [lang] = splitLocale(pathname);
  const moved = movedGenreLink(pathname, search);
  if (moved && lang) {
    const url = request.nextUrl.clone();
    url.pathname = moved.pathname;
    url.search = moved.search;
    return NextResponse.redirect(url);
  }
  if (lang) {
    return NextResponse.next();
  }

  const cookie = request.cookies.get(LOCALE_COOKIE)?.value;
  const preferred = hasLocale(cookie)
    ? cookie
    : (matchAcceptLanguage(request.headers.get("accept-language")) ?? FALLBACK_LOCALE);

  const url = request.nextUrl.clone();
  url.pathname = localePath(preferred, moved?.pathname ?? pathname);
  url.search = moved?.search ?? search;
  const res = NextResponse.redirect(url);
  res.headers.set("Vary", "Cookie, Accept-Language");
  return res;
}

export const config = {
  // Pages only: skip Next internals and files with an extension (favicon, images, …).
  matcher: ["/((?!_next/|icon$|.*\\.[\\w]+$).*)"],
};
