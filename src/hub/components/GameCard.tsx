import { clsx } from "clsx";
import Link from "next/link";
import { GameArt } from "@/hub/components/GameArt";
import type { GameId } from "@/shared/site/games";

/** A game on the home page: its name, what you place, and a link into it. */
export function GameCard({
  game,
  href,
  name,
  kind,
  desc,
  play,
}: {
  game: GameId;
  href: string;
  name: string;
  kind: string;
  desc: string;
  play: string;
}) {
  return (
    <Link href={href} className={clsx("hub-card", `hub-card-${game}`)}>
      <GameArt game={game} />
      <span className="hub-kind font-mono">{kind}</span>
      <span className="text-3xl font-black tracking-tight">{name}</span>
      <span className="hub-desc text-sm lg:text-base">{desc}</span>
      <span className="hub-play text-sm" aria-hidden>
        {play} →
      </span>
    </Link>
  );
}
