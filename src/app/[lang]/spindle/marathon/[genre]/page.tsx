import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MarathonGameClient } from "@/games/spindle/components/LazyScreens";
import { Header } from "@/games/spindle/components/site/Header";
import { getI18n } from "@/games/spindle/i18n/server";
import { type Genre, GENRES, isGenre } from "@/games/spindle/lib/catalog/genres";
import { genrePath } from "@/games/spindle/lib/games/marathonFree";

/** One page per genre (`/marathon/metal`), built ahead like every other page. */
export function generateStaticParams() {
  return GENRES.map((genre) => ({ genre }));
}

type Props = PageProps<"/[lang]/spindle/marathon/[genre]">;

async function genreOf(params: Props["params"]): Promise<Genre> {
  const { genre } = await params;
  if (!isGenre(genre)) {
    notFound();
  }
  return genre;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const genre = await genreOf(params);
  const { t } = await getI18n();
  return { title: t.meta.genreTitle(t.genres.names[genre]) };
}

/** A genre's Marathon: runs of that genre's songs only. */
export default async function GenreMarathonPage({ params }: Props) {
  const genre = await genreOf(params);
  const { t } = await getI18n();
  return (
    <>
      <Header title={t.genres.names[genre]} path={genrePath(genre)} />
      <MarathonGameClient genre={genre} />
    </>
  );
}
