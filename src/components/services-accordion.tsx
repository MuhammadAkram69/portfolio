"use client";

import { useEffect, useRef, useState } from "react";
import type { Service } from "@/content/services";

/** Matches the panel's duration-400 classes. */
const OPEN_MS = 400;

export function ServicesAccordion({ services }: { services: Service[] }) {
  const [openNumber, setOpenNumber] = useState<string | null>(null);
  const listRef = useRef<HTMLOListElement>(null);

  // Closing a row above can push the opened header out of view.
  useEffect(() => {
    if (!openNumber) return;
    const timer = setTimeout(() => {
      listRef.current
        ?.querySelector('[aria-expanded="true"]')
        ?.scrollIntoView({ block: "nearest" });
    }, OPEN_MS + 50);
    return () => clearTimeout(timer);
  }, [openNumber]);

  return (
    <ol ref={listRef} className="border-b border-border">
      {services.map((service) => {
        const open = openNumber === service.number;
        const buttonId = `service-${service.number}-button`;
        const panelId = `service-${service.number}-panel`;
        return (
          <li
            key={service.number}
            data-reveal
            data-open={open || undefined}
            className="group border-t border-border transition-colors duration-300 hover:bg-accent hover:text-accent-foreground has-focus-visible:bg-accent has-focus-visible:text-accent-foreground data-open:bg-accent data-open:text-accent-foreground motion-reduce:transition-none"
          >
            <h3>
              <button
                type="button"
                id={buttonId}
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpenNumber(open ? null : service.number)}
                className="flex w-full cursor-pointer items-center px-5 py-6 text-left focus-visible:-outline-offset-4 focus-visible:outline-accent-foreground sm:px-8 lg:px-[4vw] lg:py-[1.9vw]"
              >
                <span className="w-12 shrink-0 text-service font-medium sm:w-20 lg:w-[6.3vw]">
                  {service.number}
                </span>
                <span className="min-w-0 flex-1 pr-4 text-service font-extrabold uppercase">
                  {service.title}
                </span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="size-6 shrink-0 transition-transform duration-400 group-hover:-rotate-90 group-has-focus-visible:-rotate-90 group-data-open:-rotate-90 motion-reduce:transition-none lg:size-[2vw]"
                >
                  <path d="M6 6l12 12M18 7v11H7" />
                </svg>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className="invisible grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity,visibility] duration-400 ease-out group-data-open:visible group-data-open:grid-rows-[1fr] group-data-open:opacity-100 motion-reduce:transition-none"
            >
              <div className="overflow-hidden">
                <div className="grid gap-8 pb-10 pl-17 pr-5 pt-2 sm:pl-28 sm:pr-8 md:grid-cols-2 lg:pl-[10.3vw] lg:pr-[4vw]">
                  <ul className="list-[square] space-y-2 pl-5 text-lg">
                    {service.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                  <p className="max-w-md text-lg sm:text-xl">
                    {service.description}
                  </p>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
