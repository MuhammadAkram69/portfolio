"use client";

import { useEffect, useRef, useState } from "react";
import { nav, site } from "@/content/site";

export function SiteNav() {
  const [activeId, setActiveId] = useState("home");
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // The active section is the one crossing a line just above mid-screen.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        }
      },
      { rootMargin: "-45% 0px -55% 0px" },
    );
    document
      .querySelectorAll("main > section[id]")
      .forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const links = nav.links.map(({ id, label }) => (
    <li key={id}>
      <a
        href={`#${id}`}
        aria-current={activeId === id ? "location" : undefined}
        onClick={() => setOpen(false)}
        className="inline-block border-b-2 border-transparent py-1.5 font-semibold uppercase tracking-wide transition-colors hover:border-muted aria-[current]:border-foreground"
      >
        {label}
      </a>
    </li>
  ));

  return (
    <header className="intro-fade intro-fade-late sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <nav
        aria-label={nav.label}
        className="px-5 sm:px-8 lg:px-[3vw]"
      >
        <div className="flex h-16 items-center justify-between">
          <a href="#home" className="font-black uppercase tracking-[0.08em] sm:text-lg">
            {site.name}
          </a>
          <ul className="hidden gap-6 text-[0.8125rem] md:flex lg:gap-9">{links}</ul>
          <button
            ref={toggleRef}
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
            className="-mr-3 px-3 py-3 text-sm font-semibold uppercase tracking-wide md:hidden"
          >
            {open ? nav.closeLabel : nav.menuLabel}
          </button>
        </div>
        <ul
          id="mobile-menu"
          hidden={!open}
          className="space-y-2 pb-6 text-lg md:hidden"
        >
          {links}
        </ul>
      </nav>
      <div
        aria-hidden="true"
        className="scroll-progress absolute inset-x-0 -bottom-px h-px bg-foreground/70"
      />
    </header>
  );
}
