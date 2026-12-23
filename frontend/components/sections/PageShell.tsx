import type { ReactNode } from "react";
import { Footer } from "./Footer";

/**
 * Shared frame for the inner pages. Every page renders its own hero with the
 * floating <Navbar /> inside, so the shell only adds the container and footer.
 */
export function PageShell({ active, children }: { active: string; children: ReactNode }) {
  return (
    <main className="flex w-full flex-col items-start overflow-x-clip">
      {children}
      <Footer active={active} />
    </main>
  );
}
