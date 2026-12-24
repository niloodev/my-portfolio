// The MCP server itself, built per request: it keeps no session, so any instance can answer any call.
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { content } from "@/lib/content";
import { SITE } from "@/lib/site";
import pkg from "@/package.json";
import { TOOLS, ToolError } from "./tools";

export function createServer() {
  const server = new McpServer(
    { name: SITE.name, version: pkg.version, title: `${SITE.person} (${SITE.handle})`, websiteUrl: SITE.url },
    { instructions: content.mcp.instructions },
  );
  for (const { name, input, run } of TOOLS) {
    const { title, description } = content.mcp.tools[name];
    server.registerTool(
      name,
      { title, description, inputSchema: input, annotations: { title, readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } },
      (args) => {
        try {
          return { content: [{ type: "text", text: run(args) }] };
        } catch (e) {
          if (!(e instanceof ToolError)) console.error(`mcp ${name}`, e);
          return { isError: true, content: [{ type: "text", text: e instanceof ToolError ? e.message : "Internal error" }] };
        }
      },
    );
  }
  return server;
}
