import type { Metadata } from "next";
import { MarathonGameClient } from "@/games/filmdle/components/LazyScreens";
import { Header } from "@/games/filmdle/components/site/Header";
import { getI18n } from "@/games/filmdle/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.meta.marathonTitle };
}

export default async function MarathonPage() {
  const { t } = await getI18n();
  return (
    <>
      <Header title={t.marathon.name} path="/marathon" />
      <MarathonGameClient />
    </>
  );
}
