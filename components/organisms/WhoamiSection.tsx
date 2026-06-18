import { Bi } from "@/components/atoms/Bilingual";
import { TerminalDots } from "@/components/atoms/TerminalDots";
import { WhoamiTerminal } from "@/components/molecules/WhoamiTerminal";
import { LanguageBars } from "@/components/molecules/LanguageBars";

export function WhoamiSection() {
  return (
    <section id="whoami" className="relative z-10 max-w-[1100px] mx-auto px-4 sm:px-6 py-24">
      <div className="reveal tcard overflow-hidden mx-auto" style={{ width: "min(720px,100%)" }}>
        <div className="flex items-center gap-2 px-4 h-9" style={{ background: "var(--raised)", borderBottom: "1px solid var(--hair)" }}>
          <TerminalDots />
          <span className="mono text-xs ml-3" style={{ color: "var(--muted)" }}>
            bash — whoami
          </span>
          <span className="ml-auto flex items-center gap-2">
            <span className="w-[6px] h-[6px] rounded-full" style={{ background: "var(--green)", boxShadow: "0 0 6px var(--green)" }} />
            <Bi text={{ en: "FOCUSING", pt: "FOCADO" }} className="silk text-[9px]" style={{ color: "var(--green2)" }} />
          </span>
        </div>
        <div className="p-6 sm:p-9">
          <WhoamiTerminal />

          <div className="mt-9 pt-7" style={{ borderTop: "1px solid var(--hair)" }}>
            <Bi
              as="p"
              text={{ en: "// SPOKEN LANGUAGES", pt: "// IDIOMAS" }}
              className="silk text-[11px] tracking-widest mb-5"
              style={{ color: "var(--t2)" }}
            />
            <LanguageBars />
          </div>
        </div>
      </div>
    </section>
  );
}
