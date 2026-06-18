import { Chip } from "@/components/atoms/Chip";
import type { StackGroup } from "@/lib/content";

export function SkillCard({ group, delay }: { group: StackGroup; delay: number }) {
  return (
    <div className="tcard p-5 reveal" data-delay={delay}>
      <p className="mono text-sm mb-4 flex items-center gap-2" style={{ color: "var(--green2)" }}>
        <span style={{ color: "var(--muted)" }}>▸</span>
        {group.folder}
      </p>
      <div className="flex flex-wrap gap-2">
        {group.items.map((item) => (
          <Chip key={item} color={group.color} style={{ padding: "4px 9px" }}>
            <span className="dot" style={{ width: 5, height: 5 }} />
            <span className="mono text-[11px]" style={{ color: "var(--t2)" }}>
              {item}
            </span>
          </Chip>
        ))}
      </div>
    </div>
  );
}
