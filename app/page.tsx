import { Header } from "@/components/organisms/Header";
import { Hero } from "@/components/organisms/Hero";
import { WhoamiSection } from "@/components/organisms/WhoamiSection";
import { WorkSection } from "@/components/organisms/WorkSection";
import { ProjectsSection } from "@/components/organisms/ProjectsSection";
import { StacksSection } from "@/components/organisms/StacksSection";
import { ContactSection } from "@/components/organisms/ContactSection";
import { Footer } from "@/components/organisms/Footer";
import { ProgressMeter } from "@/components/molecules/ProgressMeter";

export default function Home() {
  return (
    <>
      <Header />
      <ProgressMeter />
      <main>
        <Hero />
        <WhoamiSection />
        <WorkSection />
        <ProjectsSection />
        <StacksSection />
        <ContactSection />
      </main>
      <Footer />
    </>
  );
}
