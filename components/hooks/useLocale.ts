import { useEffect, useState } from "react";
import type { Locale } from "@/lib/content";

function readLocale(): Locale {
  if (typeof document === "undefined") return "en";
  return document.documentElement.dataset.lang === "pt" ? "pt" : "en";
}

export function useLocale(): Locale {
  const [locale, setLocale] = useState<Locale>(readLocale);

  useEffect(() => {
    const observer = new MutationObserver(() => setLocale(readLocale()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-lang"] });
    return () => observer.disconnect();
  }, []);

  return locale;
}
