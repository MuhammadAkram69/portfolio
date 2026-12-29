import { ScrollAnimations } from "@/components/scroll-animations";
import { About } from "@/components/sections/about";
import { AskAi } from "@/components/sections/ask-ai";
import { Contact } from "@/components/sections/contact";
import { Hero } from "@/components/sections/hero";
import { MiniGame } from "@/components/sections/mini-game";
import { Projects } from "@/components/sections/projects";
import { Services } from "@/components/sections/services";
import { Toptal } from "@/components/sections/toptal";
import { StructuredData } from "@/components/structured-data";

export default function Home() {
  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <StructuredData />
      <Hero />
      <About />
      <Toptal />
      <Services />
      <Projects />
      <AskAi />
      <MiniGame />
      <Contact />
      <ScrollAnimations />
    </main>
  );
}
