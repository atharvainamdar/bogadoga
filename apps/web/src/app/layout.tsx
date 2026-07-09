import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { Nav } from "@/components/nav";
import { ServiceWorkerRegister } from "@/components/sw-register";

export const metadata: Metadata = {
  title: "BogaDoga",
  description: "Trusted books. Warm agents. Real humans.",
};

export const dynamic = "force-dynamic";

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <ServiceWorkerRegister />
        <Nav />
        <main className="mx-auto min-h-screen max-w-6xl px-4 py-8">{children}</main>
        <footer className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-10 text-sm text-stone-600 sm:flex-row sm:items-center sm:justify-between">
          <p>BogaDoga Ltd · UK company 16680732</p>
          <Link href="/trust/rubric" className="font-semibold">
            Trust methodology
          </Link>
        </footer>
      </body>
    </html>
  );
}
