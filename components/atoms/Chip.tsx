type ChipColor = "green" | "blue" | "yellow" | "red" | "cyan" | "magenta";

type ChipProps = {
  color: ChipColor;
  children: React.ReactNode;
  withDot?: boolean;
  dense?: boolean;
  className?: string;
  style?: React.CSSProperties;
};

export function Chip({ color, children, withDot = true, dense = false, className = "", style }: ChipProps) {
  return (
    <span
      className={`chip chip-${color} ${className}`}
      style={{ padding: dense ? "3px 8px" : undefined, ...style }}
    >
      {withDot && <span className="dot" style={dense ? { width: 5, height: 5 } : undefined} />}
      {children}
    </span>
  );
}
