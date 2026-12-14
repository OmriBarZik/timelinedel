import type { Metadata } from "next";
import { SortGameClient } from "@/games/spindle/components/LazyScreens";
import { Header } from "@/games/spindle/components/site/Header";
import { getI18n } from "@/games/spindle/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.meta.sortTitle };
}

export default async function SortPage() {
  const { t } = await getI18n();
  return (
    <>
      <Header title={t.sort.name} path="/sort" />
      <SortGameClient />
    </>
  );
}
