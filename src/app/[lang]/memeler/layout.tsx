import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { lang as langParam } from "next/root-params";
import { I18nProvider } from "@/games/memeler/i18n/I18nProvider";
import { MESSAGES } from "@/games/memeler/i18n/messages";
import { hasLocale, LOCALES } from "@/shared/i18n/config";
import { gamePath } from "@/shared/site/games";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await langParam();
  if (!hasLocale(lang)) {
    return {};
  }
  const t = MESSAGES[lang];
  return {
    title: t.meta.title,
    description: t.meta.description,
    alternates: {
      languages: Object.fromEntries(LOCALES.map((l) => [l, gamePath("memeler", l, "/")])),
    },
  };
}

/**
 * Everything under `/{lang}/memeler`: Memeler's messages, and its theme. `.theme-memeler` scopes the
 * game's own sizes and layout (src/games/memeler/styles); `contents` keeps the page's header,
 * main and footer laid out as children of <body>.
 */
export default async function MemelerLayout({ children }: LayoutProps<"/[lang]/memeler">) {
  const lang = await langParam();
  if (!hasLocale(lang)) {
    notFound();
  }
  return (
    <div className="theme-memeler contents">
      <I18nProvider lang={lang}>{children}</I18nProvider>
    </div>
  );
}
