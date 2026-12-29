"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { whenIdle } from "@/components/when-idle";
import { hero } from "@/content/site";

/**
 * The static image is the server-rendered default. The data-particles flag on
 * <html> hides it while particles load and run; removing the flag shows it.
 */
export function HeroPortrait() {
  const stageRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const flags = document.documentElement.dataset;
    const showImage = () => {
      delete flags.particles;
    };
    const stage = stageRef.current;
    const image = imageRef.current;
    if (!stage || !image || !("WebGL2RenderingContext" in window)) {
      showImage();
      return;
    }

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let cancelled = false;
    let dispose: (() => void) | undefined;

    const start = async () => {
      try {
        const { createParticlePortrait, sampleImage } =
          await import("./particle-portrait");
        await image.decode();
        const sampled = sampleImage(image);
        // A pause between the two heavy steps lets the page respond.
        await new Promise((resolve) => setTimeout(resolve));
        if (cancelled) return;
        dispose?.();
        dispose = createParticlePortrait({
          stage,
          image,
          sampled,
          still: motion.matches,
          onLost: showImage,
        });
        flags.particles = "on";
      } catch {
        if (!cancelled) showImage();
      }
    };

    const cancelStart = whenIdle(start);
    motion.addEventListener("change", start);
    return () => {
      cancelled = true;
      cancelStart();
      motion.removeEventListener("change", start);
      dispose?.();
    };
  }, []);

  return (
    <div ref={stageRef} className="pointer-events-none absolute inset-0">
      <Image
        ref={imageRef}
        src={hero.portrait.src}
        alt=""
        width={hero.portrait.width}
        height={hero.portrait.height}
        sizes="(max-width: 767px) 40vh, 68vh"
        loading="eager"
        className="portrait-image absolute bottom-0 left-1/2 h-[90%] w-auto max-w-none -translate-x-1/2 grayscale transition-opacity duration-700"
      />
    </div>
  );
}
