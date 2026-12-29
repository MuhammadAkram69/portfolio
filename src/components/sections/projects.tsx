import Image from "next/image";
import { primaryButton } from "@/components/button-styles";
import { ArrowUpRight } from "@/components/icons";
import { projects, projectsSection } from "@/content/projects";

export function Projects() {
  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="px-5 py-20 sm:px-8 md:py-28 lg:px-[4vw]"
    >
      <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
        <h2 id="projects-heading" data-reveal className="text-heading">
          <span className="heading-gradient inline-block uppercase">
            {projectsSection.heading.strong}
          </span>{" "}
          <span className="accent-serif">{projectsSection.heading.accent}</span>
        </h2>
        <div data-reveal className="max-w-md">
          <p className="font-light leading-relaxed">{projectsSection.intro}</p>
          <a
            href={projectsSection.cta.href}
            className={`${primaryButton} mt-6`}
          >
            {projectsSection.cta.label}
            <ArrowUpRight />
          </a>
        </div>
      </div>
      <ul className="mt-20 space-y-24 md:mt-28 md:space-y-36">
        {projects.map((project, index) => (
          <li
            key={project.name}
            className="group grid items-center gap-8 md:grid-cols-[6fr_5fr] md:gap-[7vw] md:even:grid-cols-[5fr_6fr]"
          >
            <div
              data-frame
              className="relative aspect-[8/5] overflow-hidden rounded-2xl md:group-even:order-last"
            >
              <div data-parallax className="absolute inset-0">
                <Image
                  src={project.image.src}
                  alt={project.image.alt}
                  fill
                  sizes="(min-width: 768px) 50vw, 95vw"
                  className="object-cover"
                />
              </div>
            </div>
            <div data-reveal>
              <p className="text-sm font-bold tracking-widest">
                {String(index + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-4 text-project uppercase">
                {project.title.map((parts, line) => (
                  <span key={line} className="block">
                    {parts.map(({ text, accent }) =>
                      accent ? (
                        <span key={text} className="accent-serif normal-case">
                          {text}{" "}
                        </span>
                      ) : (
                        <span key={text}>{text} </span>
                      ),
                    )}
                  </span>
                ))}
              </h3>
              <p className="mt-5 max-w-lg font-light leading-relaxed text-muted">
                {project.description}
              </p>
              <a
                href={project.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`${primaryButton} mt-8`}
              >
                {projectsSection.linkLabel}
                <span className="sr-only">: {project.name}</span>
                <ArrowUpRight />
              </a>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
