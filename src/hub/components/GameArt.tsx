import type { GameId } from "@/shared/site/games";

/** Each game's art, drawn by its own CSS (src/games/<game>/styles). */
export function GameArt({ game }: { game: GameId }) {
  switch (game) {
    case "spindle":
      return (
        <span className="hub-art record spin-slow" aria-hidden>
          <span className="record-label" />
        </span>
      );
    case "filmdle":
      return <span className="hub-art reel spin-slow" aria-hidden />;
    case "memeler":
      return <span className="hub-art grin" aria-hidden />;
  }
}
