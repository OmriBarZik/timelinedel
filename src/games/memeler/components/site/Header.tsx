import Link from "next/link";
import { LanguageSwitch } from "@/games/memeler/components/site/LanguageSwitch";
import { getI18n } from "@/games/memeler/i18n/server";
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
          href={gamePath("memeler", lang, "/")}
          className="flex items-center gap-100 font-bold tracking-tight"
        >
          <span className="mini-grin grin" aria-hidden />
          Memeler
        </Link>
      </div>
      <div className="flex items-center gap-100">
        {/* Hidden on phones to fit the switch; each page repeats it in its <h1>. */}
        {title ? <span className="hidden text-sm text-muted sm:inline">{title}</span> : null}
        <LanguageSwitch path={gameAppPath("memeler", path)} />
      </div>
    </header>
  );
}
