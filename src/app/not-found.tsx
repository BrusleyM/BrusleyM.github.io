import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Arrow } from "@/components/Icons";
import { Nav } from "@/components/Nav";
import { titleFor } from "@/lib/pageMetadata";

export const metadata: Metadata = {
  title: titleFor("Page not found"),
};

export default function NotFound() {
  return (
    <>
      <Nav />
      <main id="content" tabIndex={-1}>
        <section id="home" className="not-found wrap">
          <p className="eyebrow">Error 404</p>
          <h1>
            Page not found<span>.</span>
          </h1>
          <p>There is nothing at this address. It may have moved or been mistyped.</p>
          <Link className="button primary" href="/">
            Go to the home page <Arrow />
          </Link>
        </section>
      </main>
      <Footer />
    </>
  );
}
