import Link from "next/link";
import { LanguageSwitch } from "@/components/site/LanguageSwitch";
import { localePath } from "@/i18n/config";
import { getI18n } from "@/i18n/server";

/** `path` is the current page without its language prefix, for the language switch. */
export async function Header({ title, path }: { title?: string; path: string }) {
  const { lang } = await getI18n();
  return (
    <header className="mx-auto flex w-full max-w-page items-center justify-between gap-150 px-200 py-200 lg:max-w-wide">
      <Link
        href={localePath(lang, "/")}
        className="flex items-center gap-100 font-bold tracking-tight"
      >
        <span className="mini-grin grin" aria-hidden />
        Memeler
      </Link>
      <div className="flex items-center gap-100">
        {/* Hidden on phones to fit the switch; each page repeats it in its <h1>. */}
        {title ? <span className="hidden text-sm text-muted sm:inline">{title}</span> : null}
        <LanguageSwitch path={path} />
      </div>
    </header>
  );
}
