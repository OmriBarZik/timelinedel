"use client";

import { FilmDetailsBody } from "@/games/filmdle/components/film/FilmDetailsBody";
import { Sheet } from "@/games/filmdle/components/film/Sheet";
import { useOpenFilm } from "@/games/filmdle/hooks/game/useFilmDetails";
import { useI18n } from "@/games/filmdle/i18n/I18nProvider";
import { closeFilmDetails } from "@/games/filmdle/lib/display/filmDetails";

/** A placed film's details, opened from its card on the line or from the feedback. */
export function FilmDetails() {
  const { t } = useI18n();
  const film = useOpenFilm();
  return (
    <Sheet open={Boolean(film)} onClose={closeFilmDetails} label={t.info.more}>
      {film ? <FilmDetailsBody key={film.id} film={film} /> : null}
    </Sheet>
  );
}
