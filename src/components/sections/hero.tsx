import { primaryButton, secondaryButton } from "@/components/button-styles";
import { HeroPortrait } from "@/components/hero-portrait";
import { ArrowUpRight, BrandIcon } from "@/components/icons";
import { hero, site } from "@/content/site";
import { toptal, toptalUrl } from "@/content/toptal";

export function Hero() {
  return (
    <section
      id="home"
      aria-labelledby="home-heading"
      className="relative flex min-h-[calc(100svh-4rem)] flex-col items-center justify-end overflow-hidden px-5 pb-10 pt-16"
    >
      <HeroPortrait />
      <div data-hero-copy className="relative">
        <h1
          id="home-heading"
          data-hero-title
          className="heading-gradient text-center text-display [font-kerning:none]"
        >
          <span className="sr-only">{site.name} </span>
          {hero.title}
        </h1>
        <div className="mt-3 flex flex-col items-center gap-7 md:flex-row md:justify-between md:gap-6 md:px-2">
          <div className="intro-fade text-halo text-center md:text-left">
            <p className="text-xl sm:text-2xl lg:text-3xl">
              <span className="font-bold">{hero.subtitle.strong}</span>{" "}
              <span className="font-sans-italic font-light italic">
                {hero.subtitle.light}
              </span>
            </p>
            <a
              href={toptalUrl}
              target="_blank"
              rel="noopener"
              className="mt-2 inline-flex items-center gap-2 py-1 text-sm underline-offset-4 hover:underline sm:text-base"
            >
              <BrandIcon brand="toptal" className="h-4 w-auto" />
              {toptal.heroNote}
              <ArrowUpRight />
            </a>
          </div>
          <div className="intro-fade flex flex-wrap justify-center gap-3">
            <a href={hero.primaryCta.href} className={primaryButton}>
              {hero.primaryCta.label}
              <ArrowUpRight />
            </a>
            <a href={hero.secondaryCta.href} className={secondaryButton}>
              {hero.secondaryCta.label}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
