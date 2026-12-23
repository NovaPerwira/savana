import { getSite } from "@/lib/api";
import { NavbarView } from "./NavbarView";

/** Menu, logo link and booking button come from the CMS (navbars + navigation_items). */
export async function Navbar({ active = "/" }: { active?: string }) {
  const site = await getSite();
  return <NavbarView site={site} active={active} />;
}
