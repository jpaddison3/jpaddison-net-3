import type { Metadata } from "next";
import { Caveat } from "next/font/google";

import { Present } from "./present";

export const metadata: Metadata = {
  title: "To: Will",
  robots: { index: false, follow: false },
};

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-caveat",
});

export default function WillPresentPage() {
  return (
    <main
      className={`${caveat.variable} flex min-h-screen items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_35%,#0f5a43_0%,#06352a_55%,#021a15_100%)] px-3 py-12 font-sans`}
    >
      <Present />
    </main>
  );
}
