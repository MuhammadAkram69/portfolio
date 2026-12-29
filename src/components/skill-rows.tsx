import type { CSSProperties } from "react";
import { about, skillRows } from "@/content/about";

/** Enough repeats to fill very wide screens while a row loops. */
const COPIES = 3;
const SECONDS_PER_SKILL = 4.5;

/** Rows alternate: first moves right, second left, and so on. */
export function SkillRows() {
  return (
    <div data-reveal className="mt-20 md:mt-28">
      <div className="flex items-center gap-6 px-5 sm:px-8 lg:px-[4vw]">
        <h3 className="eyebrow">{about.skillsLabel}</h3>
        <div aria-hidden="true" className="h-px flex-1 bg-border" />
      </div>
      <div className="mt-8 space-y-4">
        {skillRows.map((skills, row) => (
          <div
            key={skills[0]}
            style={
              {
                "--marquee-time": `${skills.length * SECONDS_PER_SKILL}s`,
              } as CSSProperties
            }
            className={`marquee flex overflow-hidden motion-reduce:justify-center motion-reduce:px-5 ${row % 2 ? "" : "marquee-right"}`}
          >
            {Array.from({ length: COPIES }, (_, copy) => (
              <ul
                key={copy}
                aria-hidden={copy > 0 || undefined}
                className={`marquee-group flex shrink-0 gap-4 pr-4 motion-reduce:shrink motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:pr-0 ${copy > 0 ? "motion-reduce:hidden" : ""}`}
              >
                {skills.map((skill) => (
                  <li
                    key={skill}
                    className="flex items-center gap-3 before:size-1 before:rounded-full before:bg-muted whitespace-nowrap rounded-full border border-border bg-surface px-5 py-2.5 text-sm font-semibold sm:px-6 sm:py-3 sm:text-base"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
