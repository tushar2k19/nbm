import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import { allowRequest, clientIp } from "./server/http/rate-limit";
import { scrubSensitiveErrors, withSecurityHeaders } from "./server/http/security";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!body.includes('"unhandled":true') || !body.includes('"message":"HTTPError"')) {
    return response;
  }

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function authRateLimited(request: Request): Response | null {
  const path = new URL(request.url).pathname;
  const limited =
    request.method === "POST" &&
    (path === "/api/auth/login" ||
      path === "/api/auth/forgot-password" ||
      path === "/api/auth/password-reset");
  if (!limited) return null;
  if (allowRequest(`auth:${clientIp(request)}`, 30, 15 * 60 * 1000)) return null;
  return Response.json(
    { error: "Too many attempts. Wait a few minutes and try again." },
    { status: 429, headers: { "Cache-Control": "no-store", "Retry-After": "900" } },
  );
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const limited = authRateLimited(request);
      if (limited) return withSecurityHeaders(limited);
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      const normalized = await normalizeCatastrophicSsrResponse(response);
      const scrubbed = await scrubSensitiveErrors(normalized);
      return withSecurityHeaders(scrubbed);
    } catch (error) {
      console.error(error);
      return withSecurityHeaders(
        new Response(renderErrorPage(), {
          status: 500,
          headers: { "content-type": "text/html; charset=utf-8" },
        }),
      );
    }
  },
};
