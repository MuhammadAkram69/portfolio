import type { Brand } from "@/components/icons";
import { site } from "./site";
import { toptalUrl } from "./toptal";

type Social = { label: string; brand: Brand; href: string };

const upwork = "https://www.upwork.com/freelancers/~0132f13bebe04b1d43";

export const contact = {
  badge: "Available for work",
  heading: "Get in touch",
  intro:
    "Open for freelance work on SaaS platforms, marketplaces and AI agents. Send me an email or find me on Upwork.",
  emailCta: "Send an email",
  upworkCta: { label: "Hire me on Upwork", href: upwork },
  emailLabel: "Email",
  email: "makram6926@gmail.com",
  roleLabel: "Role",
  role: site.role,
  locationLabel: "Based in",
  location: site.location,
  socialsLabel: "Elsewhere",
};

export const socials: Social[] = [
  { label: "Toptal", brand: "toptal", href: toptalUrl },
  { label: "Upwork", brand: "upwork", href: upwork },
  {
    label: "LinkedIn",
    brand: "linkedin",
    href: "https://www.linkedin.com/in/muhammad-akram-4639a61b1/",
  },
  {
    label: "GitHub",
    brand: "github",
    href: "https://github.com/MuhammadAkram69",
  },
];

export const footer = {
  label: "Footer",
  copyright: `© ${site.name}. All rights reserved.`,
};
