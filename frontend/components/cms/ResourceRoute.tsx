"use client";

import { useParams } from "next/navigation";
import { ResourceManager } from "@/components/cms/ResourceManager";
import { findResource } from "@/lib/cms/resources";

export function ResourceRoute() {
  const { key } = useParams<{ key: string[] }>();
  const resource = findResource(key.join("/"));

  if (!resource) return <p className="text-stone-600">Unknown section.</p>;
  // `key` resets the form state when moving between sections.
  return <ResourceManager key={resource.key} resource={resource} />;
}
