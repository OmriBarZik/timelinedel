import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { lang as langParam } from "next/root-params";
import { I18nProvider } from "@/games/spindle/i18n/I18nProvider";
import { MESSAGES } from "@/games/spindle/i18n/messages";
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
      languages: Object.fromEntries(LOCALES.map((l) => [l, gamePath("spindle", l, "/")])),
    },
  };
}

/**
 * Everything under `/{lang}/spindle`: Spindle's messages, and its theme. `.theme-spindle` scopes the
 * game's own sizes and layout (src/games/spindle/styles); `contents` keeps the page's header,
 * main and footer laid out as children of <body>.
 */
export default async function SpindleLayout({ children }: LayoutProps<"/[lang]/spindle">) {
  const lang = await langParam();
  if (!hasLocale(lang)) {
    notFound();
  }
  return (
    <div className="theme-spindle contents">
      <I18nProvider lang={lang}>{children}</I18nProvider>
    </div>
  );
}
