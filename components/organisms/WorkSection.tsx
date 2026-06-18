import { SectionHeading } from "@/components/atoms/SectionHeading";
import { WorkCard } from "@/components/molecules/WorkCard";
import { WORK } from "@/lib/content";

export function WorkSection() {
  return (
    <section id="work" className="relative z-10 max-w-[1100px] mx-auto px-4 sm:px-6 py-16">
      <SectionHeading command="$ ls ~/work" label={{ en: "// REAL EXPERIENCE", pt: "// EXPERIÊNCIA REAL" }} />

      <div className="relative pl-8 sm:pl-10">
        <div className="absolute left-[8px] top-2 bottom-2 w-px" style={{ background: "var(--hair)" }} />
        <div
          className="absolute left-[8px] top-2 bottom-2 w-px"
          style={{ background: "linear-gradient(to bottom,var(--green2),var(--green),transparent)", boxShadow: "0 0 8px rgba(78,233,138,.5)" }}
        />
        <div className="space-y-7">
          {WORK.map((company, i) => (
            <WorkCard key={company.name} company={company} delay={i * 60} />
          ))}
        </div>
      </div>
    </section>
  );
}
