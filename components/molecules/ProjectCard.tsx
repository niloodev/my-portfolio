import { Bi } from "@/components/atoms/Bilingual";
import { Chip } from "@/components/atoms/Chip";
import { SITE, type Project } from "@/lib/content";

export function ProjectCard({ project, delay }: { project: Project; delay: number }) {
  return (
    <a
      href={`${SITE.github}/${project.name}`}
      target="_blank"
      rel="noopener noreferrer"
      className="pcard tcard p-5 flex flex-col reveal"
      data-delay={delay}
    >
      <div className="flex items-center gap-3 mb-3">
        <span className="text-2xl" aria-hidden="true">
          {project.glyph}
        </span>
        <span className="mono text-[15px] font-bold break-all" style={{ color: "var(--t1)" }}>
          {project.name}
        </span>
        {project.stars > 0 && (
          <Chip color="yellow" withDot={false} className="ml-auto shrink-0" style={{ padding: "2px 6px" }}>
            <span className="mono text-[9px]" style={{ color: "var(--t2)" }}>
              ★ {project.stars}
            </span>
          </Chip>
        )}
      </div>
      <Bi as="p" text={project.description} className="mono text-[12px] leading-relaxed grow mb-4" style={{ color: "var(--t2)" }} />
      <div className="flex flex-wrap gap-1.5 pt-3" style={{ borderTop: "1px solid var(--hair)" }}>
        {project.stacks.map((stack) => (
          <Chip key={stack} color="green" style={{ padding: "3px 7px" }}>
            <span className="dot" style={{ width: 5, height: 5 }} />
            <span className="mono text-[10px]" style={{ color: "var(--t2)" }}>
              {stack}
            </span>
          </Chip>
        ))}
      </div>
      <span className="silk text-[9px] mt-3" style={{ color: "var(--green)" }}>
        GitHub ↗
      </span>
    </a>
  );
}
