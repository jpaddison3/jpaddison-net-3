import Link from "next/link";
import { assertDemoRoutesEnabled } from "~/server/demo-routes";
import { submitEmail } from "./actions";
import { LoginForm } from "./login-form";

function BackToHome() {
  return (
    <div className="mt-6 text-center">
      <Link
        href="/"
        className="text-sm text-blue-600 hover:text-blue-800 hover:underline"
      >
        ← Back to homepage
      </Link>
    </div>
  );
}

// Check ENABLE_DEMO_ROUTES per request rather than baking the result into a
// prerendered page at build time.
export const dynamic = "force-dynamic";

export default function LoginPage() {
  assertDemoRoutesEnabled();

  return (
    <main className="min-h-screen bg-gray-50 font-serif">
      <div className="container mx-auto max-w-md px-4 py-32">
        <div className="rounded-lg bg-white p-8 shadow-sm">
          <div className="mb-6 text-center">
            <h1 className="mb-2 font-sans text-2xl font-bold text-gray-800">
              Sign in
            </h1>
            <p className="text-gray-600">
              Enter your email to receive a magic link
            </p>
          </div>

          <LoginForm submitEmail={submitEmail} />

          <BackToHome />
        </div>
      </div>
    </main>
  );
}
