"use client";

import { useEffect, useRef, useState } from "react";
import {
  BALL_RADIUS,
  createField,
  createGame,
  LIVES,
  PADDLE,
  startPosition,
  type Game,
} from "@/components/brick-game";
import { squareSecondaryButton } from "@/components/button-styles";
import { layoutBricks } from "@/components/pixel-font";
import { game as copy } from "@/content/game";

type Phase = "idle" | "playing" | "paused" | "won" | "lost";

const { bricks, columns, lines } = layoutBricks(copy.bricks);
const field = createField(bricks, columns, lines);
const start = startPosition(field);
/** Faint marks under the bricks, so the letters stay readable once broken. */
const traces = field.bricks
  .map(({ x, y, size }) => `M${x} ${y}h${size}v${size}h${-size}z`)
  .join("");

const KEY_SPEED = 30;
/** Fingers move the paddle a little further than they travel. */
const TOUCH_GAIN = 1.25;
const TRAIL = [0.3, 0.2, 0.13, 0.08, 0.04];
const keyDirections: Record<string, number> = {
  ArrowLeft: -1,
  a: -1,
  ArrowRight: 1,
  d: 1,
};

const buttonLabels: Record<Phase, string> = {
  idle: copy.playLabel,
  playing: copy.pauseLabel,
  paused: copy.resumeLabel,
  won: copy.againLabel,
  lost: copy.againLabel,
};
const messages: Record<Phase, string> = {
  idle: "",
  playing: "",
  paused: copy.paused,
  won: copy.won,
  lost: copy.lost,
};

/** Runs only while playing; pauses itself when the visitor looks away. */
export function BrickBreaker() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [score, setScore] = useState({ left: bricks.length, lives: LIVES });
  const gameRef = useRef<Game>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const bricksRef = useRef<SVGGElement>(null);
  const trailRef = useRef<SVGGElement>(null);
  const ballRef = useRef<SVGCircleElement>(null);
  const paddleRef = useRef<SVGRectElement>(null);

  useEffect(() => {
    const game = gameRef.current;
    const svg = svgRef.current;
    if (phase !== "playing" || !game || !svg) return;

    const trail = Array.from(trailRef.current?.children ?? []);
    const path = trail.map(() => ({ ...game.ball }));
    const pressed = new Set<string>();
    const listeners = new AbortController();
    const { signal } = listeners;
    let drawn = { left: game.left, lives: game.lives };
    let last = performance.now();
    let touchX = 0;
    let frame = requestAnimationFrame(function tick(now) {
      const seconds = Math.min(Math.max(now - last, 0), 50) / 1000;
      last = now;
      let direction = 0;
      for (const key of pressed) direction += keyDirections[key];
      if (direction) {
        game.movePaddle(game.paddle + direction * KEY_SPEED * seconds);
      }
      game.advance(seconds);
      draw();
      if (!game.left) setPhase("won");
      else if (!game.lives) setPhase("lost");
      else frame = requestAnimationFrame(tick);
    });

    const place = (dot: Element | null, { x, y }: { x: number; y: number }) => {
      dot?.setAttribute("cx", x.toFixed(3));
      dot?.setAttribute("cy", y.toFixed(3));
    };
    const draw = () => {
      const lostBall = game.lives !== drawn.lives;
      path.unshift({ ...game.ball });
      path.pop();
      if (lostBall) path.fill({ ...game.ball });
      trail.forEach((dot, i) => place(dot, path[i]));
      place(ballRef.current, game.ball);
      paddleRef.current?.setAttribute(
        "x",
        (game.paddle - PADDLE.width / 2).toFixed(3),
      );
      if (game.left === drawn.left && !lostBall) return;
      drawn = { left: game.left, lives: game.lives };
      setScore(drawn);
      game.alive.forEach((alive, i) =>
        bricksRef.current?.children[i].toggleAttribute("data-broken", !alive),
      );
    };

    const toField = (clientX: number) => {
      const matrix = svg.getScreenCTM();
      return matrix ? (clientX - matrix.e) / matrix.a : game.paddle;
    };
    const pause = () => setPhase("paused");

    window.addEventListener(
      "pointermove",
      (event) => {
        const x = toField(event.clientX);
        if (event.pointerType === "mouse") {
          game.movePaddle(x);
        } else if (event.isPrimary && svg.contains(event.target as Node)) {
          game.movePaddle(game.paddle + (x - touchX) * TOUCH_GAIN);
          touchX = x;
        }
      },
      { signal },
    );
    svg.addEventListener(
      "pointerdown",
      (event) => {
        if (event.isPrimary) touchX = toField(event.clientX);
      },
      { signal },
    );
    window.addEventListener(
      "keydown",
      (event) => {
        if (event.ctrlKey || event.metaKey || event.altKey) return;
        if (event.key === "Escape") pause();
        const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
        if (!(key in keyDirections)) return;
        event.preventDefault();
        pressed.add(key);
      },
      { signal },
    );
    window.addEventListener(
      "keyup",
      ({ key }) => pressed.delete(key.length === 1 ? key.toLowerCase() : key),
      { signal },
    );
    window.addEventListener("blur", pause, { signal });
    document.addEventListener(
      "visibilitychange",
      () => {
        if (document.hidden) pause();
      },
      { signal },
    );
    // Play scrolls the field into view, so wait until it has been seen.
    let seen = false;
    const visibility = new IntersectionObserver(
      ([{ intersectionRatio }]) => {
        if (intersectionRatio >= 0.6) seen = true;
        else if (seen) pause();
      },
      { threshold: [0.6] },
    );
    visibility.observe(svg);

    return () => {
      cancelAnimationFrame(frame);
      visibility.disconnect();
      listeners.abort();
    };
  }, [phase]);

  const press = (button: HTMLButtonElement) => {
    if (phase === "playing") {
      setPhase("paused");
      return;
    }
    if (phase !== "paused") {
      gameRef.current = createGame(field);
      setScore({ left: bricks.length, lives: LIVES });
      for (const brick of bricksRef.current?.children ?? []) {
        brick.removeAttribute("data-broken");
      }
    }
    setPhase("playing");
    // Safari does not focus clicked buttons; Space should pause, not scroll.
    button.focus({ preventScroll: true });
    areaRef.current?.scrollIntoView({ block: "center" });
  };

  const playing = phase === "playing";
  const message = messages[phase];

  return (
    <div ref={areaRef} data-reveal className="mx-auto mt-12 max-w-132">
      <div className="relative select-none">
        <svg
          ref={svgRef}
          role="img"
          aria-label={copy.bricks.join(" ")}
          viewBox={`0 0 ${field.width} ${field.height}`}
          className={`max-h-[max(16rem,calc(100svh-13rem))] w-full fill-cream ${playing ? "touch-none" : ""}`}
        >
          <path d={traces} className="opacity-10" />
          <g
            ref={bricksRef}
            className={`transition-opacity duration-500 ${message ? "opacity-15" : ""}`}
          >
            {field.bricks.map(({ x, y, size }) => (
              <rect
                key={`${x}-${y}`}
                x={x}
                y={y}
                width={size}
                height={size}
                className="origin-center transition-[opacity,scale,rotate] duration-300 ease-out [transform-box:fill-box] data-broken:opacity-0 motion-safe:data-broken:rotate-45 motion-safe:data-broken:scale-[2.2] motion-reduce:transition-none"
              />
            ))}
          </g>
          <g
            ref={trailRef}
            className={`motion-reduce:hidden ${playing ? "" : "opacity-0"}`}
          >
            {TRAIL.map((opacity) => (
              <circle
                key={opacity}
                cx={start.ball.x}
                cy={start.ball.y}
                r={BALL_RADIUS * 0.85}
                opacity={opacity}
              />
            ))}
          </g>
          <circle
            ref={ballRef}
            cx={start.ball.x}
            cy={start.ball.y}
            r={BALL_RADIUS}
          />
          <rect
            ref={paddleRef}
            x={start.paddle - PADDLE.width / 2}
            y={field.paddleY}
            width={PADDLE.width}
            height={PADDLE.height}
            rx={PADDLE.height / 2}
          />
        </svg>
        <p
          role="status"
          className="heading-gradient pointer-events-none absolute inset-x-0 top-1/3 text-center text-4xl font-black tracking-tight sm:text-5xl"
        >
          {message}
        </p>
      </div>
      <div className="mt-4 flex min-h-12 items-center justify-between gap-4">
        {phase === "idle" ? (
          <p className="text-sm text-muted">{copy.hint}</p>
        ) : (
          <dl className="flex items-center gap-6 text-sm tabular-nums">
            <div className="flex gap-2">
              <dt className="text-muted">{copy.bricksLabel}</dt>
              <dd className="font-bold">{score.left}</dd>
            </div>
            <div className="flex items-center gap-2">
              <dt className="text-muted">{copy.livesLabel}</dt>
              <dd className="flex gap-1.5">
                <span className="sr-only">{score.lives}</span>
                {Array.from({ length: LIVES }, (_, i) => (
                  <span
                    key={i}
                    aria-hidden="true"
                    className={`size-2 rounded-full transition-colors ${i < score.lives ? "bg-cream" : "bg-white/20"}`}
                  />
                ))}
              </dd>
            </div>
          </dl>
        )}
        <button
          type="button"
          onClick={(event) => press(event.currentTarget)}
          className={`${squareSecondaryButton} shrink-0`}
        >
          {buttonLabels[phase]}
        </button>
      </div>
    </div>
  );
}
