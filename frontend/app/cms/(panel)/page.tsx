import { Dashboard } from "@/components/cms/Dashboard";

// The panel is behind a login and loads its data in the browser, so there is nothing to prerender for instant navigation.
export const instant = false;

export default function CmsDashboardPage() {
  return <Dashboard />;
}
