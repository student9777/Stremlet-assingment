import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Download,
  Loader2,
  RotateCcw,
  XCircle,
  AlertCircle,
} from "lucide-react";
import type { StudyGuideResponse } from "../types";

const SAMPLE_TOPICS = [
  "Photosynthesis",
  "How Neural Networks Work",
  "Supply and Demand",
  "Black Holes",
];

export function StudyWorkspace() {
  const [topicInput, setTopicInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [guide, setGuide] = useState<StudyGuideResponse | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  async function fetchStudyGuide(topic: string) {
    const cleanTopic = topic.trim();
    if (!cleanTopic) {
      setError("Please enter an educational topic to begin.");
      return;
    }

    setLoading(true);
    setError(null);
    setQuizSubmitted(false);
    setSelectedAnswers({});

    try {
      const response = await fetch("/api/study", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: cleanTopic }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Unable to generate study guide.");
      }

      setGuide(data as StudyGuideResponse);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while contacting Gemini."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    fetchStudyGuide(topicInput);
  }

  function handleQuickTopic(sample: string) {
    setTopicInput(sample);
    fetchStudyGuide(sample);
  }

  function handleSelectOption(questionIndex: number, optionIndex: number) {
    if (quizSubmitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionIndex]: optionIndex }));
  }

  function handleResetQuiz() {
    setSelectedAnswers({});
    setQuizSubmitted(false);
  }

  function handleExportMarkdown() {
    if (!guide) return;
    const lines = [
      `# ${guide.topicTitle}`,
      "",
      "## Simple Explanation",
      guide.explanation,
      "",
      "## Short Summary",
      guide.summary,
      "",
      "## 5 Important Points",
      ...guide.importantPoints.slice(0, 5).map((pt, i) => `${i + 1}. ${pt}`),
      "",
      "## 5 Practice MCQs",
      ...guide.mcqs.slice(0, 5).flatMap((q, i) => [
        `### Q${i + 1}. ${q.question}`,
        ...q.options.map(
          (opt, idx) => `- ${String.fromCharCode(65 + idx)}. ${opt}`
        ),
        `**Answer:** ${String.fromCharCode(65 + q.correctIndex)}. ${q.options[q.correctIndex]}`,
        `*Why:* ${q.explanation}`,
        "",
      ]),
    ];

    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${guide.topicTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-notes.md`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const mcqs = guide?.mcqs.slice(0, 5) ?? [];
  const score = mcqs.reduce((acc, q, idx) => {
    return acc + (selectedAnswers[idx] === q.correctIndex ? 1 : 0);
  }, 0);

  return (
    <div className="space-y-10">
      {/* Hero / Topic Input Section */}
      <section className="space-y-6">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-medium text-slate-500">
            Simple English
            <span className="mx-2" aria-hidden="true">·</span>
            Short Summary
            <span className="mx-2" aria-hidden="true">·</span>
            5 Key Points
            <span className="mx-2" aria-hidden="true">·</span>
            5 MCQs
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
            Learn any educational topic in minutes
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Type any subject below to generate beginner-friendly study notes and a
            5-question self-check quiz powered by Google Gemini. You can also view
            or download the complete Python &amp; Streamlit source files from the
            navigation bar.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4"
        >
          <div className="flex flex-col sm:flex-row gap-3">
            <label htmlFor="study-topic-input" className="sr-only">
              Educational topic
            </label>
            <input
              id="study-topic-input"
              type="text"
              value={topicInput}
              onChange={(e) => setTopicInput(e.target.value)}
              placeholder="Enter any topic (e.g., Photosynthesis, Quantum Computing, World War II)"
              className="flex-1 min-h-[44px] px-4 py-2.5 text-base text-slate-900 placeholder:text-slate-400 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-sky-600 focus:ring-2 focus:ring-sky-600/20"
            />
            <button
              type="submit"
              disabled={loading}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 disabled:opacity-60 disabled:cursor-not-allowed rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-sky-600"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <span>Generate Study Guide</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </>
              )}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-slate-500">
            <span>Try a topic:</span>
            {SAMPLE_TOPICS.map((sample) => (
              <button
                key={sample}
                type="button"
                disabled={loading}
                onClick={() => handleQuickTopic(sample)}
                className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                {sample}
              </button>
            ))}
          </div>
        </form>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-800"
          >
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-semibold">Unable to generate study guide</p>
              <p className="mt-0.5 text-red-700">{error}</p>
            </div>
          </div>
        )}
      </section>

      {/* Empty State before first generation */}
      {!guide && !loading && !error && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-2">
            <p className="text-sm font-semibold text-slate-900">
              01. Simple English &amp; Summary
            </p>
            <p className="text-sm text-slate-600 leading-relaxed">
              Complex ideas are broken down into clear, everyday English paragraphs
              alongside a concise 2–3 sentence summary you can review before class.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-2">
            <p className="text-sm font-semibold text-slate-900">
              02. 5 Key Points &amp; Interactive Quiz
            </p>
            <p className="text-sm text-slate-600 leading-relaxed">
              Lock in what matters with 5 numbered takeaways and test yourself with
              5 auto-graded multiple-choice questions and explanations.
            </p>
          </div>
        </section>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <section
          aria-live="polite"
          className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6 animate-pulse"
        >
          <div className="h-7 w-56 bg-slate-200 rounded" />
          <div className="space-y-3">
            <div className="h-4 w-full bg-slate-100 rounded" />
            <div className="h-4 w-11/12 bg-slate-100 rounded" />
            <div className="h-4 w-4/5 bg-slate-100 rounded" />
          </div>
          <div className="h-20 w-full bg-slate-100 rounded-lg" />
        </section>
      )}

      {/* Generated Study Guide */}
      {guide && !loading && (
        <article className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Generated Study Guide
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                {guide.topicTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={handleExportMarkdown}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Export Notes (.md)</span>
            </button>
          </div>

          {/* 1. Simple English Explanation */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-4">
            <h3 className="text-lg font-semibold text-slate-900">
              01. Explanation in Simple English
            </h3>
            <div className="space-y-4 text-base text-slate-700 leading-relaxed max-w-[70ch]">
              {guide.explanation
                .split(/\n\s*\n/)
                .filter(Boolean)
                .map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
            </div>
          </section>

          {/* 2. Short Summary + 3. 5 Important Points */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <section className="lg:col-span-5 bg-slate-100/80 border border-slate-200 rounded-xl p-6 space-y-3">
              <h3 className="text-lg font-semibold text-slate-900">
                02. Short Summary
              </h3>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                {guide.summary}
              </p>
            </section>

            <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h3 className="text-lg font-semibold text-slate-900">
                03. Five Important Points
              </h3>
              <ol className="space-y-3">
                {guide.importantPoints.slice(0, 5).map((point, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-sm sm:text-base text-slate-700 leading-relaxed"
                  >
                    <span className="font-mono text-xs font-medium text-sky-700 bg-sky-50 border border-sky-200 rounded px-2 py-0.5 mt-0.5 tabular-nums shrink-0">
                      0{idx + 1}
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          {/* 4. 5 Interactive MCQs */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-200 pb-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  04. Practice Quiz (5 MCQs)
                </h3>
                <p className="text-sm text-slate-600 mt-0.5">
                  Choose one answer per question, then click Check Answers.
                </p>
              </div>
              {quizSubmitted && (
                <div className="text-sm font-semibold text-slate-900 font-mono tabular-nums bg-slate-100 border border-slate-200 rounded-lg px-3.5 py-2 shrink-0">
                  Score: {score} / {mcqs.length}
                </div>
              )}
            </div>

            <div className="space-y-8">
              {mcqs.map((mcq, qIdx) => {
                const chosen = selectedAnswers[qIdx];
                const isCorrect = chosen === mcq.correctIndex;
                const isUnanswered = chosen === undefined;

                return (
                  <div key={qIdx} className="space-y-3">
                    <p className="text-base font-medium text-slate-900">
                      <span className="font-mono text-sm text-slate-500 mr-2 tabular-nums">
                        Q{qIdx + 1}.
                      </span>
                      {mcq.question}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {mcq.options.slice(0, 4).map((option, optIdx) => {
                        const isSelected = chosen === optIdx;
                        const isRightOption = optIdx === mcq.correctIndex;

                        let buttonStyle =
                          "bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100";
                        if (!quizSubmitted && isSelected) {
                          buttonStyle =
                            "bg-sky-50 border-sky-600 text-slate-900 ring-1 ring-sky-600";
                        } else if (quizSubmitted) {
                          if (isRightOption) {
                            buttonStyle =
                              "bg-emerald-50 border-emerald-600 text-emerald-950";
                          } else if (isSelected && !isRightOption) {
                            buttonStyle =
                              "bg-red-50 border-red-500 text-red-950";
                          } else {
                            buttonStyle =
                              "bg-slate-50 border-slate-200 text-slate-500";
                          }
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            disabled={quizSubmitted}
                            onClick={() => handleSelectOption(qIdx, optIdx)}
                            className={`min-h-[44px] text-left px-4 py-2.5 text-sm border rounded-lg transition-colors duration-150 flex items-start gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${buttonStyle}`}
                          >
                            <span className="font-mono text-xs font-medium mt-0.5 shrink-0">
                              {String.fromCharCode(65 + optIdx)}.
                            </span>
                            <span className="leading-snug">{option}</span>
                          </button>
                        );
                      })}
                    </div>

                    {quizSubmitted && (
                      <div
                        className={`p-3.5 rounded-lg border text-sm flex items-start gap-2.5 ${
                          isCorrect
                            ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                            : isUnanswered
                              ? "bg-amber-50 border-amber-200 text-amber-900"
                              : "bg-red-50 border-red-200 text-red-900"
                        }`}
                      >
                        {isCorrect ? (
                          <CheckCircle2
                            className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                        ) : (
                          <XCircle
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              isUnanswered ? "text-amber-700" : "text-red-700"
                            }`}
                            aria-hidden="true"
                          />
                        )}
                        <div className="space-y-1">
                          <p className="font-semibold">
                            {isCorrect
                              ? "Correct"
                              : isUnanswered
                                ? `Not answered · Correct answer: ${String.fromCharCode(65 + mcq.correctIndex)}`
                                : `Incorrect · Correct answer: ${String.fromCharCode(65 + mcq.correctIndex)}`}
                          </p>
                          <p className="text-slate-700">{mcq.explanation}</p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-200">
              {!quizSubmitted ? (
                <button
                  type="button"
                  onClick={() => setQuizSubmitted(true)}
                  className="min-h-[44px] px-5 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors duration-150 whitespace-nowrap"
                >
                  Check Answers
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleResetQuiz}
                  className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors duration-150 whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Try Quiz Again</span>
                </button>
              )}
            </div>
          </section>
        </article>
      )}
    </div>
  );
}
