import { describe, expect, it } from "vitest";
import { factItems, isActionRow, isEntry, isExternal, metaFields, parts, plain, slugify } from "@/lib/markdown";
import type { Block } from "@/lib/content/types";

describe("slugify", () => {
  it("drops accents and punctuation, as the copy's anchors expect", () => {
    expect(slugify("O que dizem")).toBe("o-que-dizem");
    expect(slugify("Formação e idiomas")).toBe("formacao-e-idiomas");
    expect(slugify("Let's talk")).toBe("lets-talk");
    expect(slugify("Olhar Digital: PageSpeed from 78 to 98")).toBe("olhar-digital-pagespeed-from-78-to-98");
  });
});

describe("inline marks", () => {
  it("plain keeps the text of links and drops bold and code", () => {
    expect(plain("**By:** [Cheesecake](https://x.com) and `code`")).toBe("By: Cheesecake and code");
  });
  it("isExternal is false for niloo.dev and its subdomains", () => {
    expect(isExternal("https://github.com/niloodev")).toBe(true);
    expect(isExternal("https://frog-ui.niloo.dev")).toBe(false);
    expect(isExternal("/work")).toBe(false);
  });
});

describe("block shapes", () => {
  it("reads a meta line with three or more fields", () => {
    expect(metaFields("**By:** Ezequiel · **Company:** CKL · **Role:** dev")).toEqual([
      { label: "By", value: "Ezequiel" },
      { label: "Company", value: "CKL" },
      { label: "Role", value: "dev" },
    ]);
    expect(metaFields("**By:** Ezequiel · **Company:** CKL")).toBeNull();
  });
  it("reads fact lists only when every item is a field", () => {
    expect(factItems(["**Name:** X", "**Role:** Y"])).toHaveLength(2);
    expect(factItems(["**Name:** X", "plain"])).toBeNull();
  });
  it("action rows are links only", () => {
    expect(isActionRow("📫 [mail](mailto:a@b.c) · [GitHub](https://github.com)")).toBe(true);
    expect(isActionRow("Read [the case](/work/x) now")).toBe(false);
  });
  it("an entry is a linked h3 followed by a paragraph; parts split on plain h3", () => {
    const blocks: Block[] = [
      { t: "p", text: "lead" },
      { t: "h3", text: "[Case](/work/a)" },
      { t: "p", text: "desc" },
      { t: "h3", text: "Decision one" },
      { t: "p", text: "why" },
    ];
    expect(isEntry(blocks, 1)).toBe(true);
    expect(isEntry(blocks, 3)).toBe(false);
    expect(parts(blocks).map((p) => p.title)).toEqual([null, "Decision one"]);
  });
});
