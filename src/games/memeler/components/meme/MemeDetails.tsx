"use client";

import { MemeDetailsBody } from "@/games/memeler/components/meme/MemeDetailsBody";
import { Sheet } from "@/games/memeler/components/meme/Sheet";
import { useOpenMeme } from "@/games/memeler/hooks/game/useMemeDetails";
import { useI18n } from "@/games/memeler/i18n/I18nProvider";
import { closeMemeDetails } from "@/games/memeler/lib/display/memeDetails";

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
