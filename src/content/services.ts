export type Service = {
  number: string;
  title: string;
  bullets: string[];
  description: string;
};

/** One item per line. */
export const servicesHeading = ["What I", "can do"];

export const services: Service[] = [
  {
    number: "01",
    title: "AI agents & chatbots",
    bullets: [
      "LLM agents",
      "LangChain",
      "LangGraph",
      "Tool calling",
      "Voice AI",
      "MCP tool servers",
    ],
    description:
      "I build AI agents, chatbots and voice agents on OpenAI, Claude and Gemini that connect to your tools and do real work.",
  },
  {
    number: "02",
    title: "RAG & LLM integration",
    bullets: [
      "RAG pipelines",
      "Vector databases",
      "Structured outputs",
      "Live streaming replies",
      "Evals",
      "OpenAI, Claude, Gemini",
    ],
    description:
      "I add LLM features that answer from your own data, stream replies in real time, and I test the results.",
  },
  {
    number: "03",
    title: "SaaS platform development",
    bullets: [
      "Multi-tenant architecture",
      "Next.js",
      "Node.js",
      "PostgreSQL",
      "Redis",
      "AWS",
    ],
    description:
      "I take SaaS products from architecture to production, as I did leading the development of Nedzo.ai.",
  },
  {
    number: "04",
    title: "Marketplaces & e-commerce",
    bullets: [
      "Vendor onboarding",
      "Order splitting",
      "Vendor payouts",
      "Live chat & calls",
      "Shopify",
    ],
    description:
      "I build stores and marketplaces that work for both buyers and sellers, from the first vendor sign-up to the payout.",
  },
  {
    number: "05",
    title: "Payments & integrations",
    bullets: [
      "Stripe & PayPal",
      "Twilio & SendGrid",
      "Slack & HubSpot",
      "Google Calendar & Calendly",
      "Encrypted OAuth 2.0",
    ],
    description:
      "I connect payments and the services your business already uses, with encrypted sign-in tokens that renew themselves.",
  },
  {
    number: "06",
    title: "AI-generated code audits",
    bullets: [
      "Security review",
      "Authentication",
      "Role-based access",
      "Row-level security",
      "Audit logging",
      "Refactoring",
    ],
    description:
      "I find and fix the risks in apps built with tools like Lovable and Bolt: exposed data, missing server-side checks and code that is hard to extend.",
  },
];
