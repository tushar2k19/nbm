const LEAK =
  /access denied|ER_[A-Z0-9_]+|ECONNREFUSED|ECONNRESET|sql syntax|mysql|JWT_SECRET|\/home\/|\/app\/|at async /i;

export function withSecurityHeaders(response: Response): Response {
  const headers = new Headers(response.headers);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "SAMEORIGIN");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  if (process.env.NODE_ENV === "production") {
    headers.set("Strict-Transport-Security", "max-age=15552000; includeSubDomains");
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

/** Replace driver and filesystem details in JSON error bodies. */
export async function scrubSensitiveErrors(response: Response): Promise<Response> {
  if (response.status < 400) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const text = await response.clone().text();
  if (!LEAK.test(text)) return response;

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return new Response(JSON.stringify({ error: "Request failed" }), {
      status: response.status,
      headers: response.headers,
    });
  }

  if (body && typeof body === "object" && "error" in body) {
    (body as { error: string }).error = "Request failed";
  }

  const headers = new Headers(response.headers);
  headers.set("content-type", "application/json; charset=utf-8");
  return new Response(JSON.stringify(body), { status: response.status, headers });
}
