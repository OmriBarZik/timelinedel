"use client";

import { MemeDetailsBody } from "@/components/meme/MemeDetailsBody";
import { Sheet } from "@/components/meme/Sheet";
import { useOpenMeme } from "@/hooks/game/useMemeDetails";
import { useI18n } from "@/i18n/I18nProvider";
import { closeMemeDetails } from "@/lib/display/memeDetails";

/** A placed meme's details, opened from its card on the line or from the feedback. */
export function MemeDetails() {
  const { t } = useI18n();
  const meme = useOpenMeme();
  return (
    <Sheet open={Boolean(meme)} onClose={closeMemeDetails} label={t.info.more}>
      {meme ? <MemeDetailsBody key={meme.id} meme={meme} /> : null}
    </Sheet>
  );
}
