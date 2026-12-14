"use client";

import { useI18n } from "@/games/memeler/i18n/I18nProvider";
import { type Meme, memeTitle } from "@/games/memeler/lib/catalog/memes";

/** How the last placement went, and which meme it was. */
export function DailyFeedback({ meme, correct }: { meme: Meme; correct: boolean }) {
  const { lang, t } = useI18n();
  return (
    <>
      {correct ? t.daily.correct : t.daily.wrong} {t.daily.reveal(memeTitle(meme, lang), meme.year)}
    </>
  );
}
