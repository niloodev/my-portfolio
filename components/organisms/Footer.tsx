import Image from "next/image";

export function Footer() {
  return (
    <footer className="max-w-[1100px] mx-auto px-4 sm:px-6 pb-10">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6" style={{ borderTop: "1px solid var(--hair)" }}>
        <div className="flex items-center gap-3">
          <Image src="/frog-mark.svg" alt="niloo frog logo" width={28} height={28} className="w-7 h-7 frog-glow" />
          <span className="silk text-[10px]" style={{ color: "var(--faint)" }}>
            v2.0
          </span>
        </div>
        <p className="mono text-[11px]" style={{ color: "var(--muted)" }}>
          © 2026 Ezequiel Nilo
        </p>
        <p className="mono text-[11px]" style={{ color: "var(--faint)" }}>
          VT323 · JetBrains Mono · Silkscreen
        </p>
      </div>
    </footer>
  );
}
