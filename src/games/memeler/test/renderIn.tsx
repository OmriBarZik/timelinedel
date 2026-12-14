import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { I18nProvider } from "@/games/memeler/i18n/I18nProvider";
import type { Locale } from "@/shared/i18n/config";

export function renderIn(lang: Locale, ui: ReactElement) {
  // The game's layout wraps every page in its theme (src/app/[lang]/memeler/layout.tsx).
  return render(
    <div className="theme-memeler contents">
      <I18nProvider lang={lang}>{ui}</I18nProvider>
    </div>,
  );
}
