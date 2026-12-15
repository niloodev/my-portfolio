import "@niloodev/frog-ui/styles.css";
import "./site.css";
import type { Metadata } from "next";
import { Button, Heading } from "@niloodev/frog-ui";
import { fontVars } from "@/lib/fonts";

// Next adds the noindex of a 404 by itself.
export const metadata: Metadata = { title: "404: page not found | Ezequiel Nilo" };

export default function GlobalNotFound() {
  return (
    <html lang="en" className={`frog-root ${fontVars}`} data-accent="green">
      <body>
        <main className="doc">
          <Heading level={1}>404: no such file</Heading>
          <p className="p">This page does not exist. Esta página não existe.</p>
          <p className="actions">
            <Button href="/" variant="primary">niloo.dev</Button>{" "}
            <Button href="/pt" variant="outline" lang="pt-BR" hrefLang="pt-BR">Em português</Button>
          </p>
        </main>
      </body>
    </html>
  );
}
