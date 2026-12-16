import { notFound } from "next/navigation";

import { env } from "~/env";

/**
 * The T3 starter's demo surfaces (magic-link login, /protected, and the
 * Auth.js and tRPC API routes) stay in the repo but are off unless
 * ENABLE_DEMO_ROUTES is exactly "true".
 *
 * Compare the raw string here rather than transforming it in the env schema:
 * with SKIP_ENV_VALIDATION the schema doesn't run, and a transformed boolean
 * would arrive as the string "false", which is truthy.
 */
export function demoRoutesEnabled(): boolean {
  return env.ENABLE_DEMO_ROUTES === "true";
}

/**
 * For pages and server actions. A page that 404s doesn't stop Next from
 * running server actions posted to it, so each action must call this itself.
 */
export function assertDemoRoutesEnabled(): void {
  if (!demoRoutesEnabled()) {
    notFound();
  }
}

/** Wraps a route handler so it returns 404 while demo routes are off. */
export function gateDemoRouteHandler<Req extends Request>(
  handler: (req: Req) => Response | Promise<Response>,
): (req: Req) => Promise<Response> {
  return async (req) => {
    if (!demoRoutesEnabled()) {
      return new Response("Not Found", { status: 404 });
    }
    return handler(req);
  };
}
