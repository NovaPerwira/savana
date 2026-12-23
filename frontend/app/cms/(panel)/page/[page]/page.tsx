import { notFound } from "next/navigation";
import { PageView } from "@/components/cms/PageView";
import { PAGES, findPage } from "@/lib/cms/pages";

// The panel is behind a login and loads its data in the browser, so there is nothing to prerender for instant navigation.
export const instant = false;

export function generateStaticParams() {
  return PAGES.map((p) => ({ page: p.key }));
}

/** `/cms/page/home`, `/cms/page/about`, ...: one website page, with a dropdown of its sections. */
export default async function CmsPage({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  const found = findPage(page);
  if (!found) notFound();
  return <PageView page={found} />;
}
