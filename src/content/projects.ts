/** Accent words are set in the thin serif italic. */
type TitlePart = { text: string; accent?: boolean };

export type Project = {
  name: string;
  /** Display title, one array per line. */
  title: TitlePart[][];
  description: string;
  /** Made by `npm run mockups` from the files in tools/mockups/screens. */
  image: { src: string; alt: string };
  href: string;
};

export const projectsSection = {
  heading: { strong: "Selected", accent: "work" },
  intro:
    "SaaS platforms, marketplaces and AI products, taken from architecture to production.",
  cta: { label: "Start a project", href: "#contact" },
  linkLabel: "Live site",
};

// Akram confirmed permission to show these projects.
export const projects: Project[] = [
  {
    name: "Nedzo.ai",
    title: [
      [{ text: "Nedzo" }, { text: "ai", accent: true }],
      [{ text: "Communications SaaS" }],
    ],
    description:
      "Led architecture and full-stack development of a multi-tenant AI communications SaaS, with AI chat agents, voice automation, OAuth integrations and MCP tool servers. React and Node.js.",
    image: {
      src: "/projects/nedzo-duo-laptop.webp",
      alt: "Two laptops showing the Nedzo agency dashboard and its integrations page",
    },
    href: "https://try.nedzo.ai/",
  },
  {
    name: "Joojooz",
    title: [
      [{ text: "Joojooz" }, { text: "jewelry", accent: true }],
      [{ text: "Marketplace" }],
    ],
    description:
      "A live multi-vendor marketplace and Shopify store, covering vendor onboarding, order splitting, payouts, and live chat and calls with WebSockets. React, Node.js, TypeScript.",
    image: {
      src: "/projects/joojooz-duo-laptop.webp",
      alt: "Two laptops showing the Joojooz vendor application form and vendor dashboard",
    },
    href: "https://joojoozmarketplace.com/",
  },
  {
    name: "MyRep",
    title: [
      [{ text: "MyRep" }, { text: "healthcare", accent: true }],
      [{ text: "Platform" }],
    ],
    description:
      "HIPAA-compliant healthcare platform with web scraping and real-time chat.",
    image: {
      src: "/projects/myrep-laptop.webp",
      alt: "Laptop showing the MyRep page headed Scheduling for medical practices and representatives",
    },
    href: "https://www.myrepapp.com/",
  },
  {
    name: "Grantrack",
    title: [
      [{ text: "Grantrack" }, { text: "grant", accent: true }],
      [{ text: "Management platform" }],
    ],
    description:
      "Grant management platform for Millennium Strategies that follows each grant from opportunity to final report, with deadline tracking, compliance checks and exportable reports. I built the admin panel and supporting back-end services.",
    image: {
      src: "/projects/grantrack-duo-laptop.webp",
      alt: "Two laptops showing the Grantrack application dashboard and its grant data page with charts",
    },
    // Staging address, used with Akram's approval.
    href: "https://staging.m-strat.com/",
  },
];
