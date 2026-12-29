"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { loader } from "@/content/site";

gsap.registerPlugin(useGSAP);

const [firstName, lastName] = loader.name.split(" ");

/**
 * Intro: a dot and bar drop in, the bar throws out the name, the name turns
 * into the title, and the title slides to its place in the hero. The hero then
 * fades in the rest and gathers the particles once data-loader is removed.
 */
export function Loader() {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    (_context, contextSafe) => {
      const root = rootRef.current;
      const html = document.documentElement;
      if (!root || !html.dataset.loader || !contextSafe) return;
      html.dataset.loader = "playing";

      const all = (selector: string) =>
        gsap.utils.toArray<HTMLElement>(selector, root);
      const pivot = all("[data-pivot]")[0].getBoundingClientRect();
      const pivotX = pivot.left + pivot.width / 2;
      const em = parseFloat(getComputedStyle(all("[data-name]")[0]).fontSize);
      const titleLetters = all("[data-title-letter]");

      // Letters start bunched at the tip of the tilted bar.
      const throwOut = (side: -1 | 1) => ({
        from: {
          autoAlpha: 0,
          scale: 0.4,
          x: (_: number, el: HTMLElement) => {
            const rect = el.getBoundingClientRect();
            return pivotX + side * em * 0.6 - (rect.left + rect.width / 2);
          },
          y: -em * 0.7,
          rotation: () => side * gsap.utils.random(40, 110),
        },
        to: {
          autoAlpha: 1,
          scale: 1,
          x: 0,
          y: 0,
          rotation: 0,
          duration: 0.75,
          ease: "back.out(1.3)",
          stagger: { each: 0.06, from: side < 0 ? "end" : "start" } as const,
        },
      });
      const left = throwOut(-1);
      const right = throwOut(1);

      const titleOffset = () => {
        const target = document
          .querySelector("[data-hero-title]")
          ?.getBoundingClientRect();
        const first = titleLetters[0].getBoundingClientRect();
        const last = titleLetters[titleLetters.length - 1];
        const width = last.getBoundingClientRect().right - first.left;
        return target
          ? {
              x: target.left + (target.width - width) / 2 - first.left,
              y: target.top - first.top,
            }
          : { x: 0, y: 0 };
      };

      const close = () => {
        delete html.dataset.loader;
      };

      const timeline = gsap
        .timeline({ onComplete: close })
        // Dot lands, squashes and hops once.
        .set("[data-dot]", { autoAlpha: 1 })
        .fromTo(
          "[data-dot]",
          { y: "-65vh" },
          { y: 0, duration: 0.5, ease: "power2.in" },
        )
        .to("[data-dot]", { scaleX: 1.35, scaleY: 0.6, duration: 0.07 })
        .to("[data-dot]", {
          scaleX: 1,
          scaleY: 1,
          y: -em * 0.35,
          duration: 0.18,
          ease: "power2.out",
        })
        .to("[data-dot]", { y: 0, duration: 0.16, ease: "power2.in" })
        // Bar lands on it.
        .set("[data-bar]", { autoAlpha: 1 })
        .fromTo(
          "[data-bar]",
          { y: "-75vh" },
          { y: 0, duration: 0.4, ease: "power2.in" },
        )
        .to("[data-dot]", { scaleX: 1.3, scaleY: 0.65, duration: 0.06 })
        .to("[data-dot]", { scaleX: 1, scaleY: 1, duration: 0.2 })
        // Tips left, then right, throwing out a name each time.
        .to(
          "[data-bar]",
          { rotation: -62, duration: 0.35, ease: "power3.in" },
          "+=0.1",
        )
        .addLabel("first")
        .fromTo("[data-first] span", left.from, left.to, "first")
        .fromTo(
          "[data-glow]",
          { opacity: 0.5 },
          { opacity: 1, duration: 0.15, repeat: 1, yoyo: true },
          "first",
        )
        .to(
          "[data-bar]",
          { rotation: 62, duration: 0.45, ease: "power3.in" },
          "first+=0.55",
        )
        .addLabel("last")
        .fromTo("[data-last] span", right.from, right.to, "last")
        .to(
          "[data-glow]",
          { opacity: 1, duration: 0.15, repeat: 1, yoyo: true },
          "last",
        )
        .to(
          "[data-bar]",
          { rotation: 0, scaleY: 0, duration: 0.35, ease: "power2.inOut" },
          "last+=0.6",
        )
        .to(
          "[data-dot]",
          { scale: 0, autoAlpha: 0, duration: 0.25, ease: "back.in" },
          "last+=0.85",
        )
        // The name turns into the title, letter by letter.
        .addLabel("title", "+=0.45")
        .to(
          "[data-name] span[data-letter]",
          {
            autoAlpha: 0,
            y: -em * 0.35,
            duration: 0.25,
            stagger: 0.045,
            ease: "power2.in",
          },
          "title",
        )
        .fromTo(
          titleLetters,
          { autoAlpha: 0, y: "0.35em" },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.45,
            stagger: 0.08,
            ease: "power3.out",
          },
          "title+=0.15",
        )
        // The title slides to where the hero shows it.
        .to(
          "[data-title]",
          {
            x: () => titleOffset().x,
            y: () => titleOffset().y,
            duration: 1.1,
            ease: "power3.inOut",
          },
          "+=0.3",
        )
        .to("[data-glow]", { opacity: 0, duration: 0.8 }, "<")
        .to("[data-hint]", { opacity: 0, duration: 0.4 }, "<");

      if (html.dataset.intro === "short") {
        gsap.set("[data-name]", { display: "none" });
        timeline.play("title");
      }

      const skip = contextSafe(() => {
        timeline.pause();
        html.dataset.skip = "true";
        gsap.to(root, { autoAlpha: 0, duration: 0.25, onComplete: close });
      });
      const listeners = new AbortController();
      const options = { once: true, signal: listeners.signal };
      window.addEventListener("pointerdown", skip, options);
      window.addEventListener("keydown", skip, options);
      return () => listeners.abort();
    },
    { scope: rootRef },
  );

  const letters = (word: string) =>
    Array.from(word, (letter, index) => (
      <span
        key={index}
        data-letter
        className="heading-gradient invisible -mr-[0.06em] inline-block"
      >
        {letter}
      </span>
    ));

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="loader fixed inset-0 z-50 items-center justify-center overflow-hidden bg-background"
    >
      <div
        data-glow
        className="absolute inset-0 bg-[radial-gradient(circle_at_center,#26262b,transparent_55%)] opacity-50"
      />
      <p
        data-name
        className="relative flex whitespace-nowrap text-[clamp(1.5rem,8.2vw,9rem)] font-black leading-[0.95] tracking-[-0.05em]"
      >
        <span data-first>{letters(firstName)}</span>
        <span data-pivot className="relative w-[0.42em]">
          <span
            data-bar
            className="invisible absolute bottom-[0.3em] left-1/2 -ml-[0.09em] h-[0.72em] w-[0.18em] origin-bottom bg-linear-to-b from-foreground to-heading-end"
          />
          <span
            data-dot
            className="invisible absolute bottom-0 left-1/2 -ml-[0.13em] size-[0.26em] origin-bottom rounded-full bg-foreground"
          />
        </span>
        <span data-last>{letters(lastName)}</span>
      </p>
      <p
        data-title
        className="absolute whitespace-nowrap text-display [font-kerning:none]"
      >
        {Array.from(loader.title, (letter, index) => (
          <span
            key={index}
            data-title-letter
            className="heading-gradient invisible -mr-[0.06em] inline-block last:mr-0"
          >
            {letter}
          </span>
        ))}
      </p>
      <p data-hint className="absolute bottom-8 text-sm text-muted">
        {loader.skipHint}
      </p>
    </div>
  );
}
