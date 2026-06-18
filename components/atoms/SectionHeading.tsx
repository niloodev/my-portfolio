import { Cursor } from "./Cursor";
import { Bi } from "./Bilingual";
import type { Bilingual } from "@/lib/content";

type SectionHeadingProps = { command: string; label: Bilingual };

export function SectionHeading({ command, label }: SectionHeadingProps) {
  return (
    <>
      <p className="reveal vt text-3xl sm:text-4xl mb-2" style={{ color: "var(--green2)" }}>
        {command}
        <Cursor />
      </p>
      <Bi
        as="p"
        text={label}
        className="reveal silk text-[11px] tracking-widest mb-12"
        style={{ color: "var(--muted)" }}
      />
    </>
  );
}
