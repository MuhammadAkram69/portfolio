/**
 * Vercel sets this at build time to the production domain, and switches to a
 * custom domain once one is connected (redeploy after adding it).
 */
const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const siteUrl = productionHost
  ? `https://${productionHost}`
  : "http://localhost:3000";

export const site = {
  name: "Muhammad Akram",
  role: "Senior Full-Stack & AI Engineer",
  location: "Lahore, Pakistan",
  description:
    "Muhammad Akram is a Senior Full-Stack & AI Engineer in Lahore, Pakistan, building SaaS platforms, marketplaces and AI agents, from architecture to production.",
};

export const nav = {
  label: "Main",
  skipLink: "Skip to content",
  menuLabel: "Menu",
  closeLabel: "Close",
  links: [
    { id: "home", label: "Home" },
    { id: "about", label: "About" },
    { id: "services", label: "Services" },
    { id: "projects", label: "Projects" },
    { id: "ask-ai", label: "Ask AI" },
    { id: "contact", label: "Contact" },
  ],
};

export const hero = {
  title: "PORTFOLIO",
  subtitle: { strong: "Senior Full-Stack", light: "& AI Engineer" },
  portrait: { src: "/portrait.png", width: 1086, height: 1448 },
  primaryCta: { label: "View work", href: "#projects" },
  secondaryCta: { label: "Contact", href: "#contact" },
};

export const loader = {
  name: site.name.toUpperCase(),
  title: hero.title,
  skipHint: "Click or press any key to skip",
};
