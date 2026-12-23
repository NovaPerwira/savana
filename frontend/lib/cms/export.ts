import { api } from "@/lib/cms/session";

/** Downloads every content table as one JSON file, drafts and inactive rows included (`GET /admin/export`). */
export async function downloadExport() {
  const data = await api.get<unknown>("/admin/export");
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `savana-content-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}
