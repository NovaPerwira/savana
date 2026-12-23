import Link from "next/link";
import { locate } from "@/lib/cms/pages";

/** Where a resource lives in the panel: Page / Section / Resource, like the Bakul CMS breadcrumb. */
export function Breadcrumb({ resourceKey, label }: { resourceKey: string; label: string }) {
  const where = locate(resourceKey);
  if (!where) return null;

  return (
    <nav className="back" aria-label="Content location">
      <Link href={`/cms/page/${where.page.key}`}>{where.page.label}</Link>
      <span> / </span>
      <Link href={`/cms/page/${where.page.key}?section=${where.section.key}`}>{where.section.label}</Link>
      <span> / {label}</span>
    </nav>
  );
}
