"use client";

import { clsx } from "clsx";
import type { ReactNode } from "react";
import { useI18n } from "@/games/memeler/i18n/I18nProvider";
import { openMemeDetails } from "@/games/memeler/lib/display/memeDetails";

/** The last placement's result, with a way into the meme's details (none before the first). */
export function DailyFeedbackBox({
  correct,
  memeId,
  children,
}: {
  correct: boolean;
  memeId: string | undefined;
  children: ReactNode;
}) {
  const { t } = useI18n();
  if (!memeId || !children) {
    return null;
  }
  return (
    <div
      className={clsx(
        "mx-auto w-full max-w-page rounded-control px-150 py-100 text-center text-sm",
        correct ? "bg-success/15 text-success-ink" : "bg-danger/15 text-danger-ink",
      )}
    >
      {children}{" "}
      <button
        type="button"
        className="font-bold whitespace-nowrap underline underline-offset-2"
        onClick={() => openMemeDetails(memeId)}
      >
        {t.info.more}
      </button>
    </div>
  );
}
