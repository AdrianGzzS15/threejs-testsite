import { Navbar } from "./Navbar";
import { Footer } from "./Footer";

interface SiteLayoutProps {
  children: React.ReactNode;
  /** Navbar surface: dark over the home hero, light on content pages. */
  navTone?: "dark" | "light";
  footer?: "full" | "compact";
}

/** Site chrome shared by every page: skip link, header, main landmark, footer. */
export default function SiteLayout({ children, navTone = "dark", footer = "full" }: SiteLayoutProps) {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-[60] rounded-full bg-white px-5 py-3 font-semibold text-ink-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-3"
      >
        Skip to content
      </a>
      <Navbar tone={navTone} />
      <main id="main" tabIndex={-1} className="focus:outline-none">
        {children}
      </main>
      <Footer variant={footer} />
    </>
  );
}
