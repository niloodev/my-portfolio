import type { Bilingual } from "@/lib/content";

type BiProps = {
  text: Bilingual;
  as?: keyof React.JSX.IntrinsicElements;
  className?: string;
  style?: React.CSSProperties;
};

export function Bi({ text, as: Tag = "span", className, style }: BiProps) {
  return (
    <Tag className={className} style={style} data-en={text.en} data-pt={text.pt}>
      {text.en}
    </Tag>
  );
}
