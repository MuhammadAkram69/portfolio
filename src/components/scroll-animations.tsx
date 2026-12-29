"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { whenIdle } from "@/components/when-idle";

/**
 * Animates elements marked with data attributes:
 * - data-reveal: rises and fades in once ("scale" also grows to full size)
 * - data-words: child words light up scrolling down, and dim scrolling up
 * - data-frame: opens from a smaller window; its data-parallax child drifts
 * - data-hero-copy: lifts and fades as the hero scrolls away
 *
 * Everything is visible without JavaScript and with reduced motion.
 */
export function ScrollAnimations() {
  useEffect(() => {
    const media = gsap.matchMedia();
    let cancelled = false;
    // Loaded after startup: nothing here is needed for the first screen.
    const setUp = async () => {
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      media.add("(prefers-reduced-motion: no-preference)", () => {
        // Leave anything already on screen alone, so it never blinks out.
        const reveals = gsap.utils
          .toArray<HTMLElement>("[data-reveal]")
          .filter((el) => el.getBoundingClientRect().top > window.innerHeight);
        // Opacity only: hidden visibility would block keyboard focus.
        if (reveals.length) {
          gsap.set(reveals, {
            opacity: 0,
            y: 50,
            scale: (_, el: HTMLElement) =>
              el.dataset.reveal === "scale" ? 0.88 : 1,
          });
        }
        ScrollTrigger.batch(reveals, {
          start: "top 90%",
          once: true,
          onEnter: (batch) => {
            // After a jump, blocks that were skipped must not hold up the queue.
            const skipped = (el: Element) =>
              el.getBoundingClientRect().bottom < 0;
            const passed = batch.filter(skipped);
            const visible = batch.filter((el) => !passed.includes(el));
            if (passed.length)
              gsap.set(passed, { clearProps: "transform,opacity" });
            if (!visible.length) return;
            gsap.to(visible, {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.9,
              ease: "power3.out",
              stagger: 0.08,
              clearProps: "transform,opacity",
            });
          },
        });

        gsap.utils.toArray<HTMLElement>("[data-words]").forEach((text) => {
          gsap.fromTo(
            text.children,
            { opacity: 0.2 },
            {
              opacity: 1,
              ease: "none",
              stagger: 0.5,
              scrollTrigger: {
                trigger: text,
                start: "top 82%",
                end: "bottom 58%",
                scrub: 0.4,
              },
            },
          );
        });

        gsap.utils.toArray<HTMLElement>("[data-frame]").forEach((frame) => {
          gsap.fromTo(
            frame,
            { clipPath: "inset(14% 14% 14% 14% round 1rem)" },
            {
              clipPath: "inset(0% 0% 0% 0% round 1rem)",
              ease: "none",
              scrollTrigger: {
                trigger: frame,
                start: "top 95%",
                end: "top 45%",
                scrub: 0.4,
              },
            },
          );
          gsap.fromTo(
            frame.querySelector("[data-parallax]"),
            { yPercent: -4 },
            {
              yPercent: 4,
              ease: "none",
              scrollTrigger: { trigger: frame, scrub: true },
            },
          );
        });

        gsap.to("[data-hero-copy]", {
          y: -120,
          opacity: 0,
          ease: "none",
          scrollTrigger: {
            trigger: "#home",
            start: "top top+=64",
            end: "bottom 35%",
            scrub: true,
          },
        });

        // The accordion changes the page height, which moves later triggers.
        let height = document.body.offsetHeight;
        const refresh = gsap
          .delayedCall(0.2, () => ScrollTrigger.refresh())
          .pause();
        const observer = new ResizeObserver(() => {
          if (document.body.offsetHeight === height) return;
          height = document.body.offsetHeight;
          refresh.restart(true);
        });
        observer.observe(document.body);
        return () => observer.disconnect();
      });
    };
    const cancel = whenIdle(setUp);
    return () => {
      cancelled = true;
      cancel();
      media.revert();
    };
  }, []);

  return null;
}
