import SiteLayout from "@/layout";

/** Home: dark navbar over the hero, full footer with newsletter. */
export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return <SiteLayout navTone="dark">{children}</SiteLayout>;
}
