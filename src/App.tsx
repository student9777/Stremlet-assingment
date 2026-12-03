/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from "react";
import { TopBar } from "./components/TopBar";
import { StudyWorkspace } from "./components/StudyWorkspace";
import { ProjectFilesView } from "./components/ProjectFilesView";
import { DeployGuideView } from "./components/DeployGuideView";
import type { ActiveTab, ProjectFileItem } from "./types";

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("study");
  const [files, setFiles] = useState<ProjectFileItem[]>([]);
  const [filesLoading, setFilesLoading] = useState(true);
  const [filesError, setFilesError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadProjectFiles() {
      try {
        const res = await fetch("/api/project-files");
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error || "Could not load Streamlit project files.");
        }
        if (!cancelled) {
          setFiles(data.files ?? []);
        }
      } catch (err: unknown) {
        if (!cancelled) {
          setFilesError(
            err instanceof Error ? err.message : "Failed to load project files."
          );
        }
      } finally {
        if (!cancelled) {
          setFilesLoading(false);
        }
      }
    }
    loadProjectFiles();
    return () => {
      cancelled = true;
    };
  }, []);

  function handleDownloadAppPy() {
    const appPy = files.find((f) => f.filename === "app.py");
    if (!appPy) {
      setActiveTab("code");
      return;
    }
    const blob = new Blob([appPy.content], { type: "text/x-python;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "app.py";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onDownloadAppPy={handleDownloadAppPy}
      />

      <main className="flex-1 w-full max-w-5xl mx-auto px-6 sm:px-8 py-10 sm:py-12">
        {activeTab === "study" && <StudyWorkspace />}
        {activeTab === "code" && (
          <ProjectFilesView
            files={files}
            loading={filesLoading}
            error={filesError}
          />
        )}
        {activeTab === "deploy" && <DeployGuideView />}
      </main>

      <footer className="border-t border-slate-200 bg-white/60">
        <div className="max-w-5xl mx-auto px-6 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>AI Study Assistant</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveTab("code")}
              className="hover:text-slate-900 transition-colors"
            >
              View app.py &amp; requirements.txt
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("deploy")}
              className="hover:text-slate-900 transition-colors"
            >
              Deployment Guide
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
