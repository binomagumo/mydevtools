"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { getToolByHref, getToolsByCategory, toolCategories, type ToolCategory } from "@/lib/tools";
import { cn } from "@/lib/utils";

export function AppSidebar() {
  const pathname = usePathname();
  const activeCategory = getToolByHref(pathname)?.category ?? "JSON";
  const [openCategory, setOpenCategory] = useState<ToolCategory | null>(activeCategory);

  useEffect(() => {
    setOpenCategory(activeCategory);
  }, [pathname, activeCategory]);

  return (
    <aside className="hidden min-h-0 w-[230px] shrink-0 border-r border-border bg-sidebar lg:block">
      <nav aria-label="Tools" className="flex h-full min-h-0 min-w-0 flex-col gap-1 overflow-y-auto px-3 py-3">
        {toolCategories.map((category) => {
          const expanded = openCategory === category;
          const categoryTools = getToolsByCategory(category);

          return (
            <div key={category} className="min-w-0">
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls={`sidebar-${category.toLowerCase()}`}
                onClick={() => setOpenCategory(expanded ? null : category)}
                className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-[11px] font-medium uppercase tracking-[0.12em] text-muted transition-colors hover:bg-panel hover:text-foreground"
              >
                <span className="flex-1">{category}</span>
                <span className="text-[10px] tabular-nums">{categoryTools.length}</span>
                <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", expanded && "rotate-180")} />
              </button>
              <ul id={`sidebar-${category.toLowerCase()}`} className={cn("mt-0.5 space-y-0.5", !expanded && "hidden")}>
                {categoryTools.map((tool) => {
                  const active = pathname === tool.href;
                  const Icon = tool.icon;

                  return (
                    <li key={tool.id}>
                      <Link
                        href={tool.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "relative flex min-w-0 items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors",
                          active
                            ? "bg-panel-elevated text-foreground"
                            : "text-secondary hover:bg-panel hover:text-foreground",
                        )}
                      >
                        {active ? (
                          <span className="absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full bg-accent" />
                        ) : null}
                        <Icon
                          className={cn(
                            "h-4 w-4 shrink-0",
                            active ? "text-accent" : "text-muted",
                          )}
                        />
                        <span className="truncate">{tool.name}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
