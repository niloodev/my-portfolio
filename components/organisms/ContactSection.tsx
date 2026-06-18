import { Bi } from "@/components/atoms/Bilingual";
import { Cursor } from "@/components/atoms/Cursor";
import { Counter } from "@/components/atoms/Counter";
import { TerminalDots } from "@/components/atoms/TerminalDots";
import { ContactRow } from "@/components/molecules/ContactRow";
import { CONTACTS, EDUCATION, SITE } from "@/lib/content";

export function ContactSection() {
  return (
    <section id="contact" className="relative z-10 max-w-[1100px] mx-auto px-4 sm:px-6 pt-20 pb-10">
      <div className="text-center mb-12">
        <Bi
          as="h2"
          text={{ en: "LET'S CONNECT", pt: "VAMOS CONECTAR" }}
          className="reveal vt leading-[0.85]"
          style={{ fontSize: "clamp(70px,12vw,150px)", color: "var(--green)", textShadow: "0 0 40px rgba(78,233,138,.3)" }}
        />
        <p className="vt text-4xl -mt-2" style={{ color: "var(--green2)" }}>
          <Cursor />
        </p>
      </div>

      <div className="tcard overflow-hidden reveal">
        <div className="flex items-center gap-2 px-4 h-9" style={{ background: "var(--raised)", borderBottom: "1px solid var(--hair)" }}>
          <TerminalDots />
          <span className="mono text-xs ml-3" style={{ color: "var(--muted)" }}>
            contact.sh
          </span>
        </div>
        <div className="p-6 sm:p-9">
          <p className="mono text-sm mb-6" style={{ color: "var(--green2)" }}>
            &gt; ready_
          </p>
          <div className="grid sm:grid-cols-2 gap-3">
            {CONTACTS.map((item) => (
              <ContactRow key={item.label} item={item} />
            ))}
          </div>

          <div className="mt-7 pt-6 grid sm:grid-cols-2 gap-3" style={{ borderTop: "1px solid var(--hair)" }}>
            <div className="mono text-xs leading-relaxed" style={{ color: "var(--t2)" }}>
              <span style={{ color: "var(--green2)" }}>~/edu</span>
              {EDUCATION.map((edu) => (
                <span key={edu.line} className="block">
                  {edu.line}
                </span>
              ))}
            </div>
            <div className="flex sm:justify-end items-start gap-3">
              <a href={SITE.github} target="_blank" rel="noopener noreferrer" className="pbtn btn-green silk text-[11px] tracking-wider">
                <Counter target={SITE.repos} /> REPOS ↗
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
