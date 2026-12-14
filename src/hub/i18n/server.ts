import { notFound } from "next/navigation";
import { lang as langParam } from "next/root-params";
import { HUB_MESSAGES } from "@/hub/i18n/messages";
import { hasLocale } from "@/shared/i18n/config";

/** The home page's language and messages, for Server Components. */
export async function getHubI18n() {
  const lang = await langParam();
  if (!hasLocale(lang)) {
    notFound();
  }
  return { lang, t: HUB_MESSAGES[lang] };
}
