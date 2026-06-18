import { SectionHeading } from "@/components/atoms/SectionHeading";
import { SkillCard } from "@/components/molecules/SkillCard";
import { STACKS } from "@/lib/content";

export function StacksSection() {
  return (
    <section id="stacks" className="relative z-10 max-w-[1100px] mx-auto px-4 sm:px-6 py-16">
      <SectionHeading command="$ cat stacks.txt" label={{ en: "// TECH ARSENAL", pt: "// ARSENAL TÉCNICO" }} />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {STACKS.map((group, i) => (
          <SkillCard key={group.folder} group={group} delay={i * 70} />
        ))}
      </div>
    </section>
  );
}
