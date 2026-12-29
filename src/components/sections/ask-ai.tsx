import {
  primaryButton,
  squarePrimaryButton,
  squareSecondaryButton,
} from "@/components/button-styles";
import { ArrowUpRight } from "@/components/icons";
import { askAi } from "@/content/ask-ai";

// Static layout: the controls stay disabled until the chat is built in phase 5.
export function AskAi() {
  return (
    <section
      id="ask-ai"
      aria-labelledby="ask-ai-heading"
      className="px-5 py-20 sm:px-8 md:py-28 lg:px-[4vw]"
    >
      <div className="grid gap-3 lg:grid-cols-[1fr_2.6fr]">
        <div data-reveal className="flex flex-col gap-3">
          <div className="flex-1 border-t-2 border-foreground/80 bg-surface p-6 sm:p-8">
            <h2
              id="ask-ai-heading"
              className="text-4xl font-black leading-[1.05] tracking-tight"
            >
              {askAi.heading}
            </h2>
            <p className="mt-6 font-light leading-relaxed text-muted">
              {askAi.intro}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 bg-surface p-6 sm:p-8 lg:flex-col lg:items-start">
            <a href={askAi.workCta.href} className={squarePrimaryButton}>
              {askAi.workCta.label}
              <ArrowUpRight />
            </a>
            <a href={askAi.contactCta.href} className={squareSecondaryButton}>
              {askAi.contactCta.label}
            </a>
          </div>
        </div>
        <div
          data-reveal
          className="flex min-h-112 flex-col bg-surface p-4 sm:p-6"
        >
          <p className="w-fit bg-accent px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-accent-foreground">
            {askAi.tag}
          </p>
          <ul
            aria-label={askAi.suggestionsLabel}
            className="mt-4 grid flex-1 gap-3 md:grid-cols-3"
          >
            {askAi.suggestions.map((question, index) => (
              <li key={question}>
                <button
                  type="button"
                  disabled
                  className="flex size-full flex-col justify-between gap-10 border border-white/15 bg-background p-5 text-left disabled:cursor-not-allowed"
                >
                  <span className="text-sm text-muted">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-lg font-bold leading-snug">
                    {question}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <label htmlFor="ask-ai-input" className="sr-only">
              {askAi.inputLabel}
            </label>
            <input
              id="ask-ai-input"
              type="text"
              disabled
              placeholder={askAi.inputPlaceholder}
              className="min-w-0 flex-1 rounded-full border border-white/15 bg-background px-6 py-3 placeholder:text-muted disabled:cursor-not-allowed"
            />
            <button type="button" disabled className={primaryButton}>
              {askAi.submitLabel}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
