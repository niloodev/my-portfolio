type LinkButtonProps = {
  href: string;
  variant: "green" | "blue";
  children: React.ReactNode;
  external?: boolean;
  className?: string;
};

export function LinkButton({ href, variant, children, external, className = "" }: LinkButtonProps) {
  const externalProps = external ? { target: "_blank", rel: "noopener noreferrer" } : {};
  return (
    <a
      href={href}
      className={`pbtn btn-${variant} silk text-[11px] tracking-wider ${className}`}
      {...externalProps}
    >
      {children}
    </a>
  );
}
