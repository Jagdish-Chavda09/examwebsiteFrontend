import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  Award,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ArrowLeft,
  Sparkles,
  Clock,
  BookOpen,
  Check,
  X,
  Share2,
} from "lucide-react";
import { SERVER } from "../../config/config.js";
import Navbar from "../shared/Navbar.jsx";

export default function ExamResult() {
  const { submissionId } = useParams();
  const navigate = useNavigate();

  const [resultData, setResultData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchResult = async () => {
      setIsLoading(true);
      try {
        const res = await fetch(
          `${SERVER}/api/v1/user/exam/result/${submissionId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Failed to load examination results");
        }

        setResultData(data.data);
      } catch (err) {
        toast.error(err.message);
        navigate("/dashboard", { replace: true });
      } finally {
        setIsLoading(false);
      }
    };

    fetchResult();
  }, [submissionId]);

  if (isLoading || !resultData) {
    return (
      <div className="min-h-screen bg-[#070b19] flex items-center justify-center text-slate-100">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-blue-300/60 font-mono">
            Loading your examination score & AI explanations...
          </p>
        </div>
      </div>
    );
  }

  const { submission, questionsReview } = resultData;
  const isPassed = submission.passed;

  return (
    <div className="min-h-screen bg-[#070b19] text-slate-100 flex flex-col relative overflow-hidden">
      {/* Background ambient lighting */}
      <div
        className={`absolute top-10 left-1/4 w-96 h-96 rounded-full blur-3xl pointer-events-none ${
          isPassed ? "bg-emerald-600/15" : "bg-rose-600/15"
        }`}
      />
      <div className="absolute top-1/2 right-10 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 relative z-10 space-y-8">
        {/* Navigation Breadcrumb */}
        <div>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs text-blue-300/70 hover:text-white transition-colors group mb-3"
          >
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
            <span>Return to Dashboard</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Examination Score & Performance
          </h1>
          <p className="text-xs sm:text-sm text-blue-200/60 mt-1">
            Subject: {submission.subject?.name} ({submission.subject?.code}) • {submission.exam?.title}
          </p>
        </div>

        {/* Score Summary Card */}
        <div
          className={`rounded-3xl p-6 sm:p-8 backdrop-blur-md border shadow-2xl relative overflow-hidden ${
            isPassed
              ? "bg-linear-to-r from-emerald-950/40 via-[#0d152d]/90 to-blue-950/40 border-emerald-500/40 shadow-emerald-950/30"
              : "bg-linear-to-r from-rose-950/40 via-[#0d152d]/90 to-purple-950/40 border-rose-500/40 shadow-rose-950/30"
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
            <div className="flex items-center gap-5">
              <div
                className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl flex flex-col items-center justify-center border shadow-xl shrink-0 ${
                  isPassed
                    ? "bg-emerald-950/60 border-emerald-500/50 text-emerald-300 shadow-emerald-950/50"
                    : "bg-rose-950/60 border-rose-500/50 text-rose-300 shadow-rose-950/50"
                }`}
              >
                <span className="text-2xl sm:text-3xl font-black">
                  {submission.percentage}%
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider">
                  {isPassed ? "PASSED" : "FAILED"}
                </span>
              </div>

              <div className="space-y-1">
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    isPassed
                      ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                      : "bg-rose-500/20 text-rose-400 border border-rose-500/40"
                  }`}
                >
                  {isPassed ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {isPassed
                      ? "Congratulations! You Cleared the Test"
                      : "Did Not Reach Passing Threshold"}
                  </span>
                </span>

                <h2 className="text-xl sm:text-2xl font-bold text-white">
                  Score: {submission.score} out of {submission.totalMarks} Marks
                </h2>

                <p className="text-xs text-blue-200/60">
                  Passing Criteria: {submission.exam?.passingPercentage || 40}% • Submitted on{" "}
                  {new Date(submission.submittedAt).toLocaleDateString()} at{" "}
                  {new Date(submission.submittedAt).toLocaleTimeString()}
                </p>
              </div>
            </div>

            {/* Performance Metrics */}
            <div className="grid grid-cols-3 gap-3 self-stretch sm:self-auto border-t sm:border-t-0 sm:border-l border-blue-900/40 pt-4 sm:pt-0 sm:pl-6 text-center">
              <div className="p-3 rounded-xl bg-[#090f23]/60 border border-blue-900/20">
                <p className="text-[10px] uppercase tracking-wider text-emerald-400 font-bold">
                  Correct
                </p>
                <p className="text-lg font-black text-white mt-0.5">
                  {submission.correctCount || 0}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[#090f23]/60 border border-blue-900/20">
                <p className="text-[10px] uppercase tracking-wider text-rose-400 font-bold">
                  Wrong
                </p>
                <p className="text-lg font-black text-white mt-0.5">
                  {submission.wrongCount || 0}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[#090f23]/60 border border-blue-900/20">
                <p className="text-[10px] uppercase tracking-wider text-blue-300/60 font-bold">
                  Skipped
                </p>
                <p className="text-lg font-black text-white mt-0.5">
                  {submission.unansweredCount || 0}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Question-by-Question Review with AI Explanations */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-blue-900/30">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <h3 className="text-lg font-bold text-white">
              Question-by-Question Analysis & Gemini AI Explanations
            </h3>
          </div>

          <div className="space-y-6">
            {questionsReview.map((q, idx) => {
              const studentAnswered =
                q.selectedOptionIndex !== null && q.selectedOptionIndex !== undefined;
              const isCorrect = q.isCorrect;

              return (
                <div
                  key={idx}
                  className={`rounded-2xl p-6 backdrop-blur-md border shadow-lg space-y-4 ${
                    isCorrect
                      ? "bg-[#0d152d]/90 border-emerald-500/30"
                      : studentAnswered
                      ? "bg-[#0d152d]/90 border-rose-500/30"
                      : "bg-[#0d152d]/90 border-blue-900/40"
                  }`}
                >
                  {/* Question header */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-blue-300/80 uppercase tracking-wider">
                      Question {idx + 1}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-bold ${
                        isCorrect
                          ? "bg-emerald-950/80 text-emerald-400 border border-emerald-500/40"
                          : studentAnswered
                          ? "bg-rose-950/80 text-rose-400 border border-rose-500/40"
                          : "bg-slate-900 text-slate-400 border border-slate-700/40"
                      }`}
                    >
                      {isCorrect ? (
                        <>
                          <Check className="w-3 h-3" />
                          <span>+{q.marksAwarded} Marks</span>
                        </>
                      ) : studentAnswered ? (
                        <>
                          <X className="w-3 h-3" />
                          <span>0 Marks</span>
                        </>
                      ) : (
                        <span>Skipped (0 Marks)</span>
                      )}
                    </span>
                  </div>

                  <h4 className="text-sm sm:text-base font-semibold text-white leading-relaxed">
                    {q.questionText}
                  </h4>

                  {/* Options List */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    {q.options.map((opt, optIdx) => {
                      const isThisCorrect = q.correctOptionIndex === optIdx;
                      const wasSelectedByStudent =
                        q.selectedOptionIndex === optIdx;

                      let style =
                        "bg-[#090f23]/60 border-blue-900/30 text-blue-200/70";

                      if (isThisCorrect) {
                        style =
                          "bg-emerald-950/60 border-emerald-500/60 text-emerald-200 font-semibold";
                      } else if (wasSelectedByStudent && !isCorrect) {
                        style =
                          "bg-rose-950/60 border-rose-500/60 text-rose-200 line-through";
                      }

                      return (
                        <div
                          key={optIdx}
                          className={`flex items-center gap-3 p-3 rounded-xl border text-xs sm:text-sm ${style}`}
                        >
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 ${
                              isThisCorrect
                                ? "bg-emerald-600 text-white"
                                : wasSelectedByStudent
                                ? "bg-rose-600 text-white"
                                : "bg-blue-950 text-blue-400"
                            }`}
                          >
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          <span className="flex-1">{opt}</span>

                          {isThisCorrect && (
                            <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider shrink-0">
                              Correct Answer
                            </span>
                          )}
                          {wasSelectedByStudent && !isThisCorrect && (
                            <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider shrink-0">
                              Your Answer
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* AI Explanation Box */}
                  {q.explanation && (
                    <div className="p-4 rounded-xl bg-indigo-950/30 border border-indigo-800/40 space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-300">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Gemini AI Explanation</span>
                      </div>
                      <p className="text-xs text-blue-200/80 leading-relaxed pl-5">
                        {q.explanation}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Navigation */}
        <div className="pt-4 flex items-center justify-center">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm text-white bg-linear-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:via-indigo-500 hover:to-purple-500 shadow-lg shadow-indigo-950/60"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </Link>
        </div>
      </main>
    </div>
  );
}
