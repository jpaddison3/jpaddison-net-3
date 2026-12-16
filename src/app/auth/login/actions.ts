"use server";

import { signIn } from "~/server/auth";
import { assertDemoRoutesEnabled } from "~/server/demo-routes";
import { authLogger } from "~/lib/logger";
import type { ActionState } from "./login-form";

export async function submitEmail(formData: FormData): Promise<ActionState> {
  assertDemoRoutesEnabled();

  const email = formData.get("email") as string;

  if (!email?.trim()) {
    return { error: "Email is required" };
  }

  try {
    await signIn("email", {
      email,
      redirect: false,
    });

    return { success: true as const, email };
  } catch (error) {
    authLogger.error("Sign in error", { error: String(error) });
    return { error: "Failed to send magic link" };
  }
}
