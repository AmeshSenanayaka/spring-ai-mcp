"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Dashboard" },
  { href: "/movies", label: "Movies" },
  { href: "/actors", label: "Actors" },
  { href: "/directors", label: "Directors" },
  { href: "/chat", label: "MCP Chat" },
];

export function SidebarNav() {
  const pathname = usePathname();

  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-zinc-800 bg-[#252525]">
      <div className="border-b border-zinc-800 px-4 py-4">
        <div className="flex items-center gap-2">
          <span className="text-xl" aria-hidden>
            ◇
          </span>
          <div>
            <p className="text-sm font-semibold tracking-tight text-zinc-100">
              Graph Assistant
            </p>
            <p className="text-xs text-zinc-500">Movies · MCP</p>
          </div>
        </div>
      </div>
      <nav className="flex flex-1 flex-col gap-0.5 p-2">
        {links.map(({ href, label }) => {
          const active =
            href === "/"
              ? pathname === "/"
              : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={`rounded-lg px-3 py-2 text-sm transition-colors ${
                active
                  ? "bg-zinc-700/80 text-orange-200"
                  : "text-zinc-300 hover:bg-zinc-800/80 hover:text-zinc-100"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-zinc-800 p-3 text-xs text-zinc-500">
        REST: movies-service · Chat: movies-mcp-client
      </div>
    </aside>
  );
}
