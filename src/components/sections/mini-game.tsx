import { BrickBreaker } from "@/components/brick-breaker";
import { game } from "@/content/game";

export function MiniGame() {
  return (
    <section
      id="mini-game"
      aria-labelledby="mini-game-heading"
      className="border-t border-border px-5 py-24 sm:px-8 md:py-32 lg:px-[16vw]"
    >
      <h2
        id="mini-game-heading"
        data-reveal
        className="w-fit border-b-2 border-foreground pb-1.5 text-sm font-semibold sm:text-base"
      >
        {game.heading}
      </h2>
      <BrickBreaker />
    </section>
  );
}
