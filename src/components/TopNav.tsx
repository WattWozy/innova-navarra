"use client";

import { ThemeToggle } from "@/components/ThemeToggle";

export type NavTab = "feed" | "directory" | "connections" | "profile";

interface TopNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  pendingCount: number;
}

const TABS: { id: NavTab; label: string }[] = [
  { id: "feed", label: "Feed" },
  { id: "directory", label: "People" },
  { id: "connections", label: "Connections" },
  { id: "profile", label: "My profile" },
];

export function TopNav({ activeTab, onSelectTab, pendingCount }: TopNavProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface">
      <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-6">
          <button
            type="button"
            onClick={() => onSelectTab("feed")}
            className="flex shrink-0 items-baseline gap-1.5 text-left focus:outline-none"
          >
            <span className="text-lg font-extrabold text-accent">Innova</span>
            <span className="text-lg font-semibold text-ink">Navarra</span>
          </button>

          <nav aria-label="Primary" className="flex items-center gap-1 overflow-x-auto">
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-base transition-colors ${
                    active
                      ? "bg-muted font-semibold text-accent"
                      : "text-ink-3 hover:bg-bg hover:text-ink"
                  }`}
                >
                  <span>{tab.label}</span>
                  {tab.id === "connections" && pendingCount > 0 && (
                    <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-on-accent">
                      {pendingCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <ThemeToggle />
      </div>
    </header>
  );
}
