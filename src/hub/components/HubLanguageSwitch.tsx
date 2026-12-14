"use client";

import { clsx } from "clsx";
import Link from "next/link";
import {
  languageName,
  type Locale,
  LOCALE_COOKIE,
  localePath,
  LOCALES,
} from "@/shared/i18n/config";

/**
 * The home page's English / עברית toggle. Remembers the choice, for every game, so links
 * without a language prefix open in it. The games have their own switch, which also reports
 * the switch to analytics.
 */
export function HubLanguageSwitch({ lang, label }: { lang: Locale; label: string }) {
  return (
    <nav aria-label={label} className="flex rounded-full border border-line p-25 text-xs">
      {LOCALES.map((l) => (
        <Link
          key={l}
          href={localePath(l, "/")}
          lang={l}
          hrefLang={l}
          aria-current={l === lang ? "true" : undefined}
          onClick={() => {
            document.cookie = `${LOCALE_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax; secure`;
          }}
          className={clsx(
            "rounded-full px-100 py-50 transition",
            l === lang ? "bg-primary font-semibold text-on-primary" : "text-muted hover:text-ink",
          )}
        >
          {languageName(l)}
        </Link>
      ))}
    </nav>
  );
}
