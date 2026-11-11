import type { Metadata } from "next";
import { NotFound } from "@/components/sections/NotFound";

// Kept out of search results, with no address of its own to list.
export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
  alternates: { canonical: null },
};

/** Shown for any address that isn't a page (exported as 404.html). */
export default function NotFoundPage() {
  return <NotFound />;
}
