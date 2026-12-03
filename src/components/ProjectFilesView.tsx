import { useState } from "react";
import { Check, Copy, Download } from "lucide-react";
import type { ProjectFileItem } from "../types";

interface ProjectFilesViewProps {
  files: ProjectFileItem[];
  loading: boolean;
  error: string | null;
}

export function ProjectFilesView({
  files,
  loading,
  error,
}: ProjectFilesViewProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copiedFilename, setCopiedFilename] = useState<string | null>(null);

  const activeFile = files[selectedIndex];

  async function handleCopy(file: ProjectFileItem) {
    try {
      await navigator.clipboard.writeText(file.content);
      setCopiedFilename(file.filename);
      setTimeout(() => setCopiedFilename(null), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  }

  function handleDownload(file: ProjectFileItem) {
    const blob = new Blob([file.content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = file.filename.split("/").pop() || file.filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-8">
      <div className="max-w-2xl space-y-2">
        <p className="text-xs font-medium text-slate-500">
          Python 3.10+
          <span className="mx-2" aria-hidden="true">·</span>
          Streamlit
          <span className="mx-2" aria-hidden="true">·</span>
          google-genai SDK
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 text-balance">
          Complete Python &amp; Streamlit Project Files
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          All project files are saved in the workspace root and ready for local
          execution or Streamlit Community Cloud deployment.
        </p>
      </div>

      {loading && (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-sm text-slate-600">
          Loading project files...
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-sm text-red-800">
          {error}
        </div>
      )}

      {!loading && !error && activeFile && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-4 px-4 sm:px-6 py-3 border-b border-slate-200 bg-slate-50">
            <div className="flex items-center gap-1 overflow-x-auto">
              {files.map((file, index) => (
                <button
                  key={file.filename}
                  type="button"
                  onClick={() => setSelectedIndex(index)}
                  className={`px-3 py-1.5 text-xs font-mono rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 ${
                    index === selectedIndex
                      ? "bg-white text-slate-900 border border-slate-200 font-medium"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {file.filename}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleCopy(activeFile)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-md transition-colors duration-150 whitespace-nowrap"
              >
                {copiedFilename === activeFile.filename ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => handleDownload(activeFile)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-sky-600 hover:bg-sky-700 rounded-md transition-colors duration-150 whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Download</span>
              </button>
            </div>
          </div>

          <div className="px-4 sm:px-6 py-3 border-b border-slate-200 text-xs text-slate-600 bg-white">
            {activeFile.description}
          </div>

          <pre className="p-4 sm:p-6 overflow-x-auto text-xs sm:text-sm leading-relaxed text-slate-100 bg-slate-900 font-mono">
            <code>{activeFile.content}</code>
          </pre>
        </div>
      )}
    </div>
  );
}
