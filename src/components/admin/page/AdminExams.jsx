import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import {
  Sparkles,
  Radio,
  Plus,
  Trash2,
  X,
  CheckCircle2,
  XCircle,
  Clock,
  Award,
  Users,
  Eye,
  Edit3,
  RefreshCw,
  BookOpen,
  Check,
  AlertCircle,
  HelpCircle,
} from "lucide-react";
import { SERVER } from "../../../config/config.js";
import AdminNavbar from "../shared/AdminNavbar.jsx";

export default function AdminExams() {
  const [searchParams] = useSearchParams();
  const preselectedSubjectId = searchParams.get("subjectId");

  const [exams, setExams] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // AI Generator Modal state
  const [isGeneratorOpen, setIsGeneratorOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSavingExam, setIsSavingExam] = useState(false);

  // Generator form inputs
  const [genSubjectId, setGenSubjectId] = useState("");
  const [genTitle, setGenTitle] = useState("");
  const [genTopic, setGenTopic] = useState("");
  const [genDifficulty, setGenDifficulty] = useState("medium");
  const [genCount, setGenCount] = useState(5);
  const [genDuration, setGenDuration] = useState(30);
  const [genPassing, setGenPassing] = useState(40);

  // Generated questions preview
  const [generatedQuestions, setGeneratedQuestions] = useState([]);

  // Submissions Modal state
  const [activeSubmissionsExam, setActiveSubmissionsExam] = useState(null);
  const [submissionsList, setSubmissionsList] = useState([]);
  const [isLoadingSubmissions, setIsLoadingSubmissions] = useState(false);

  const token =
    localStorage.getItem("adminToken") || localStorage.getItem("token");

  const fetchExamsAndSubjects = async () => {
    setIsLoading(true);
    try {
      const [examsRes, subjectsRes] = await Promise.all([
        fetch(`${SERVER}/api/v1/admin/exam`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${SERVER}/api/v1/admin/subject`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      const [examsData, subjectsData] = await Promise.all([
        examsRes.json(),
        subjectsRes.json(),
      ]);

      if (examsRes.ok && examsData.data) {
        setExams(examsData.data);
      }
      if (subjectsRes.ok && subjectsData.data) {
        setSubjects(subjectsData.data);
        if (preselectedSubjectId) {
          setGenSubjectId(preselectedSubjectId);
          setIsGeneratorOpen(true);
        } else if (subjectsData.data.length > 0 && !genSubjectId) {
          setGenSubjectId(subjectsData.data[0]._id);
        }
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to load exams or subjects");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchExamsAndSubjects();
  }, []);

  // Request Gemini AI to generate questions
  const handleGenerateAI = async (e) => {
    e.preventDefault();
    if (!genSubjectId) {
      toast.error("Please select a subject first");
      return;
    }
    if (!genTopic.trim()) {
      toast.error("Please provide a topic or chapter name");
      return;
    }

    setIsGenerating(true);
    const toastId = toast.loading(
      "Gemini AI is analyzing syllabus & generating questions..."
    );

    try {
      const res = await fetch(`${SERVER}/api/v1/admin/exam/generate-ai`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          subjectId: genSubjectId,
          topic: genTopic.trim(),
          difficulty: genDifficulty,
          numberOfQuestions: Number(genCount),
        }),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to generate questions");

      setGeneratedQuestions(result.data.questions || []);
      if (!genTitle) {
        setGenTitle(`${genTopic.trim()} Assessment`);
      }

      toast.success(
        `Generated ${result.data.questions?.length || 0} questions with Gemini!`,
        { id: toastId }
      );
    } catch (err) {
      toast.error(err.message, { id: toastId });
    } finally {
      setIsGenerating(false);
    }
  };

  // Save the exam into the database
  const handleSaveExam = async (makeLive = false) => {
    if (!genTitle.trim()) {
      toast.error("Exam title is required");
      return;
    }
    if (!generatedQuestions || generatedQuestions.length === 0) {
      toast.error("No questions generated to save");
      return;
    }

    setIsSavingExam(true);
    const toastId = toast.loading("Saving exam to database...");

    try {
      const res = await fetch(`${SERVER}/api/v1/admin/exam`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: genTitle.trim(),
          subjectId: genSubjectId,
          topic: genTopic.trim(),
          difficulty: genDifficulty,
          duration: Number(genDuration),
          passingPercentage: Number(genPassing),
          questions: generatedQuestions,
          isLive: makeLive,
        }),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to create exam");

      toast.success(
        makeLive
          ? "Exam saved and made LIVE for students!"
          : "Exam saved as Draft!",
        { id: toastId }
      );

      setIsGeneratorOpen(false);
      setGeneratedQuestions([]);
      setGenTitle("");
      setGenTopic("");
      fetchExamsAndSubjects();
    } catch (err) {
      toast.error(err.message, { id: toastId });
    } finally {
      setIsSavingExam(false);
    }
  };

  // Toggle Live status
  const handleToggleLive = async (examId) => {
    try {
      const res = await fetch(
        `${SERVER}/api/v1/admin/exam/${examId}/toggle-live`,
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to toggle live state");

      toast.success(data.message);
      setExams((prev) =>
        prev.map((ex) => (ex._id === examId ? { ...ex, isLive: !ex.isLive } : ex))
      );
    } catch (err) {
      toast.error(err.message);
    }
  };

  // Delete Exam
  const handleDeleteExam = async (examId, title) => {
    if (!window.confirm(`Delete exam "${title}" and all its records?`)) return;

    try {
      const res = await fetch(`${SERVER}/api/v1/admin/exam/${examId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to delete exam");

      toast.success("Exam deleted successfully");
      setExams((prev) => prev.filter((e) => e._id !== examId));
    } catch (err) {
      toast.error(err.message);
    }
  };

  // View Submissions Modal
  const openSubmissionsModal = async (exam) => {
    setActiveSubmissionsExam(exam);
    setIsLoadingSubmissions(true);
    try {
      const res = await fetch(
        `${SERVER}/api/v1/admin/exam/${exam._id}/submissions`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = await res.json();
      if (res.ok && data.data) {
        setSubmissionsList(data.data.submissions || []);
      }
    } catch (err) {
      toast.error("Failed to load submissions");
    } finally {
      setIsLoadingSubmissions(false);
    }
  };

  // Question editing helpers
  const updateQuestionText = (index, text) => {
    setGeneratedQuestions((prev) =>
      prev.map((q, i) => (i === index ? { ...q, questionText: text } : q))
    );
  };

  const updateOptionText = (qIndex, optIndex, text) => {
    setGeneratedQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIndex) return q;
        const newOpts = [...q.options];
        newOpts[optIndex] = text;
        return { ...q, options: newOpts };
      })
    );
  };

  const setCorrectOption = (qIndex, optIndex) => {
    setGeneratedQuestions((prev) =>
      prev.map((q, i) =>
        i === qIndex ? { ...q, correctOptionIndex: optIndex } : q
      )
    );
  };

  const removeQuestion = (index) => {
    setGeneratedQuestions((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="min-h-screen bg-[#070b19] text-slate-100 flex flex-col relative overflow-hidden">
      <div className="absolute top-10 right-1/4 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

      <AdminNavbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 relative z-10 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-white">
              AI Exam Creator & Control
            </h1>
            <p className="text-sm text-blue-200/60 mt-1">
              Generate test questions with Gemini AI, configure options, and toggle
              tests LIVE for students.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchExamsAndSubjects}
              className="p-2.5 rounded-xl bg-[#0d152d] hover:bg-[#131d3d] border border-indigo-900/40 text-blue-300 hover:text-white transition-all cursor-pointer"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
            </button>

            <button
              onClick={() => {
                setIsGeneratorOpen(true);
                setGeneratedQuestions([]);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm text-white bg-linear-to-r from-indigo-600 via-purple-600 to-blue-600 hover:from-indigo-500 hover:via-purple-500 hover:to-blue-500 shadow-lg shadow-indigo-950/60 active:scale-[0.99] transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Generate AI Exam</span>
            </button>
          </div>
        </div>

        {/* Exams List */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-56 rounded-2xl bg-[#0d152d]/80 border border-indigo-900/40"
              />
            ))}
          </div>
        ) : exams.length === 0 ? (
          <div className="rounded-2xl bg-[#0d152d]/90 border border-indigo-900/40 p-12 text-center backdrop-blur-md">
            <Sparkles className="w-12 h-12 text-purple-400/40 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-white">No Exams Created Yet</h3>
            <p className="text-xs text-blue-200/60 max-w-sm mx-auto mt-1 mb-6">
              Use Google Gemini AI to generate customized MCQs with four choices,
              answers, and explanations for your curriculum.
            </p>
            <button
              onClick={() => setIsGeneratorOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-linear-to-r from-indigo-600 to-purple-600 text-white cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              Generate Your First Exam
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {exams.map((ex) => (
              <div
                key={ex._id}
                className="rounded-2xl bg-[#0d152d]/90 border border-indigo-900/40 p-6 backdrop-blur-md shadow-xl shadow-indigo-950/30 flex flex-col justify-between hover:border-indigo-700/60 transition-all"
              >
                <div>
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold bg-indigo-950 text-indigo-300 border border-indigo-800/40">
                      {ex.subject?.code || "SUB"}
                    </span>

                    {/* LIVE TOGGLE BUTTON */}
                    <button
                      onClick={() => handleToggleLive(ex._id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                        ex.isLive
                          ? "bg-emerald-950/80 text-emerald-400 border border-emerald-500/50 shadow-md shadow-emerald-950"
                          : "bg-slate-900 text-slate-400 border border-slate-700/40"
                      }`}
                      title={ex.isLive ? "Click to toggle Offline" : "Click to Make LIVE"}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          ex.isLive ? "bg-emerald-400 animate-pulse" : "bg-slate-500"
                        }`}
                      />
                      <span>{ex.isLive ? "LIVE NOW" : "DRAFT"}</span>
                    </button>
                  </div>

                  <h3 className="text-lg font-bold text-white line-clamp-1">
                    {ex.title}
                  </h3>
                  <p className="text-xs text-blue-200/60 mt-1 line-clamp-1">
                    Topic: {ex.topic || "Core Curriculum"}
                  </p>

                  {/* Metadata Chips */}
                  <div className="flex flex-wrap gap-2 mt-4 text-[11px]">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-950/60 text-blue-300 border border-blue-900/30">
                      <Clock className="w-3 h-3" />
                      {ex.duration} mins
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-purple-950/60 text-purple-300 border border-purple-900/30">
                      <Award className="w-3 h-3" />
                      {ex.totalMarks} marks
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-indigo-950/60 text-indigo-300 border border-indigo-900/30 capitalize">
                      {ex.difficulty}
                    </span>
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="mt-6 pt-4 border-t border-indigo-900/30 flex items-center justify-between">
                  <button
                    onClick={() => openSubmissionsModal(ex)}
                    className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-semibold cursor-pointer"
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>{ex.submissionCount || 0} Submissions</span>
                  </button>

                  <button
                    onClick={() => handleDeleteExam(ex._id, ex.title)}
                    className="p-1.5 rounded-lg text-rose-400/60 hover:text-rose-400 hover:bg-rose-950/30 transition-colors cursor-pointer"
                    title="Delete Exam"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* AI EXAM GENERATOR MODAL */}
      {isGeneratorOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="w-full max-w-4xl max-h-[92vh] flex flex-col rounded-3xl bg-[#0d152d] border border-indigo-700/50 shadow-2xl overflow-hidden my-auto">
            {/* Header */}
            <div className="p-6 border-b border-indigo-900/40 flex items-center justify-between bg-linear-to-r from-indigo-950/40 to-purple-950/40">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-linear-to-tr from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-950">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xl font-extrabold text-white">
                    Generate Exam with Gemini AI
                  </h3>
                  <p className="text-xs text-blue-200/60">
                    Model: gemini-3.1-flash-lite • Formulates MCQs with answers & explanations
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsGeneratorOpen(false)}
                className="p-1.5 rounded-lg text-blue-300/60 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Configuration Inputs */}
              <form onSubmit={handleGenerateAI} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {/* Select Subject */}
                  <div>
                    <label className="block text-xs font-semibold uppercase text-blue-200/80 mb-1.5">
                      Subject
                    </label>
                    <select
                      value={genSubjectId}
                      onChange={(e) => setGenSubjectId(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#090f23] text-gray-100 border border-blue-900/60 text-xs focus:outline-none focus:border-indigo-500"
                    >
                      {subjects.map((s) => (
                        <option key={s._id} value={s._id}>
                          {s.code} - {s.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Topic */}
                  <div>
                    <label className="block text-xs font-semibold uppercase text-blue-200/80 mb-1.5">
                      Topic / Syllabus Area
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Binary Trees & Recursion"
                      value={genTopic}
                      onChange={(e) => setGenTopic(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#090f23] text-gray-100 border border-blue-900/60 text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  {/* Difficulty */}
                  <div>
                    <label className="block text-xs font-semibold uppercase text-blue-200/80 mb-1.5">
                      Difficulty
                    </label>
                    <select
                      value={genDifficulty}
                      onChange={(e) => setGenDifficulty(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#090f23] text-gray-100 border border-blue-900/60 text-xs focus:outline-none focus:border-indigo-500 capitalize"
                    >
                      <option value="easy">Easy (1 mark)</option>
                      <option value="medium">Medium (2 marks)</option>
                      <option value="hard">Hard (3 marks)</option>
                    </select>
                  </div>

                  {/* Question Count */}
                  <div>
                    <label className="block text-xs font-semibold uppercase text-blue-200/80 mb-1.5">
                      Number of Questions
                    </label>
                    <select
                      value={genCount}
                      onChange={(e) => setGenCount(Number(e.target.value))}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#090f23] text-gray-100 border border-blue-900/60 text-xs focus:outline-none focus:border-indigo-500"
                    >
                      <option value={5}>5 Questions</option>
                      <option value={10}>10 Questions</option>
                      <option value={15}>15 Questions</option>
                      <option value={20}>20 Questions</option>
                    </select>
                  </div>

                  {/* Duration */}
                  <div>
                    <label className="block text-xs font-semibold uppercase text-blue-200/80 mb-1.5">
                      Test Duration (Minutes)
                    </label>
                    <input
                      type="number"
                      min="5"
                      max="180"
                      value={genDuration}
                      onChange={(e) => setGenDuration(Number(e.target.value))}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#090f23] text-gray-100 border border-blue-900/60 text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  {/* Passing % */}
                  <div>
                    <label className="block text-xs font-semibold uppercase text-blue-200/80 mb-1.5">
                      Passing Score (%)
                    </label>
                    <input
                      type="number"
                      min="10"
                      max="100"
                      value={genPassing}
                      onChange={(e) => setGenPassing(Number(e.target.value))}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#090f23] text-gray-100 border border-blue-900/60 text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    disabled={isGenerating}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs text-white bg-linear-to-r from-indigo-600 via-purple-600 to-blue-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 shadow-md cursor-pointer"
                  >
                    <Sparkles
                      className={`w-4 h-4 ${isGenerating ? "animate-spin" : ""}`}
                    />
                    <span>
                      {isGenerating
                        ? "Gemini is Generating..."
                        : "Ask AI to Generate Questions"}
                    </span>
                  </button>
                </div>
              </form>

              {/* Questions Preview Section */}
              {generatedQuestions.length > 0 && (
                <div className="pt-6 border-t border-indigo-900/40 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <h4 className="text-base font-bold text-white flex items-center gap-2">
                        <span>Review & Edit Generated Questions</span>
                        <span className="px-2 py-0.5 rounded text-xs bg-purple-950 text-purple-300 font-semibold border border-purple-800/40">
                          {generatedQuestions.length} Items
                        </span>
                      </h4>
                      <p className="text-xs text-blue-200/60">
                        Check questions, select correct option radio, and adjust marks or text.
                      </p>
                    </div>

                    <div className="w-full sm:w-64">
                      <input
                        type="text"
                        placeholder="Exam Title..."
                        value={genTitle}
                        onChange={(e) => setGenTitle(e.target.value)}
                        className="w-full px-3 py-1.5 text-xs rounded-xl bg-[#090f23] text-white border border-indigo-700/60 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Question Cards */}
                  <div className="space-y-4">
                    {generatedQuestions.map((q, qIdx) => (
                      <div
                        key={qIdx}
                        className="p-4 rounded-2xl bg-[#090f23]/80 border border-indigo-950 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="w-6 h-6 rounded-lg bg-indigo-950 text-indigo-300 text-xs font-bold flex items-center justify-center shrink-0 mt-1">
                            {qIdx + 1}
                          </span>
                          <textarea
                            rows="2"
                            value={q.questionText}
                            onChange={(e) => updateQuestionText(qIdx, e.target.value)}
                            className="flex-1 px-3 py-2 rounded-xl bg-[#070b19] border border-blue-900/40 text-xs text-white focus:outline-none focus:border-indigo-500 resize-none"
                          />
                          <button
                            onClick={() => removeQuestion(qIdx)}
                            className="p-1 rounded text-rose-400/60 hover:text-rose-400"
                            title="Remove Question"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Options Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-8">
                          {q.options.map((opt, optIdx) => {
                            const isCorrect = q.correctOptionIndex === optIdx;
                            return (
                              <div
                                key={optIdx}
                                className={`flex items-center gap-2 p-2 rounded-xl border transition-all ${
                                  isCorrect
                                    ? "bg-emerald-950/40 border-emerald-500/50"
                                    : "bg-[#070b19] border-blue-900/30"
                                }`}
                              >
                                <input
                                  type="radio"
                                  name={`correct-${qIdx}`}
                                  checked={isCorrect}
                                  onChange={() => setCorrectOption(qIdx, optIdx)}
                                  className="w-4 h-4 text-emerald-500 accent-emerald-500 cursor-pointer shrink-0"
                                  title="Mark as Correct Answer"
                                />
                                <span className="text-[10px] font-bold text-blue-300/60 uppercase">
                                  {String.fromCharCode(65 + optIdx)}
                                </span>
                                <input
                                  type="text"
                                  value={opt}
                                  onChange={(e) =>
                                    updateOptionText(qIdx, optIdx, e.target.value)
                                  }
                                  className="flex-1 bg-transparent text-xs text-white focus:outline-none"
                                />
                              </div>
                            );
                          })}
                        </div>

                        {/* Explanation */}
                        {q.explanation && (
                          <div className="pl-8 text-[11px] text-emerald-400/80 bg-emerald-950/20 p-2 rounded-lg border border-emerald-900/20 flex items-start gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                            <span>
                              <strong>Explanation:</strong> {q.explanation}
                            </span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-indigo-900/40 bg-[#090f23] flex items-center justify-between">
              <span className="text-xs text-blue-300/60">
                {generatedQuestions.length} questions prepared
              </span>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsGeneratorOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-blue-300/60 hover:text-white"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={() => handleSaveExam(false)}
                  disabled={generatedQuestions.length === 0 || isSavingExam}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-950 hover:bg-indigo-900 text-indigo-300 border border-indigo-800/40 disabled:opacity-40 cursor-pointer"
                >
                  Save as Draft
                </button>

                <button
                  type="button"
                  onClick={() => handleSaveExam(true)}
                  disabled={generatedQuestions.length === 0 || isSavingExam}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold text-white bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-lg shadow-emerald-950/60 disabled:opacity-40 cursor-pointer"
                >
                  <Radio className="w-3.5 h-3.5" />
                  <span>Save & Make LIVE</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUBMISSIONS / LEADERBOARD MODAL */}
      {activeSubmissionsExam && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl bg-[#0d152d] border border-indigo-800/50 shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-indigo-900/40 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <span>Student Submissions</span>
                  <span className="px-2 py-0.5 rounded text-xs font-mono bg-indigo-950 text-indigo-300 border border-indigo-800/40">
                    {activeSubmissionsExam.title}
                  </span>
                </h3>
                <p className="text-xs text-blue-200/60 mt-0.5">
                  Total Marks: {activeSubmissionsExam.totalMarks} • Passing:{" "}
                  {activeSubmissionsExam.passingPercentage}%
                </p>
              </div>
              <button
                onClick={() => setActiveSubmissionsExam(null)}
                className="p-1 rounded-lg text-blue-300/60 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {isLoadingSubmissions ? (
                <div className="h-32 flex items-center justify-center text-xs text-blue-200/50">
                  Loading submissions...
                </div>
              ) : submissionsList.length === 0 ? (
                <div className="text-center py-12 space-y-2">
                  <Users className="w-8 h-8 text-blue-300/30 mx-auto" />
                  <p className="text-xs text-blue-200/60">
                    No students have taken or submitted this exam yet.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {submissionsList.map((sub, idx) => (
                    <div
                      key={sub._id}
                      className="flex items-center justify-between p-3.5 rounded-xl bg-[#090f23]/80 border border-indigo-950"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-full bg-indigo-950 text-indigo-300 text-xs font-bold flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <div>
                          <p className="text-xs font-bold text-white">
                            {sub.student?.name || "Student"}
                          </p>
                          <p className="text-[11px] text-blue-300/50">
                            {sub.student?.email}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <p className="text-xs font-extrabold text-white">
                            {sub.score} / {sub.totalMarks}
                          </p>
                          <p className="text-[10px] text-blue-300/50">
                            {sub.percentage}%
                          </p>
                        </div>

                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            sub.passed
                              ? "bg-emerald-950 text-emerald-400 border border-emerald-500/30"
                              : "bg-rose-950 text-rose-400 border border-rose-500/30"
                          }`}
                        >
                          {sub.passed ? "PASSED" : "FAILED"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-4 border-t border-indigo-900/40 bg-[#090f23] flex justify-end">
              <button
                type="button"
                onClick={() => setActiveSubmissionsExam(null)}
                className="px-4 py-1.5 text-xs font-semibold bg-indigo-950 hover:bg-indigo-900 text-indigo-300 rounded-xl"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
