# Portfolio Website: Build Spec

Owner: Muhammad Akram, Senior Full-Stack & AI Engineer (5+ years), Lahore, Pakistan.
Goal: a creative, cinematic portfolio that wins freelance clients.

## 1. Rules for the coding agent
- Build one phase at a time (section 9). Stop after each phase for review.
- Use only the facts in this file. Never invent metrics, testimonials, clients, dates or links.
- Mark anything missing as `TODO:` and list it at the end of your reply.
- A reference template inspired the mood. Do not copy its code, text or artwork.
- Keep all copy and project data in `src/content/`, not inside components.
- Never commit secrets. Keep them in `.env.local` and document names in `.env.example`.

## 2. Stack
- Next.js (App Router), TypeScript (strict), Tailwind CSS
- GSAP + ScrollTrigger for scroll and loader animation
- Three.js for the particle portrait (lazy loaded, client only)
- Deploy on Vercel

## 3. Design system
| Token | Value |
|---|---|
| Background | `#050506` |
| Surface | `#101013` |
| Border | `#232327` |
| Text | `#f4f4f5` |
| Muted text | `#a1a1aa` |
| Heading gradient | top `#f4f4f5` to bottom `#6b7280` |

- Fonts: Noto Sans for everything, weight 900 for headings and 300 for long text. Source Serif 4 light italic for accent words in headings ("Selected *work*"). Display headings `clamp(3.25rem, 13.4vw, 17rem)`, tight tracking.
- Mood: near-black, monochrome, large type, generous spacing, motion carries the drama.
- Buttons: pill shape; primary is cream `#ebe5da` with dark text. Ask AI and the game use square uppercase buttons.

## 4. Sections (in order)
Sticky nav: name on the left; Home, About, Services, Projects, Ask AI, Contact. Uppercase links, underline the active one, and a thin scroll-progress line under the nav. Collapse to a menu on mobile.

1. **Loader:** a dot and bar drop in, the bar throws out "MUHAMMAD AKRAM" letter by letter, the name turns into "PORTFOLIO", and the title slides down to its place in the hero. About 7.5 s. Skippable by click or key. The full version plays once per session; later loads play only the "PORTFOLIO" part.
2. **Hero:** particle portrait behind a giant "PORTFOLIO". Subtitle "Senior Full-Stack & AI Engineer". Buttons: View work, Contact.
3. **About** (label "About me", heading "Intro" on the left, text in a card on the right): a short first-person bio from section 5a. Words turn from grey to white scrolling down, and back scrolling up. Below it, skill tags in 4 rows: rows 1 and 3 move right, rows 2 and 4 move left.
   **Toptal** (between About and Services): "Vetted by Toptal", "TOP 3%", "*of global tech talent.*", short text and a hire button on the left; Toptal's official blue badge with a faint glow on the right. Blue only on the badge and small highlights. Also a small link in the hero and an icon in Contact.
4. **Services** (heading "What I can do"): an accordion of numbered rows (section 4a).
5. **Projects** (heading "Selected work", short intro and button on the right): numbered, alternating image and text blocks, with screenshots shown on realistic rendered laptops (`npm run mockups`; section 6).
6. **Ask AI:** a chat box that answers questions about Akram's work (section 7).
7. **Mini game:** brick breaker where the bricks spell "SHIP IT". Starts only on Play; touch, mouse and keyboard. Three lives; pauses by itself when off screen or the tab loses focus.
8. **Contact:** left: "Available for work" badge with a green dot, "Get in touch", short text, email and Upwork buttons. Right: card with email, role, location and icons for Upwork, LinkedIn and GitHub. Slow smoke background. Footer with copyright and section links.

## 4a. Services accordion
Behaviour:
- Click a row to expand it; click again to collapse. Only one row is open at a time. All closed by default.
- Animate height smoothly (about 400 ms) and fade the content in.
- Closed: dark background, white uppercase heavy title, number on the left, arrow pointing down-right on the right.
- Open (and hover/focus): background `#cfc9bb`, text `#141310`, arrow rotates to point up-right.
- Thin divider between rows.
- Open content: square-bullet skill list on the left, short description on the right. Stack them on mobile.
- Each header is a `<button>` with `aria-expanded` and `aria-controls`; works with Enter and Space.
- With reduced motion, open and close instantly.

Content:

| # | Title | Bullets | Description |
|---|---|---|---|
| 01 | AI agents & chatbots | LLM agents, LangChain, LangGraph, Tool calling, Voice AI, MCP tool servers | I build AI agents, chatbots and voice agents on OpenAI, Claude and Gemini that connect to your tools and do real work. |
| 02 | RAG & LLM integration | RAG pipelines, Vector databases, Structured outputs, Live streaming replies, Evals, OpenAI, Claude, Gemini | I add LLM features that answer from your own data, stream replies in real time, and I test the results. |
| 03 | SaaS platform development | Multi-tenant architecture, Next.js, Node.js, PostgreSQL, Redis, AWS | I take SaaS products from architecture to production, as I did leading the development of Nedzo.ai. |
| 04 | Marketplaces & e-commerce | Vendor onboarding, Order splitting, Vendor payouts, Live chat & calls, Shopify | I build stores and marketplaces that work for both buyers and sellers, from the first vendor sign-up to the payout. |
| 05 | Payments & integrations | Stripe & PayPal, Twilio & SendGrid, Slack & HubSpot, Google Calendar & Calendly, Encrypted OAuth 2.0 | I connect payments and the services your business already uses, with encrypted sign-in tokens that renew themselves. |
| 06 | AI-generated code audits | Security review, Authentication, Role-based access, Row-level security, Audit logging, Refactoring | I find and fix the risks in apps built with tools like Lovable and Bolt: exposed data, missing server-side checks and code that is hard to extend. |

## 5. Skills
The full list is in `src/content/about.ts`, from Akram's Toptal profile and work history. No skill appears twice.

## 5a. Experience facts (from Akram)
- 5+ years; full-stack & AI engineer. Industries: SaaS, healthcare, eCommerce, enterprise software.
- Developed and maintained 10+ full-stack applications for eCommerce, healthcare and SaaS clients (MERN stack).
- Improved front-end performance by 27% through code splitting and lazy loading.
- Led architecture and full-stack development of Nedzo.ai: AI chat agents, voice automation, OAuth integrations, MCP tool servers.
- Integrated GPT-4o, Claude and Gemini with RAG (Pinecone), SSE streaming and MCP tools for real-time chat widgets.
- AES-256-GCM-encrypted OAuth 2.0 with token refresh and Redis locking for 6 providers: Google Calendar, Calendly, Cal.com, Slack, Facebook, LeadConnector.
- Stripe, Twilio and SendGrid integrations; deployed on AWS and Heroku with GitHub Actions.
- Delivered Joojooz: a live multi-vendor marketplace and Shopify store with vendor onboarding, order splitting, payouts, live chat and calls.
- Audited AI-generated and low-code apps (Lovable, Bolt); closed gaps such as data exposed by changing URL IDs and authentication not enforced on the server; refactored code; audit logging for HIPAA- and GDPR-regulated products.

## 6. Projects
Akram has confirmed permission to show these projects.

| Project | Description | Link |
|---|---|---|
| Nedzo.ai | Led architecture and full-stack development of a multi-tenant AI communications SaaS, with AI chat agents, voice automation, OAuth integrations and MCP tool servers. React and Node.js. | https://try.nedzo.ai/ |
| Joojooz | A live multi-vendor marketplace and Shopify store, covering vendor onboarding, order splitting, payouts, and live chat and calls with WebSockets. React, Node.js, TypeScript. | https://joojoozmarketplace.com/ |
| MyRep | HIPAA-compliant healthcare platform with web scraping and real-time chat. | https://www.myrepapp.com/ |
| Grantrack | Grant management platform for Millennium Strategies that follows each grant from opportunity to final report, with deadline tracking, compliance checks and exportable reports. I built the admin panel and supporting back-end services. | https://staging.m-strat.com/ (staging) |

## 7. Ask AI
- Server route only; the model API key never reaches the browser.
- Answer only from `src/content/`. If the answer is not there, say so and point to Contact.
- Rate limit per IP, cap message length and output tokens, set a provider spend limit.
- Show three suggested questions.

## 8. Particle portrait
- Source: `public/portrait.png` (front-facing, plain or transparent background). Use a placeholder silhouette until supplied.
- Sample pixels on an offscreen canvas; skip dark or transparent ones; map brightness to point opacity.
- Particles fade in as dust after the title settles, float, then gather into the portrait. They drift gently, scatter from the cursor and spring back, and turn back into dust as the hero scrolls away.
- Fewer particles on mobile. Pause when off screen or the tab is hidden.
- Fallback to a static image if WebGL is unavailable.

## 9. Build phases
1. Setup, tokens, nav, content files, static layout of all sections.
2. Loader and hero with particles.
3. About, Services, Projects and scroll animations.
4. Contact and SEO (metadata, Open Graph image, sitemap, robots, structured data, icons). The site address comes from Vercel at build time.
5. Ask AI. (Postponed; the static layout stays visible for now.)
6. Mini game.
7. QA and deploy.

## 10. Definition of done
- Works from 360px to large desktop with no horizontal scroll.
- `prefers-reduced-motion`: no loader, no scatter, no auto-scrolling tags.
- Keyboard accessible, visible focus, text contrast at least 4.5:1.
- Lighthouse mobile: 90+ for performance, accessibility and SEO.
- `lint`, type check and `build` pass.

## 11. Still needed from Akram
- [x] Portrait photo (`public/portrait.png`)
- [x] Email, Upwork, LinkedIn and GitHub links (in `src/content/contact.ts`)
- [x] Toptal badge and referral link (`src/content/toptal.ts`)
- [ ] After launch: give Toptal the live page address (step 3 of its badge page)
- [x] Permission to show the projects
- [x] Screenshots for all four projects (sources in `tools/mockups/screens/`)
- [x] Joojooz dashboard screenshot for the second laptop
- [x] Grantrack: staging link, public name and visible figures approved by Akram
- [ ] Domain name (connect it in Vercel, then redeploy; no code change)
