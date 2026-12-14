"use client";

import React, { useState } from "react";
import { Question } from "@/types/database";
import { CheckCircle2, XCircle, Sparkles, Filter } from "lucide-react";
import { BookmarkButton } from "./bookmark-button";

export function CategoryPractice({ questions }: { questions: Question[] }) {
  const [difficultyFilter, setDifficultyFilter] = useState<string>("all");
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});

  const filtered =
    difficultyFilter === "all"
      ? questions
      : questions.filter((q) => q.difficulty === difficultyFilter);

  if (questions.length === 0) {
    return (
      <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-sm text-slate-500">
        No practice questions published yet for this category.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white">
            Category Question Bank ({filtered.length})
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Practice individual questions with instant answer verification and detailed explanations
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold">
          <Filter className="w-3.5 h-3.5 text-slate-400 mr-1" />
          {["all", "easy", "medium", "hard"].map((diff) => (
            <button
              key={diff}
              onClick={() => setDifficultyFilter(diff)}
              className={`px-3 py-1.5 rounded-xl capitalize transition-all ${
                difficultyFilter === diff
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              }`}
            >
              {diff}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500">
          No questions match the selected difficulty filter.
        </div>
      ) : (
        <div className="space-y-5">
          {filtered.map((q, idx) => {
            const chosenOptId = selectedAnswers[q.id];
            const revealed = !!chosenOptId;
            const chosenOpt = q.options?.find((o) => o.id === chosenOptId);

            return (
              <div
                key={q.id}
                className="p-6 sm:p-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4"
              >
                <div className="flex items-center justify-between text-xs pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center flex-wrap gap-2">
                    <span className="font-bold text-slate-500">Q{idx + 1}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 capitalize font-semibold text-slate-600 dark:text-slate-300">
                      {q.difficulty}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-semibold">
                      {q.source_type === "previous_year"
                        ? `PYQ${q.pyq_year ? ` (${q.pyq_year})` : ""}`
                        : q.source_type === "ai_generated"
                          ? "AI Practice"
                          : q.source_type === "current_affairs"
                            ? "Current Affairs"
                            : "Curated"}
                    </span>
                    {q.subject?.name && (
                      <span className="text-slate-400 font-medium">{q.subject.name}</span>
                    )}
                  </div>
                  <BookmarkButton questionId={q.id} />
                </div>

                <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white leading-relaxed whitespace-pre-line">
                  {q.question_text}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options?.map((opt, optIdx) => {
                    const letter = String.fromCharCode(65 + optIdx);
                    const isSelected = chosenOptId === opt.id;

                    let style =
                      "border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-slate-800 dark:text-slate-200 hover:border-indigo-400";

                    if (revealed) {
                      if (opt.is_correct) {
                        style =
                          "border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-semibold ring-1 ring-emerald-500/30";
                      } else if (isSelected && !opt.is_correct) {
                        style =
                          "border-red-500 bg-red-50/80 dark:bg-red-950/50 text-red-900 dark:text-red-200 ring-1 ring-red-500/30";
                      } else {
                        style = "opacity-60 border-slate-200 dark:border-slate-800";
                      }
                    }

                    return (
                      <button
                        key={opt.id}
                        disabled={revealed}
                        onClick={() =>
                          setSelectedAnswers((prev) => ({ ...prev, [q.id]: opt.id }))
                        }
                        className={`p-3.5 rounded-2xl border text-left text-xs sm:text-sm transition-all flex items-center justify-between ${style}`}
                      >
                        <div className="flex items-center space-x-2.5">
                          <span className="w-6 h-6 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 flex items-center justify-center text-xs font-bold shrink-0">
                            {letter}
                          </span>
                          <span>{opt.option_text}</span>
                        </div>
                        {revealed && opt.is_correct && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 ml-2" />
                        )}
                        {revealed && isSelected && !opt.is_correct && (
                          <XCircle className="w-4 h-4 text-red-500 shrink-0 ml-2" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {revealed && (
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm space-y-1.5">
                    <div className="font-bold flex items-center">
                      {chosenOpt?.is_correct ? (
                        <span className="text-emerald-600 dark:text-emerald-400 flex items-center">
                          <CheckCircle2 className="w-4 h-4 mr-1.5" /> Correct!
                        </span>
                      ) : (
                        <span className="text-red-500 flex items-center">
                          <XCircle className="w-4 h-4 mr-1.5" /> Incorrect — see the highlighted answer above.
                        </span>
                      )}
                    </div>
                    {q.explanation && (
                      <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                        {q.explanation}
                      </p>
                    )}
                    {q.source_reference && (
                      <p className="text-[11px] text-slate-400 font-semibold flex items-center pt-1">
                        <Sparkles className="w-3 h-3 mr-1" /> Source: {q.source_reference}
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
