import { PrismaAdapter } from "@auth/prisma-adapter";
import { type DefaultSession, type NextAuthConfig } from "next-auth";
import type { EmailConfig } from "next-auth/providers/email";

import { db } from "~/server/db";
import { authLogger } from "~/lib/logger";

/**
 * Module augmentation for `next-auth` types. Allows us to add custom properties to the `session`
 * object and keep type safety.
 *
 * @see https://next-auth.js.org/getting-started/typescript#module-augmentation
 */
declare module "next-auth" {
  interface Session extends DefaultSession {
    user: {
      id: string;
      // ...other properties
      // role: UserRole;
    } & DefaultSession["user"];
  }

  // interface User {
  //   // ...other properties
  //   // role: UserRole;
  // }
}

/**
 * Options for NextAuth.js used to configure adapters, providers, callbacks, etc.
 *
 * @see https://next-auth.js.org/configuration/options
 */
export const authConfig = {
  providers: [
    // An "email" (magic link) provider written out here rather than imported
    // from next-auth/providers/email: that module wraps the Nodemailer
    // provider, which imports `nodemailer` at load time, and nodemailer isn't
    // installed (every version Auth.js accepts has open advisories). This
    // provider never sends mail anyway; it logs the link.
    {
      id: "email",
      type: "email",
      name: "Email",
      from: "auth@jpaddison.net",
      maxAge: 24 * 60 * 60,
      sendVerificationRequest: async ({ identifier, url, provider }) => {
        // Instead of sending an email, log it for development
        authLogger.info("Authentication Email", {
          to: identifier,
          magicLink: url,
          from: provider.from,
        });
      },
    } satisfies EmailConfig,
  ],
  adapter: PrismaAdapter(db),
  callbacks: {
    session: ({ session, user }) => ({
      ...session,
      user: {
        ...session.user,
        id: user.id,
      },
    }),
  },
} satisfies NextAuthConfig;
