import Image from "next/image";
import { Bi } from "@/components/atoms/Bilingual";
import { SectionHeading } from "@/components/atoms/SectionHeading";
import { FeaturedCard } from "@/components/molecules/FeaturedCard";
import { ProjectCard } from "@/components/molecules/ProjectCard";
import { FEATURED, PROJECTS, SITE } from "@/lib/content";

export function ProjectsSection() {
  return (
    <section id="projects" className="relative z-10 max-w-[1100px] mx-auto px-4 sm:px-6 py-16">
      <SectionHeading command="$ ls ~/projects" label={{ en: "// SIDE QUESTS", pt: "// PROJETOS PESSOAIS" }} />

      <div className="space-y-6 mb-6">
        {FEATURED.map((project, i) => (
          <FeaturedCard key={project.key} project={project} delay={i * 70} />
        ))}
      </div>

      <Bi
        as="p"
        text={{ en: "// MORE SIDE QUESTS", pt: "// MAIS PROJETOS" }}
        className="reveal silk text-[11px] tracking-widest mb-5"
        style={{ color: "var(--muted)" }}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {PROJECTS.map((project, i) => (
          <ProjectCard key={project.name} project={project} delay={i * 60} />
        ))}
        <a
          href={SITE.github}
          target="_blank"
          rel="noopener noreferrer"
          className="pcard tcard p-5 flex flex-col items-center justify-center text-center reveal"
          data-delay={PROJECTS.length * 60}
          style={{ borderStyle: "dashed", borderColor: "rgba(78,233,138,.4)" }}
        >
          <Image src="/frog-mark.svg" alt="niloo frog logo" width={40} height={40} className="w-10 h-10 frog-glow mb-3" />
          <span className="vt text-2xl" style={{ color: "var(--green2)" }}>
            github.com/niloodev
          </span>
          <span className="silk text-[10px] mt-2" style={{ color: "var(--muted)" }}>
            {SITE.repos} REPOS →
          </span>
        </a>
      </div>
    </section>
  );
}
