import { SkillRows } from "@/components/skill-rows";
import { about } from "@/content/about";

export function About() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="py-24 md:py-36"
    >
      <div className="px-5 sm:px-8 lg:grid lg:grid-cols-[5fr_6fr] lg:items-center lg:gap-[5vw] lg:px-[8vw]">
        <div>
          <p data-reveal className="eyebrow mb-5">
            {about.eyebrow}
          </p>
          <h2
            id="about-heading"
            data-reveal
            className="heading-gradient text-display"
          >
            {about.heading}
          </h2>
        </div>
        <div
          data-reveal
          className="mt-10 rounded-3xl border border-border bg-surface p-7 sm:p-10 lg:mt-0 lg:p-12"
        >
          <p data-words className="text-lg leading-loose sm:text-xl sm:leading-loose">
            {about.body.flatMap(({ text, strong }, part) =>
              text.split(" ").map((word, index) => (
                <span
                  key={`${part}-${index}`}
                  className={strong ? "font-bold" : undefined}
                >
                  {word}{" "}
                </span>
              )),
            )}
          </p>
        </div>
      </div>
      <SkillRows />
    </section>
  );
}
