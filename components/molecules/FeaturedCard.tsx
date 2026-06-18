import Image from "next/image";
import { Bi } from "@/components/atoms/Bilingual";
import { Chip } from "@/components/atoms/Chip";
import { SITE, type Featured } from "@/lib/content";

const BORDER: Record<string, string> = {
  green: "rgba(78,233,138,.35)",
  blue: "rgba(221,94,94,.35)",
};

export function FeaturedCard({ project, delay }: { project: Featured; delay: number }) {
  const accent2 = project.accent === "green" ? "green2" : "blue2";

  return (
    <a
      href={`${SITE.github}/${project.repo}`}
      target="_blank"
      rel="noopener noreferrer"
      className="pcard tcard block p-6 sm:p-8 relative overflow-hidden reveal"
      data-delay={delay}
      style={{ borderColor: BORDER[project.accent] }}
    >
      <Image
        src={project.img}
        alt=""
        aria-hidden="true"
        width={160}
        height={160}
        className="absolute -right-8 -top-8 w-40 h-40 opacity-[0.07] pointer-events-none"
        style={{ objectFit: "cover", borderRadius: project.round ? "50%" : 0 }}
      />
      <div className="flex flex-wrap items-center gap-3 mb-3">
        <Image
          src={project.img}
          alt={`${project.name} icon`}
          width={32}
          height={32}
          className={project.round ? "frog-glow" : ""}
          style={{ width: 32, height: 32, flex: "none", objectFit: project.round ? "cover" : "contain", borderRadius: project.round ? "50%" : 7, border: project.round ? "1px solid var(--hair2)" : undefined }}
        />
        <span className="vt text-3xl leading-none" style={{ color: `var(--${accent2})` }}>
          {project.name}
        </span>
        <Chip color="yellow">
          <span className="silk text-[9px]">{project.star}</span>
        </Chip>
        {project.favorite && (
          <Chip color="red" className="ml-auto">
            <Bi text={{ en: "my favorite ✦", pt: "meu favorito ✦" }} className="silk text-[9px]" />
          </Chip>
        )}
      </div>

      <Bi as="p" text={project.tag} className="silk text-[10px] tracking-wider mb-3" style={{ color: "var(--muted)" }} />
      <Bi as="p" text={project.description} className="mono text-[13px] leading-relaxed max-w-4xl mb-4" style={{ color: "var(--t1)" }} />

      {project.repos.length > 0 && (
        <div className="grid gap-2 mb-4">
          {project.repos.map((repo) => (
            <span
              key={repo.name}
              className="flex items-center gap-2 p-2.5 rounded-[4px]"
              style={{ background: "var(--raised)", border: "1px solid var(--hair)" }}
            >
              <span style={{ color: `var(--${project.accent})` }}>▸</span>
              <span className="mono text-[11px] font-bold shrink-0" style={{ color: "var(--t1)" }}>
                {repo.name}
              </span>
              <Bi text={repo.note} className="mono text-[10px] truncate hidden sm:inline" style={{ color: "var(--muted)" }} />
            </span>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-2 mb-5">
        {project.stacks.map((stack) => (
          <Chip key={stack} color={project.accent} dense>
            <span className="mono text-[10px]" style={{ color: "var(--t2)" }}>
              {stack}
            </span>
          </Chip>
        ))}
      </div>

      <span
        className="inline-flex items-center gap-2 silk text-[10px] tracking-wider px-3 py-2 rounded-[3px]"
        style={{ color: "#07110a", background: `var(--${project.accent})`, border: `1px solid var(--${accent2})` }}
      >
        VIEW ON GITHUB ↗
      </span>
    </a>
  );
}
