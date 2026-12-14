import Link from "next/link";
import { LanguageSwitch } from "@/games/filmdle/components/site/LanguageSwitch";
import { getI18n } from "@/games/filmdle/i18n/server";
import { HubLink } from "@/shared/components/HubLink";
import { localePath } from "@/shared/i18n/config";
import { gameAppPath, gamePath } from "@/shared/site/games";

/** `path` is the current page inside the game (`/marathon`), for the language switch. */
export async function Header({ title, path }: { title?: string; path: string }) {
  const { lang, t } = await getI18n();
  return (
    <header className="mx-auto flex w-full max-w-page items-center justify-between gap-150 px-200 py-200 lg:max-w-wide">
      <div className="flex items-center gap-100">
        <HubLink href={localePath(lang, "/")} label={t.common.allGames} />
        <Link
          href={gamePath("filmdle", lang, "/")}
          className="flex items-center gap-100 font-bold tracking-tight"
        >
          <span className="mini-reel reel" aria-hidden />
          Filmdle
        </Link>
      </div>
      <div className="flex items-center gap-100">
        {/* Hidden on phones to fit the switch and settings; each page repeats it in its <h1>. */}
        {title ? <span className="hidden text-sm text-muted sm:inline">{title}</span> : null}
        <LanguageSwitch path={gameAppPath("filmdle", path)} />
        {path === "/settings" ? null : (
          <Link
            href={gamePath("filmdle", lang, "/settings")}
            aria-label={t.settings.name}
            title={t.settings.name}
            className="flex size-400 items-center justify-center rounded-full border border-line text-muted transition hover:text-ink"
          >
            <svg
              viewBox="0 0 24 24"
              className="size-200"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1.08-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1.08 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </Link>
        )}
      </div>
    </header>
  );
}
