"use server";

import { auth, signOut } from "~/server/auth";
import { assertDemoRoutesEnabled } from "~/server/demo-routes";
import { apiLogger } from "~/lib/logger";

export async function submitMessage(formData: FormData) {
  assertDemoRoutesEnabled();

  const session = await auth();
  if (!session?.user) {
    throw new Error("Not authenticated");
  }

  const content = formData.get("message") as string;
  if (!content?.trim()) {
    throw new Error("Message is required");
  }

  // Log the message (same as tRPC version)
  apiLogger.info("Message Submitted (Server Action)", {
    user: session.user.email ?? session.user.name ?? "Unknown",
    content,
    timestamp: new Date().toISOString(),
  });
}

export async function handleSignOut() {
  assertDemoRoutesEnabled();
  await signOut({ redirectTo: "/" });
}
