import { primaryButton, secondaryButton } from "@/components/button-styles";
import { ArrowUpRight, BrandIcon, MailIcon } from "@/components/icons";
import { Smoke } from "@/components/smoke";
import { contact, footer, socials } from "@/content/contact";
import { nav } from "@/content/site";

const mailto = `mailto:${contact.email}`;

export function Contact() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative flex min-h-[calc(100svh-4rem)] flex-col overflow-hidden border-t border-border px-5 pt-20 sm:px-8 md:pt-24 lg:px-[12vw]"
    >
      <Smoke />
      <div className="relative grid flex-1 items-center gap-14 lg:grid-cols-[4fr_5fr] lg:gap-[6vw]">
        <div>
          <p
            data-reveal
            className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium uppercase tracking-[0.2em]"
          >
            <span aria-hidden="true" className="relative flex size-2">
              <span className="absolute size-full rounded-full bg-emerald-400 motion-safe:animate-ping" />
              <span className="size-full rounded-full bg-emerald-400" />
            </span>
            {contact.badge}
          </p>
          <h2
            id="contact-heading"
            data-reveal
            className="heading-gradient mt-6 text-heading-lg"
          >
            {contact.heading}
          </h2>
          <p
            data-reveal
            className="mt-5 max-w-md text-lg font-light leading-relaxed"
          >
            {contact.intro}
          </p>
          <div data-reveal className="mt-8 flex flex-wrap gap-3">
            <a href={mailto} className={primaryButton}>
              {contact.emailCta}
              <MailIcon />
            </a>
            <a
              href={contact.upworkCta.href}
              target="_blank"
              rel="noopener noreferrer"
              className={secondaryButton}
            >
              {contact.upworkCta.label}
              <ArrowUpRight />
            </a>
          </div>
        </div>
        <dl
          data-reveal
          className="divide-y divide-white/10 rounded-3xl border border-white/10 bg-white/5 px-6 backdrop-blur-md sm:px-8"
        >
          <div className="py-6">
            <dt className="eyebrow">{contact.emailLabel}</dt>
            <dd className="mt-2 text-lg">
              <a href={mailto} className="break-all hover:underline">
                {contact.email}
              </a>
            </dd>
          </div>
          <div className="py-6">
            <dt className="eyebrow">{contact.roleLabel}</dt>
            <dd className="mt-2 text-lg">{contact.role}</dd>
          </div>
          <div className="py-6">
            <dt className="eyebrow">{contact.locationLabel}</dt>
            <dd className="mt-2 text-lg">{contact.location}</dd>
          </div>
          <div className="py-6">
            <dt className="eyebrow">{contact.socialsLabel}</dt>
            <dd className="mt-4 flex gap-3">
              {socials.map(({ label, brand, href }) => (
                <a
                  key={brand}
                  href={href}
                  target="_blank"
                  rel="noopener"
                  aria-label={label}
                  className="flex size-12 items-center justify-center rounded-full border border-white/10 bg-white/5 transition-colors hover:bg-accent hover:text-accent-foreground"
                >
                  <BrandIcon brand={brand} />
                </a>
              ))}
            </dd>
          </div>
        </dl>
      </div>
      <footer className="relative mt-20 flex flex-col gap-4 border-t border-white/10 py-7 text-sm sm:flex-row sm:items-center sm:justify-between">
        <p>{footer.copyright}</p>
        <nav aria-label={footer.label}>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {nav.links.map(({ id, label }) => (
              <li key={id}>
                <a href={`#${id}`} className="py-1 hover:underline">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </footer>
    </section>
  );
}
