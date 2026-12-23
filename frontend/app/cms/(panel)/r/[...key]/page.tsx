import { Suspense } from "react";
import { ResourceRoute } from "@/components/cms/ResourceRoute";

// The panel is behind a login and loads its data in the browser, so there is nothing to prerender for instant navigation.
export const instant = false;

// Reading the route params happens in the client component; Suspense keeps the page prerenderable.
export default function ResourcePage() {
  return (
    <Suspense fallback={null}>
      <ResourceRoute />
    </Suspense>
  );
}
