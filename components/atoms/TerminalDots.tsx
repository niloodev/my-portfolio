const COLORS = ["var(--red)", "var(--yellow)", "var(--green)"];

export function TerminalDots({ size = 10 }: { size?: number }) {
  return (
    <span className="flex items-center gap-2" aria-hidden="true">
      {COLORS.map((c) => (
        <span
          key={c}
          className="rounded-full"
          style={{ width: size, height: size, background: c }}
        />
      ))}
    </span>
  );
}
