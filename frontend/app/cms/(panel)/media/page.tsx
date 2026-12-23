import { MediaLibrary } from "@/components/cms/MediaLibrary";

// The panel is behind a login and loads its data in the browser, so there is nothing to prerender for instant navigation.
export const instant = false;

export default function MediaPage() {
  return <MediaLibrary />;
}
