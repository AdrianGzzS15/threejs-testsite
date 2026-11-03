import SiteLayout from "@/layout";

/** Content pages: light navbar, compact footer. */
export default function ContentLayout({ children }: { children: React.ReactNode }) {
  return (
    <SiteLayout navTone="light" footer="compact">
      {children}
    </SiteLayout>
  );
}
