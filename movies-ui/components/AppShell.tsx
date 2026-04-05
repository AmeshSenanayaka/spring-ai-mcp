import type { ReactNode } from "react";
import { SidebarNav } from "./SidebarNav";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-[#1a1a1a] text-zinc-100">
      <SidebarNav />
      <main className="flex min-h-screen min-w-0 flex-1 flex-col">{children}</main>
    </div>
  );
}
