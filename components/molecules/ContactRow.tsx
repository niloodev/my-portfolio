import type { ContactItem } from "@/lib/content";

export function ContactRow({ item }: { item: ContactItem }) {
  const content = (
    <>
      <span className="silk text-[9px] w-16 shrink-0" style={{ color: `var(--${item.color})` }}>
        {item.label}
      </span>
      <span className="mono text-sm truncate" style={{ color: "var(--t1)" }}>
        {item.value}
      </span>
    </>
  );

  const className = "contact-row flex items-center gap-3 p-3 rounded-[4px]";
  const style = { background: "var(--raised)", border: "1px solid var(--hair)" };

  if (!item.href) {
    return (
      <div className={className} style={style}>
        {content}
      </div>
    );
  }

  const external = item.href.startsWith("http");
  return (
    <a
      href={item.href}
      className={className}
      style={style}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {content}
    </a>
  );
}
