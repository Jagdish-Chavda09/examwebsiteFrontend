import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import {
  Clock,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  HelpCircle,
  RotateCcw,
  Send,
  Sparkles,
} from "lucide-react";
import { SERVER } from "../../config/config.js";

export default function TakeExam() {
  const { examId } = useParams();
  const navigate = useNavigate();

  const [exam, setExam] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentQIndex, setCurrentQIndex] = useState(0);

  // Store answers as an object: { [questionIndex]: selectedOptionIndex }
  const [answers, setAnswers] = useState({});

  // Countdown timer in seconds
  const [secondsRemaining, setSecondsRemaining] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  const timerRef = useRef(null);

  const token = localStorage.getItem("token");

  // Fetch Exam Data
  useEffect(() => {
    const fetchExam = async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`${SERVER}/api/v1/user/exam/take/${examId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await res.json();

        if (!res.ok) {
          throw new Error(result.message || "Failed to load examination.");
        }

        setExam(result.data);
        const durationSec = (result.data.duration || 30) * 60;
        setSecondsRemaining(durationSec);
      } catch (err) {
        toast.error(err.message);
        navigate("/dashboard", { replace: true });
      } finally {
        setIsLoading(false);
      }
    };

    fetchExam();
  }, [examId]);

  // Handle countdown timer
  useEffect(() => {
    if (secondsRemaining <= 0 || !exam) return;

    timerRef.current = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [secondsRemaining, exam]);

  // Submit Exam handler
  const handleSubmitExam = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    const toastId = toast.loading("Evaluating your test responses...");

    const formattedAnswers = Object.entries(answers).map(
      ([qIndex, optIndex]) => ({
        questionIndex: Number(qIndex),
        selectedOptionIndex: Number(optIndex),
      })
    );

    try {
      const res = await fetch(`${SERVER}/api/v1/user/exam/submit/${examId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ answers: formattedAnswers }),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.message || "Submission failed");
      }

      toast.success(
        `Test Evaluated! You scored ${result.data.score}/${result.data.totalMarks} (${result.data.percentage}%)`,
        { id: toastId }
      );

      navigate(`/exam/result/${result.data.submissionId}`, { replace: true });
    } catch (err) {
      toast.error(err.message, { id: toastId });
      setIsSubmitting(false);
      setShowSubmitModal(false);
    }
  };

  const handleAutoSubmit = () => {
    toast.warning("Time has expired! Submitting your answers automatically...");
    handleSubmitExam();
  };

  const selectOption = (optIndex) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQIndex]: optIndex,
    }));
  };

  const clearSelection = () => {
    setAnswers((prev) => {
      const updated = { ...prev };
      delete updated[currentQIndex];
      return updated;
    });
  };

  // Format MM:SS
  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${String(mins).padStart(2, "0")}:${String(remainingSecs).padStart(
      2,
      "0"
    )}`;
  };

  if (isLoading || !exam) {
    return (
      <div className="min-h-screen bg-[#070b19] flex items-center justify-center text-slate-100">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-blue-300/60 font-mono">
            Preparing your examination environment...
          </p>
        </div>
      </div>
    );
  }

  const currentQ = exam.questions[currentQIndex];
  const totalQuestions = exam.questions.length;
  const answeredCount = Object.keys(answers).length;
  const isTimeCritical = secondsRemaining < 300; // < 5 mins

  return (
    <div className="min-h-screen bg-[#070b19] text-slate-100 flex flex-col relative select-none">
      {/* Top Test Banner & Header */}
      <header className="sticky top-0 z-40 bg-[#0d152d]/95 backdrop-blur-md border-b border-blue-900/40 px-4 sm:px-8 py-3.5 shadow-lg flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="px-2.5 py-1 rounded-lg text-xs font-mono font-extrabold bg-blue-950 text-blue-300 border border-blue-800/40">
            {exam.subject?.code}
          </span>
          <div>
            <h1 className="text-sm sm:text-base font-bold text-white line-clamp-1">
              {exam.title}
            </h1>
            <p className="text-[11px] text-blue-200/50">
              {exam.subject?.name} • Topic: {exam.topic}
            </p>
          </div>
        </div>

        {/* Timer & Submit Controls */}
        <div className="flex items-center gap-3 sm:gap-4">
          <div
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl border font-mono text-sm font-bold shadow-md ${
              isTimeCritical
                ? "bg-rose-950/80 text-rose-300 border-rose-500/50 animate-pulse"
                : "bg-blue-950/60 text-blue-300 border-blue-800/40"
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{formatTime(secondsRemaining)}</span>
          </div>

          <button
            onClick={() => setShowSubmitModal(true)}
            disabled={isSubmitting}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-white bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-md shadow-emerald-950/60 cursor-pointer disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Finish Test</span>
          </button>
        </div>
      </header>

      {/* Main Examination Layout */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Side: Question Navigation Palette (1 col) */}
        <aside className="lg:col-span-1 rounded-2xl bg-[#0d152d]/90 border border-blue-900/40 p-5 shadow-xl space-y-4 h-fit">
          <div className="flex items-center justify-between pb-3 border-b border-blue-900/30">
            <h3 className="text-xs font-bold uppercase tracking-wider text-blue-200/80">
              Question Palette
            </h3>
            <span className="text-xs text-blue-300/60 font-semibold">
              {answeredCount} / {totalQuestions} Answered
            </span>
          </div>

          {/* Palette Grid */}
          <div className="grid grid-cols-5 gap-2">
            {exam.questions.map((_, idx) => {
              const isAnswered = answers[idx] !== undefined;
              const isCurrent = currentQIndex === idx;

              return (
                <button
                  key={idx}
                  onClick={() => setCurrentQIndex(idx)}
                  className={`h-9 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isCurrent
                      ? "ring-2 ring-blue-400 bg-blue-600 text-white shadow-md shadow-blue-950"
                      : isAnswered
                      ? "bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-900/60"
                      : "bg-[#090f23] text-blue-300/60 border border-blue-900/30 hover:border-blue-700"
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="pt-3 border-t border-blue-900/30 space-y-2 text-[11px] text-blue-300/60">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded bg-emerald-500/80" />
              <span>Answered</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded bg-[#090f23] border border-blue-900/40" />
              <span>Unanswered</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded bg-blue-600" />
              <span>Current Question</span>
            </div>
          </div>
        </aside>

        {/* Right Side: Active Question Display (3 cols) */}
        <section className="lg:col-span-3 rounded-2xl bg-[#0d152d]/90 border border-blue-900/40 p-6 sm:p-8 backdrop-blur-md shadow-xl flex flex-col justify-between space-y-6">
          <div className="space-y-6">
            {/* Question Header */}
            <div className="flex items-center justify-between pb-3 border-b border-blue-900/30">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">
                  Question {currentQIndex + 1} of {totalQuestions}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-950 text-purple-300 border border-purple-800/40">
                  {currentQ.marks || 1} {currentQ.marks > 1 ? "Marks" : "Mark"}
                </span>
              </div>

              {answers[currentQIndex] !== undefined && (
                <button
                  onClick={clearSelection}
                  className="inline-flex items-center gap-1 text-[11px] text-blue-300/50 hover:text-rose-400 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Clear Response</span>
                </button>
              )}
            </div>

            {/* Question Text */}
            <h2 className="text-base sm:text-lg font-semibold text-white leading-relaxed">
              {currentQ.questionText}
            </h2>

            {/* Options List */}
            <div className="space-y-3 pt-2">
              {currentQ.options.map((opt, optIdx) => {
                const isSelected = answers[currentQIndex] === optIdx;

                return (
                  <div
                    key={optIdx}
                    onClick={() => selectOption(optIdx)}
                    className={`flex items-center gap-3.5 p-4 rounded-xl border text-sm transition-all cursor-pointer ${
                      isSelected
                        ? "bg-blue-600/20 border-blue-500 shadow-md shadow-blue-950/50 text-white font-medium"
                        : "bg-[#090f23]/80 border-blue-900/40 hover:border-blue-700/60 text-blue-200/80 hover:text-white"
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-full border flex items-center justify-center font-bold text-xs shrink-0 transition-colors ${
                        isSelected
                          ? "bg-blue-600 border-blue-400 text-white"
                          : "border-blue-800 text-blue-400"
                      }`}
                    >
                      {String.fromCharCode(65 + optIdx)}
                    </div>
                    <span className="flex-1">{opt}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="pt-6 border-t border-blue-900/30 flex items-center justify-between">
            <button
              onClick={() => setCurrentQIndex((prev) => Math.max(0, prev - 1))}
              disabled={currentQIndex === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-[#090f23] hover:bg-blue-950 border border-blue-800/40 text-blue-200 hover:text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            {currentQIndex < totalQuestions - 1 ? (
              <button
                onClick={() =>
                  setCurrentQIndex((prev) =>
                    Math.min(totalQuestions - 1, prev + 1)
                  )
                }
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-md shadow-indigo-950 transition-all cursor-pointer"
              >
                <span>Next Question</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => setShowSubmitModal(true)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-md shadow-emerald-950 transition-all cursor-pointer"
              >
                <span>Review & Submit</span>
                <CheckCircle2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </section>
      </main>

      {/* CONFIRMATION SUBMISSION MODAL */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#0d152d] border border-blue-800/50 p-6 sm:p-8 shadow-2xl space-y-5 text-center">
            <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto shadow-lg shadow-emerald-950">
              <CheckCircle2 className="w-7 h-7" />
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-bold text-white">Submit Examination?</h3>
              <p className="text-xs text-blue-200/60 leading-relaxed">
                You have answered{" "}
                <strong className="text-emerald-400 font-bold">
                  {answeredCount}
                </strong>{" "}
                out of{" "}
                <strong className="text-white font-bold">{totalQuestions}</strong>{" "}
                questions. Once submitted, your score will be calculated
                immediately.
              </p>
            </div>

            {totalQuestions - answeredCount > 0 && (
              <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-800/40 text-amber-300 text-xs flex items-center gap-2 text-left">
                <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
                <span>
                  You still have {totalQuestions - answeredCount} unanswered
                  questions!
                </span>
              </div>
            )}

            <div className="pt-2 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                disabled={isSubmitting}
                className="py-2.5 px-4 rounded-xl text-xs font-semibold bg-[#090f23] hover:bg-blue-950 border border-blue-800/40 text-blue-200 transition-all cursor-pointer"
              >
                Return to Test
              </button>

              <button
                type="button"
                onClick={handleSubmitExam}
                disabled={isSubmitting}
                className="py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-md shadow-emerald-950 transition-all cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? "Submitting..." : "Yes, Submit Test"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
