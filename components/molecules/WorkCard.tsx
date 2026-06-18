import { Bi } from "@/components/atoms/Bilingual";
import { Chip } from "@/components/atoms/Chip";
import type { Company, Role } from "@/lib/content";

function RoleBlock({ role, last }: { role: Role; last: boolean }) {
  return (
    <div className={`relative pl-7 ${last ? "" : "pb-7"}`}>
      <span
        className="absolute left-0 top-[5px] w-[11px] h-[11px] rounded-full"
        style={{ background: "var(--bg)", border: "2px solid var(--green)" }}
      />
      {!last && <span className="absolute left-[5px] top-4 bottom-0 w-px" style={{ background: "var(--hair)" }} />}

      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-2">
        <Bi text={role.title} className="mono text-[15px] font-bold" style={{ color: "var(--t1)" }} />
        {role.client && (
          <span className="mono text-[13px]" style={{ color: "var(--green2)" }}>
            {role.client}
          </span>
        )}
        {role.promo && (
          <Chip color="blue" dense withDot={false}>
            <span className="silk text-[8px] tracking-wider" style={{ color: "var(--blue2)" }}>
              ↑ <Bi text={{ en: "PROMOTION", pt: "PROMOÇÃO" }} />
            </span>
          </Chip>
        )}
      </div>

      <Bi as="p" text={role.description} className="mono text-[13px] leading-relaxed mb-3" style={{ color: "var(--t1)" }} />

      {role.highlights.length > 0 && (
        <div className="space-y-1.5 mb-3">
          {role.highlights.map((hl) => (
            <div key={hl.en} className="hl-row mono text-[12.5px] leading-relaxed" style={{ color: "var(--t2)" }}>
              <span className="marker">▸</span>
              <Bi text={hl} />
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {role.tags.map((tag) => (
          <Chip key={tag} color="green" style={{ padding: "3px 7px" }}>
            <span className="dot" style={{ width: 5, height: 5 }} />
            <span className="mono text-[10px]" style={{ color: "var(--t2)" }}>
              {tag}
            </span>
          </Chip>
        ))}
      </div>
    </div>
  );
}

export function WorkCard({ company, delay }: { company: Company; delay: number }) {
  return (
    <div className="reveal relative" data-delay={delay}>
      <span
        className="absolute -left-8 sm:-left-10 top-4 w-[17px] h-[17px] rounded-[3px] border-2"
        style={{ background: "var(--bg)", borderColor: "var(--green)", boxShadow: "0 0 12px rgba(78,233,138,.5)" }}
      />
      <div className="tcard work-card p-5 sm:p-7">
        <div className="flex items-center gap-3">
          <span
            className="silk text-[12px] tracking-wider grid place-items-center"
            style={{ width: 46, height: 46, flex: "none", background: "var(--raised)", border: "1px solid var(--hair2)", borderRadius: 5, color: "var(--green2)" }}
          >
            {company.mono}
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="vt text-2xl sm:text-[30px] leading-none" style={{ color: "var(--t1)" }}>
              {company.name}
            </h3>
            <Bi as="p" text={company.kind} className="mono text-[11px] mt-1" style={{ color: "var(--green2)" }} />
          </div>
          <span className="text-right hidden sm:block shrink-0">
            <p className="silk text-[9px]" style={{ color: "var(--muted)" }}>
              {company.location}
            </p>
          </span>
        </div>
        <div className="mt-5 pt-5" style={{ borderTop: "1px solid var(--hair)" }}>
          {company.roles.map((role, i) => (
            <RoleBlock key={role.title.en} role={role} last={i === company.roles.length - 1} />
          ))}
        </div>
      </div>
    </div>
  );
}
