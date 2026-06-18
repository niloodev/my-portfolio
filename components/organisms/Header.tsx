import Image from "next/image";
import { TerminalDots } from "@/components/atoms/TerminalDots";
import { LanguageSwitcher } from "@/components/molecules/LanguageSwitcher";
import { NAV } from "@/lib/content";

export function Header() {
  return (
    <header
      className="sticky top-0 z-50 backdrop-blur-md"
      style={{ background: "rgba(13,15,19,.82)", borderBottom: "1px solid var(--hair)" }}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-11 flex items-center justify-between gap-4">
        <div className="shrink-0">
          <TerminalDots size={11} />
        </div>
        <div className="hidden md:block absolute left-1/2 -translate-x-1/2 mono text-xs" style={{ color: "var(--muted)" }}>
          ezequiel@niloo.dev — ~/portfolio
        </div>
        <div className="flex items-center gap-3 sm:gap-5 shrink-0">
          <Image src="/frog-mark.svg" alt="niloo frog logo" width={24} height={24} className="w-6 h-6 frog-glow" priority />
          <nav className="hidden lg:flex items-center gap-4 silk text-[10px] tracking-widest" style={{ color: "var(--t2)" }}>
            {NAV.map((link) => (
              <a key={link.href} href={link.href} className="navlink">
                {link.label}
              </a>
            ))}
          </nav>
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
}
