import Link from "next/link";
import { ExternalLink } from "./ExternalLink";
import { site } from "@/data/site";

export const Logo = () => (
  <Link href="/#home" className="logo" aria-label="Brusley home">
    B<span>+</span>
  </Link>
);

export function Footer() {
  return (
    <footer>
      <div className="wrap footer-main">
        <Logo />
        <p>
          Engineering immersive systems
          <br />
          with purpose and precision.
        </p>
        <div className="footer-links">
          <div>
            <span>Navigate</span>
            <Link href="/#about">About</Link>
            <Link href="/#work">Work</Link>
            <Link href="/#projects">Projects</Link>
          </div>
          <div>
            <span>Connect</span>
            {site.email && <a href={`mailto:${site.email}`}>Email</a>}
            {site.linkedin && (
              <ExternalLink href={site.linkedin}>
                LinkedIn
              </ExternalLink>
            )}
            <ExternalLink href={site.github}>
              GitHub
            </ExternalLink>
          </div>
        </div>
      </div>
      <div className="wrap footer-bottom">
        <span>© {new Date().getFullYear()} BRUSLEY</span>
        <a href="#home">Back to top ↑</a>
      </div>
    </footer>
  );
}
