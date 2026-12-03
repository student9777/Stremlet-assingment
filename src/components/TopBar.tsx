import { Download } from "lucide-react";
import type { ActiveTab } from "../types";

interface TopBarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onDownloadAppPy: () => void;
}

export function TopBar({
  activeTab,
  onSelectTab,
  onDownloadAppPy,
}: TopBarProps) {
  const navItems: { id: ActiveTab; label: string }[] = [
    { id: "study", label: "Study Lab" },
    { id: "code", label: "Streamlit Code" },
    { id: "deploy", label: "Deploy Guide" },
  ];

  return (
    <header className="sticky top-0 z-20 bg-[#F8FAFC]/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-5xl mx-auto px-6 sm:px-8 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onSelectTab("study")}
          className="text-lg font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded"
        >
          AI Study Assistant
        </button>

        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-6 overflow-x-auto"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`py-1.5 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                  isActive
                    ? "border-sky-600 text-slate-900"
                    : "border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="shrink-0 hidden sm:flex items-center">
          <button
            type="button"
            onClick={onDownloadAppPy}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-sky-600"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Download app.py</span>
          </button>
        </div>
      </div>
    </header>
  );
}
