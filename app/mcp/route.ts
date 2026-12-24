// https://www.niloo.dev/mcp: the portfolio as an MCP server (Streamable HTTP, stateless, JSON answers).
// Public and read-only, so any origin may call it. A person who opens it in a browser goes to the page about it.
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { createServer } from "@/lib/mcp/server";

export const runtime = "nodejs";

const MAX_BODY = 64 * 1024;
const PAGE = "/projects/niloo-mcp";
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Authorization, Mcp-Protocol-Version, Mcp-Session-Id, Last-Event-ID",
  "Access-Control-Expose-Headers": "Mcp-Protocol-Version, Mcp-Session-Id",
  "Access-Control-Max-Age": "86400",
};
const open = (res: Response) => {
  for (const [k, v] of Object.entries(CORS)) res.headers.set(k, v);
  res.headers.set("Cache-Control", "no-store");
  return res;
};
const notAllowed = () =>
  open(
    Response.json(
      { jsonrpc: "2.0", error: { code: -32000, message: "Method not allowed: this server is stateless, use POST" }, id: null },
      { status: 405, headers: { Allow: "GET, POST, OPTIONS" } },
    ),
  );

export async function POST(request: Request) {
  const server = createServer();
  const transport = new WebStandardStreamableHTTPServerTransport({ enableJsonResponse: true, maxRequestBodySize: MAX_BODY });
  try {
    await server.connect(transport);
    return open(await transport.handleRequest(request));
  } catch (e) {
    console.error("mcp", e);
    return open(Response.json({ jsonrpc: "2.0", error: { code: -32603, message: "Internal error" }, id: null }, { status: 500 }));
  } finally {
    // With JSON answers the response is complete here; a stream would still be open.
    await server.close();
  }
}

export function GET(request: Request) {
  // An MCP client asks for a stream of server messages: there is none. Anyone else wants to know what this is.
  if (request.headers.get("accept")?.includes("text/event-stream")) return notAllowed();
  return open(new Response(null, { status: 307, headers: { Location: PAGE } }));
}
export const DELETE = notAllowed;
export const OPTIONS = () => open(new Response(null, { status: 204 }));
