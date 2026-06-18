"use client";

import { useCallback, useEffect, useState } from "react";
import type { Locale } from "@/lib/content";

function applyLocale(locale: Locale) {
  document.querySelectorAll<HTMLElement>("[data-en]").forEach((el) => {
    const next = el.getAttribute(`data-${locale}`);
    if (next !== null) el.textContent = next;
  });
  document.documentElement.dataset.lang = locale;
  document.documentElement.lang = locale === "pt" ? "pt-BR" : "en";
}

export function LanguageSwitcher() {
  const [locale, setLocale] = useState<Locale>("en");

  useEffect(() => {
    applyLocale(locale);
  }, [locale]);

  const select = useCallback((next: Locale) => () => setLocale(next), []);

  return (
    <div
      className="flex items-center gap-1 p-[3px] rounded-[4px]"
      style={{ background: "var(--surface)", border: "1px solid var(--hair)" }}
      role="group"
      aria-label="Language"
    >
      <button
        type="button"
        onClick={select("en")}
        aria-pressed={locale === "en"}
        className={`langbtn silk text-[10px] px-2 py-1 rounded-[3px] ${locale === "en" ? "active" : ""}`}
        style={{ border: "1px solid transparent", color: "var(--t2)" }}
      >
        EN
      </button>
      <button
        type="button"
        onClick={select("pt")}
        aria-pressed={locale === "pt"}
        className={`langbtn silk text-[10px] px-2 py-1 rounded-[3px] ${locale === "pt" ? "active" : ""}`}
        style={{ border: "1px solid transparent", color: "var(--t2)" }}
      >
        PT
      </button>
    </div>
  );
}
