import type { Metadata } from "next";
// The panel's own look (same design system as the Bakul CMS). Loaded only for /cms, never for the website.
import "@/components/cms/cms.css";
// Topbar search, dark mode, media cards (parity with the Bakul CMS).
import "@/components/cms/cms-parity.css";
// Article editor: tabs, story builder, SEO panel.
import "@/components/cms/article-editor.css";
// The Savana theme (Bakul layout, Savana colours and fonts). Last, so it wins over the files above.
import "@/components/cms/cms-theme.css";
// Price-menu editor of the Treatments pages.
import "@/components/cms/menu-editor.css";
// Website traffic panel of the dashboard (Google Analytics and Search Console).
import "@/components/cms/traffic.css";

// The admin panel must never be indexed.
export const metadata: Metadata = {
  title: "Savana CMS",
  robots: { index: false, follow: false },
};

// Applies the saved theme before first paint so the panel does not flash light and then dark.
const THEME_INIT = "try{if(localStorage.getItem('cms-theme')==='dark')document.documentElement.dataset.theme='dark'}catch(e){}";

export default function CmsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
      {children}
    </>
  );
}
