import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import {
  BookOpen,
  Sparkles,
  Users,
  Radio,
  Plus,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  FileQuestion,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { SERVER } from "../../../config/config.js";
import AdminNavbar from "../shared/AdminNavbar.jsx";

export default function AdminDashboard() {
  const [subjects, setSubjects] = useState([]);
  const [exams, setExams] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const token =
    localStorage.getItem("adminToken") || localStorage.getItem("token");

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [subjectsRes, examsRes] = await Promise.all([
        fetch(`${SERVER}/api/v1/admin/subject`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
        fetch(`${SERVER}/api/v1/admin/exam`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
      ]);

      const [subjectsData, examsData] = await Promise.all([
        subjectsRes.json(),
        examsRes.json(),
      ]);

      if (subjectsRes.ok && subjectsData.data) {
        setSubjects(subjectsData.data);
      }
      if (examsRes.ok && examsData.data) {
        setExams(examsData.data);
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to load dashboard data");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleToggleLive = async (examId) => {
    try {
      const res = await fetch(
        `${SERVER}/api/v1/admin/exam/${examId}/toggle-live`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to toggle live state");

      toast.success(data.message);
      // Update local state
      setExams((prev) =>
        prev.map((ex) => (ex._id === examId ? { ...ex, isLive: !ex.isLive } : ex))
      );
    } catch (err) {
      toast.error(err.message);
    }
  };

  const totalStudentsEnrolled = subjects.reduce(
    (acc, s) => acc + (s.studentCount || 0),
    0
  );
  const liveExamsCount = exams.filter((e) => e.isLive).length;

  return (
    <div className="min-h-screen bg-[#070b19] text-slate-100 flex flex-col relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-10 left-1/4 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 right-10 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

      <AdminNavbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 relative z-10 space-y-8">
        {/* Hero Section */}
        <div className="relative rounded-3xl bg-linear-to-r from-indigo-950/40 via-purple-950/30 to-blue-950/40 border border-indigo-800/40 p-6 sm:p-8 backdrop-blur-md shadow-2xl shadow-indigo-950/40">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                Administrator Workspace
              </div>
              <h1 className="text-3xl font-extrabold text-white">
                Exam Operations & AI Control
              </h1>
              <p className="text-sm text-blue-200/60 max-w-xl">
                Add subjects, enroll students, use Google Gemini AI to generate exam
                questions instantly, and toggle tests live for student examination.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/admin/subjects"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-[#0d152d] hover:bg-[#131d3d] border border-indigo-800/40 text-blue-200 hover:text-white transition-all shadow-md"
              >
                <Plus className="w-4 h-4 text-indigo-400" />
                <span>Add Subject</span>
              </Link>
              <Link
                to="/admin/exams"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-linear-to-r from-indigo-600 via-purple-600 to-blue-600 hover:from-indigo-500 hover:via-purple-500 hover:to-blue-500 shadow-lg shadow-indigo-950/60 active:scale-[0.99] transition-all"
              >
                <Sparkles className="w-4 h-4" />
                <span>Generate AI Exam</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="rounded-2xl bg-[#0d152d]/90 border border-indigo-900/40 p-5 shadow-lg shadow-indigo-950/30">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-200/60">
                Total Subjects
              </span>
              <div className="p-2 rounded-xl bg-blue-600/15 border border-blue-500/20 text-blue-400">
                <BookOpen className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-white">
              {isLoading ? "..." : subjects.length}
            </div>
            <p className="text-[11px] text-blue-300/40 mt-1">Active curricula</p>
          </div>

          <div className="rounded-2xl bg-[#0d152d]/90 border border-indigo-900/40 p-5 shadow-lg shadow-indigo-950/30">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-200/60">
                Enrolled Students
              </span>
              <div className="p-2 rounded-xl bg-indigo-600/15 border border-indigo-500/20 text-indigo-400">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-white">
              {isLoading ? "..." : totalStudentsEnrolled}
            </div>
            <p className="text-[11px] text-blue-300/40 mt-1">Subject enrollments</p>
          </div>

          <div className="rounded-2xl bg-[#0d152d]/90 border border-indigo-900/40 p-5 shadow-lg shadow-indigo-950/30">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-200/60">
                Total Exams
              </span>
              <div className="p-2 rounded-xl bg-purple-600/15 border border-purple-500/20 text-purple-400">
                <FileQuestion className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-white">
              {isLoading ? "..." : exams.length}
            </div>
            <p className="text-[11px] text-blue-300/40 mt-1">AI-generated & tests</p>
          </div>

          <div className="rounded-2xl bg-[#0d152d]/90 border border-indigo-900/40 p-5 shadow-lg shadow-indigo-950/30">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-200/60">
                Live Tests
              </span>
              <div className="p-2 rounded-xl bg-emerald-600/15 border border-emerald-500/20 text-emerald-400">
                <Radio className="w-4 h-4 animate-pulse" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400">
              {isLoading ? "..." : liveExamsCount}
            </div>
            <p className="text-[11px] text-emerald-400/60 mt-1">
              Accessible to students now
            </p>
          </div>
        </div>

        {/* Two Columns: Recent Subjects & Recent Exams */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Subjects Preview Card */}
          <div className="rounded-2xl bg-[#0d152d]/90 border border-indigo-900/40 p-6 backdrop-blur-md shadow-xl shadow-indigo-950/30 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-indigo-900/30">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-indigo-400" />
                <h3 className="text-base font-bold text-white">Curriculum Subjects</h3>
              </div>
              <Link
                to="/admin/subjects"
                className="text-xs text-indigo-400 hover:text-indigo-300 font-medium inline-flex items-center gap-1"
              >
                <span>Manage All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {isLoading ? (
              <div className="h-32 flex items-center justify-center text-xs text-blue-200/50">
                Loading subjects...
              </div>
            ) : subjects.length === 0 ? (
              <div className="text-center py-8 space-y-3">
                <BookOpen className="w-8 h-8 text-blue-300/30 mx-auto" />
                <p className="text-xs text-blue-200/60">No subjects created yet.</p>
                <Link
                  to="/admin/subjects"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 text-white"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Create First Subject
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {subjects.slice(0, 4).map((sub) => (
                  <div
                    key={sub._id}
                    className="flex items-center justify-between p-3 rounded-xl bg-[#090f23]/60 border border-indigo-950/80 hover:border-indigo-800/40 transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-white">
                          {sub.name}
                        </span>
                        <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-indigo-950 text-indigo-300 border border-indigo-800/40 font-mono">
                          {sub.code}
                        </span>
                      </div>
                      <p className="text-xs text-blue-200/50 mt-0.5">
                        {sub.studentCount || 0} enrolled students • {sub.examCount || 0}{" "}
                        exams
                      </p>
                    </div>

                    <Link
                      to={`/admin/subjects`}
                      className="px-2.5 py-1 text-xs rounded-lg bg-indigo-950/60 hover:bg-indigo-900/60 text-indigo-300 border border-indigo-800/30 transition-colors"
                    >
                      Enroll Students
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Exams & Live Status Card */}
          <div className="rounded-2xl bg-[#0d152d]/90 border border-indigo-900/40 p-6 backdrop-blur-md shadow-xl shadow-indigo-950/30 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-indigo-900/30">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-400" />
                <h3 className="text-base font-bold text-white">Examination Status</h3>
              </div>
              <Link
                to="/admin/exams"
                className="text-xs text-indigo-400 hover:text-indigo-300 font-medium inline-flex items-center gap-1"
              >
                <span>View All Exams</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {isLoading ? (
              <div className="h-32 flex items-center justify-center text-xs text-blue-200/50">
                Loading exams...
              </div>
            ) : exams.length === 0 ? (
              <div className="text-center py-8 space-y-3">
                <Sparkles className="w-8 h-8 text-blue-300/30 mx-auto" />
                <p className="text-xs text-blue-200/60">No exams generated yet.</p>
                <Link
                  to="/admin/exams"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-linear-to-r from-indigo-600 to-purple-600 text-white"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Generate with AI
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {exams.slice(0, 4).map((ex) => (
                  <div
                    key={ex._id}
                    className="flex items-center justify-between p-3 rounded-xl bg-[#090f23]/60 border border-indigo-950/80 hover:border-indigo-800/40 transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-white">
                          {ex.title}
                        </span>
                        <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-blue-950 text-blue-300 border border-blue-800/40">
                          {ex.subject?.code || "SUB"}
                        </span>
                      </div>
                      <p className="text-xs text-blue-200/50 mt-0.5">
                        {ex.questionCount || 0} questions • {ex.duration} mins •{" "}
                        {ex.submissionCount || 0} submissions
                      </p>
                    </div>

                    <button
                      onClick={() => handleToggleLive(ex._id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        ex.isLive
                          ? "bg-emerald-950/60 text-emerald-400 border border-emerald-500/40 hover:bg-emerald-900/60"
                          : "bg-slate-900/60 text-slate-400 border border-slate-700/40 hover:bg-slate-800/60"
                      }`}
                      title={ex.isLive ? "Click to take test Offline" : "Click to make test LIVE"}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          ex.isLive ? "bg-emerald-400 animate-pulse" : "bg-slate-500"
                        }`}
                      />
                      <span>{ex.isLive ? "LIVE" : "DRAFT"}</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
