// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const mocks = vi.hoisted(() => {
  const logger = () => ({
    debug: vi.fn(),
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  });
  return {
    env: {
      ENABLE_DEMO_ROUTES: undefined as string | undefined,
      NODE_ENV: "test",
      NEXT_PUBLIC_LOG_LEVEL: "info",
    },
    auth: vi.fn(),
    signIn: vi.fn(),
    signOut: vi.fn(),
    authGET: vi.fn(),
    authPOST: vi.fn(),
    apiLogger: logger(),
    authLogger: logger(),
    trpcLogger: logger(),
  };
});

vi.mock("~/env", () => ({ env: mocks.env }));
vi.mock("~/server/db", () => ({ db: {} }));
vi.mock("~/lib/logger", () => ({
  apiLogger: mocks.apiLogger,
  authLogger: mocks.authLogger,
  trpcLogger: mocks.trpcLogger,
}));
vi.mock("~/server/auth", () => ({
  auth: mocks.auth,
  signIn: mocks.signIn,
  signOut: mocks.signOut,
  handlers: { GET: mocks.authGET, POST: mocks.authPOST },
}));

import * as loginPageModule from "~/app/auth/login/page";
import * as protectedPageModule from "~/app/protected/page";
import * as authRoute from "~/app/api/auth/[...nextauth]/route";
import * as trpcRoute from "~/app/api/trpc/[trpc]/route";
import { submitEmail } from "~/app/auth/login/actions";
import LoginPage from "~/app/auth/login/page";
import { handleSignOut, submitMessage } from "~/app/protected/actions";
import ProtectedPage from "~/app/protected/page";
import { demoRoutesEnabled } from "~/server/demo-routes";

/** The error Next's notFound() throws, which Next renders as a 404. */
function isNotFoundError(error: unknown): boolean {
  return (
    error instanceof Error &&
    "digest" in error &&
    String(error.digest).startsWith("NEXT_HTTP_ERROR_FALLBACK;404")
  );
}

async function expectRedirect(fn: () => unknown, location: string) {
  let thrown: unknown;
  try {
    await fn();
  } catch (error) {
    thrown = error;
  }
  expect(thrown).toBeInstanceOf(Error);
  expect(String((thrown as { digest?: unknown }).digest)).toContain(
    `;${location};`,
  );
}

async function expectNotFound(fn: () => unknown) {
  let thrown: unknown;
  try {
    await fn();
  } catch (error) {
    thrown = error;
  }
  expect(isNotFoundError(thrown)).toBe(true);
}

function formData(fields: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

const helloUrl = `http://localhost/api/trpc/post.hello?input=${encodeURIComponent(
  JSON.stringify({ json: { text: "x" } }),
)}`;

beforeEach(() => {
  vi.clearAllMocks();
  mocks.env.ENABLE_DEMO_ROUTES = undefined;
  mocks.auth.mockResolvedValue({ user: { id: "u1", email: "a@b.c" } });
  mocks.authGET.mockResolvedValue(new Response("auth ok"));
  mocks.authPOST.mockResolvedValue(new Response("auth ok"));
});

describe("gated pages", () => {
  it("are rendered per request so the flag is read at runtime, not build time", () => {
    expect(loginPageModule.dynamic).toBe("force-dynamic");
    expect(protectedPageModule.dynamic).toBe("force-dynamic");
  });
});

describe("demoRoutesEnabled", () => {
  it.each([
    [undefined, false],
    ["", false],
    ["false", false],
    ["1", false],
    ["TRUE", false],
    ["true", true],
  ])("ENABLE_DEMO_ROUTES=%j -> %s", (value, expected) => {
    mocks.env.ENABLE_DEMO_ROUTES = value;
    expect(demoRoutesEnabled()).toBe(expected);
  });
});

describe("with demo routes off (the default)", () => {
  it.each(["GET", "POST"] as const)(
    "/api/auth/[...nextauth] %s returns 404 without calling Auth.js",
    async (method) => {
      for (const path of ["providers", "csrf", "signin/email"]) {
        const res = await authRoute[method](
          new NextRequest(`http://localhost/api/auth/${path}`, { method }),
        );
        expect(res.status).toBe(404);
      }
      expect(mocks.authGET).not.toHaveBeenCalled();
      expect(mocks.authPOST).not.toHaveBeenCalled();
    },
  );

  it.each(["GET", "POST"] as const)(
    "/api/trpc/[trpc] %s returns 404",
    async (method) => {
      const res = await trpcRoute[method](
        new NextRequest(helloUrl, { method }),
      );
      expect(res.status).toBe(404);
      expect(await res.text()).not.toContain("Hello");
    },
  );

  it("the login page 404s", async () => {
    await expectNotFound(() => LoginPage());
  });

  it("the protected page 404s before reading the session", async () => {
    await expectNotFound(() => ProtectedPage());
    expect(mocks.auth).not.toHaveBeenCalled();
  });

  it("submitEmail refuses without starting a sign-in", async () => {
    await expectNotFound(() => submitEmail(formData({ email: "a@b.c" })));
    expect(mocks.signIn).not.toHaveBeenCalled();
  });

  it("submitMessage refuses without logging the message", async () => {
    await expectNotFound(() => submitMessage(formData({ message: "hi" })));
    expect(mocks.auth).not.toHaveBeenCalled();
    expect(mocks.apiLogger.info).not.toHaveBeenCalled();
  });

  it("handleSignOut refuses without signing out", async () => {
    await expectNotFound(() => handleSignOut());
    expect(mocks.signOut).not.toHaveBeenCalled();
  });
});

describe("with ENABLE_DEMO_ROUTES=true", () => {
  beforeEach(() => {
    mocks.env.ENABLE_DEMO_ROUTES = "true";
  });

  it("/api/auth/[...nextauth] passes GET and POST through to Auth.js", async () => {
    const get = await authRoute.GET(
      new NextRequest("http://localhost/api/auth/providers"),
    );
    const post = await authRoute.POST(
      new NextRequest("http://localhost/api/auth/signin/email", {
        method: "POST",
      }),
    );
    expect(await get.text()).toBe("auth ok");
    expect(await post.text()).toBe("auth ok");
    expect(mocks.authGET).toHaveBeenCalledOnce();
    expect(mocks.authPOST).toHaveBeenCalledOnce();
  });

  it("/api/trpc/[trpc] serves post.hello", async () => {
    const res = await trpcRoute.GET(new NextRequest(helloUrl));
    expect(res.status).toBe(200);
    expect(await res.text()).toContain("Hello x");
  });

  it("submitEmail starts an email sign-in", async () => {
    mocks.signIn.mockResolvedValue(undefined);
    await expect(submitEmail(formData({ email: "a@b.c" }))).resolves.toEqual({
      success: true,
      email: "a@b.c",
    });
    expect(mocks.signIn).toHaveBeenCalledWith("email", {
      email: "a@b.c",
      redirect: false,
    });
  });

  it("submitMessage logs the message for a signed-in user", async () => {
    await submitMessage(formData({ message: "hi" }));
    expect(mocks.apiLogger.info).toHaveBeenCalledOnce();
  });

  it("submitMessage rejects a session without a user", async () => {
    mocks.auth.mockResolvedValue({ expires: "2099-01-01" });
    await expect(submitMessage(formData({ message: "hi" }))).rejects.toThrow(
      "Not authenticated",
    );
    expect(mocks.apiLogger.info).not.toHaveBeenCalled();
  });

  it("the protected page redirects a session without a user to login", async () => {
    mocks.auth.mockResolvedValue({ expires: "2099-01-01" });
    await expectRedirect(() => ProtectedPage(), "/auth/login");
  });

  it("the protected page renders for a signed-in user", async () => {
    await expect(ProtectedPage()).resolves.toBeTruthy();
  });

  it("the login page renders", () => {
    expect(LoginPage()).toBeTruthy();
  });

  it("handleSignOut signs out", async () => {
    await handleSignOut();
    expect(mocks.signOut).toHaveBeenCalledWith({ redirectTo: "/" });
  });
});
