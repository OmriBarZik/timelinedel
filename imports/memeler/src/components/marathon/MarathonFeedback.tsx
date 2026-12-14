"use client";

import { DailyFeedback } from "@/components/daily/DailyFeedback";
import { useI18n } from "@/i18n/I18nProvider";
import type { Meme } from "@/lib/catalog/memes";

/** How the last placement went, which meme it was, and the heart it cost if wrong. */
export function MarathonFeedback({ meme, correct }: { meme: Meme; correct: boolean }) {
  const { t } = useI18n();
  return (
    <>
      <DailyFeedback meme={meme} correct={correct} />
      {correct ? null : ` ${t.marathon.lostHeart}`}
    </>
  );
}
