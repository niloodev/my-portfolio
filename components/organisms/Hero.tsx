import { Bi } from "@/components/atoms/Bilingual";
import { Cursor } from "@/components/atoms/Cursor";
import { Counter } from "@/components/atoms/Counter";
import { Chip } from "@/components/atoms/Chip";
import { LinkButton } from "@/components/atoms/LinkButton";
import { BootLog } from "@/components/molecules/BootLog";
import { HERO, SITE } from "@/lib/content";

export function Hero() {
  return (
    <section id="hero" className="relative z-10">
      <div className="relative min-h-screen flex flex-col items-center justify-center px-4 py-12 sm:py-20 text-center overflow-hidden">
        <div className="relative z-10 flex flex-col items-center">
          <Bi
            text={HERO.tagline}
            className="hero-anim silk text-[9px] sm:text-[13px] tracking-[0.26em] sm:tracking-[0.5em] mb-4 sm:mb-6"
            style={{ color: "var(--t2)", animationDelay: "0.2s" }}
          />
          <h1
            className="hero-anim vt leading-[0.8] tracking-wide"
            style={{ fontSize: "clamp(90px,18vw,240px)", color: "var(--green)", textShadow: "0 0 40px rgba(78,233,138,.35)", animationDelay: "0.28s" }}
          >
            NILOO
            <Cursor />
          </h1>
          <Bi
            as="p"
            text={HERO.intro}
            className="hero-anim mono mt-6 max-w-2xl text-sm sm:text-base leading-relaxed"
            style={{ color: "var(--t2)", animationDelay: "0.36s" }}
          />

          <div className="hero-anim flex flex-wrap items-center justify-center gap-3 mt-7" style={{ animationDelay: "0.44s" }}>
            <Chip color="green">
              <span className="silk text-[10px] tracking-wider">
                <Counter target={SITE.years} />+ YRS
              </span>
            </Chip>
            <Chip color="blue">
              <span className="silk text-[10px] tracking-wider">
                <Counter target={SITE.repos} />+ REPOS
              </span>
            </Chip>
            <Chip color="yellow">
              <span className="silk text-[10px] tracking-wider">SÃO PAULO · BR</span>
            </Chip>
          </div>

          <div className="hero-anim flex flex-wrap items-center justify-center gap-4 mt-9" style={{ animationDelay: "0.52s" }}>
            <LinkButton href="#work" variant="green">
              <Bi text={{ en: "VIEW WORK", pt: "VER TRABALHO" }} />
            </LinkButton>
            <LinkButton href={SITE.github} variant="blue" external>
              GITHUB ↗
            </LinkButton>
          </div>
        </div>

        <div className="absolute bottom-6 left-4 sm:left-8 z-10 text-left hidden sm:block">
          <BootLog />
        </div>
        <div className="absolute bottom-6 right-4 sm:right-8 z-10 text-right hidden sm:block">
          <p className="silk text-[10px]" style={{ color: "var(--faint)" }}>
            v2.0
          </p>
          <p className="mono text-[11px] mt-1" style={{ color: "var(--faint)" }}>
            VT323 · JetBrains Mono · Silkscreen
          </p>
        </div>

        <div
          className="absolute bottom-2 left-1/2 -translate-x-1/2 z-10 silk text-[9px] tracking-widest flex flex-col items-center gap-1"
          style={{ color: "var(--muted)" }}
        >
          <Bi text={{ en: "SCROLL", pt: "ROLE" }} />
          <span className="animate-bounce" aria-hidden="true">
            ↓
          </span>
        </div>
      </div>
    </section>
  );
}
