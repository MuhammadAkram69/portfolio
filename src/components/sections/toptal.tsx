import { primaryButton } from "@/components/button-styles";
import { ArrowUpRight } from "@/components/icons";
import { ToptalBadge } from "@/components/toptal-badge";
import { toptal, toptalUrl } from "@/content/toptal";

export function Toptal() {
  return (
    <section
      id="toptal"
      aria-labelledby="toptal-heading"
      className="overflow-hidden border-y border-border px-5 py-24 sm:px-8 md:py-32 lg:px-[8vw]"
    >
      <div className="grid items-center gap-20 md:grid-cols-[3fr_2fr] md:gap-10 lg:gap-[6vw]">
        <div className="relative z-10">
          <p data-reveal className="eyebrow flex items-center gap-4">
            <span aria-hidden="true" className="h-px w-8 bg-[#25a9ef]" />
            {toptal.eyebrow}
          </p>
          <h2 id="toptal-heading" className="mt-7">
            <span
              data-reveal
              className="heading-gradient block text-feature uppercase"
            >
              {toptal.heading}
            </span>{" "}
            <span
              data-reveal
              className="accent-serif mt-1 block text-feature-sub text-cream"
            >
              {toptal.subheading}
            </span>
          </h2>
          <p
            data-reveal
            className="mt-8 max-w-lg text-base font-light leading-relaxed text-muted sm:text-lg sm:leading-relaxed"
          >
            {toptal.body}
          </p>
          <div data-reveal className="mt-10">
            <a
              href={toptalUrl}
              target="_blank"
              rel="noopener"
              className={`${primaryButton} group/cta`}
            >
              {toptal.cta}
              <ArrowUpRight className="size-3.5 transition-transform duration-300 motion-safe:group-hover/cta:-translate-y-0.5 motion-safe:group-hover/cta:translate-x-0.5" />
            </a>
          </div>
        </div>
        <div
          data-reveal="scale"
          className="group/badge relative justify-self-center"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-32 bg-[radial-gradient(closest-side,rgb(41_107_255/0.2),rgb(41_107_255/0.06)_55%,transparent)] opacity-80 transition-opacity duration-700 group-hover/badge:opacity-100"
          />
          <div className="relative transition-transform duration-500 ease-out motion-safe:group-hover/badge:-translate-y-1.5">
            <div className="lg:scale-125">
              <ToptalBadge />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
