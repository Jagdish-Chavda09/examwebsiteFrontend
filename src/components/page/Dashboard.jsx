import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import {
  User,
  ArrowRight,
  Shield,
  Sparkles,
  BookOpen,
  Award,
  Radio,
  Clock,
  CheckCircle2,
  XCircle,
  Play,
  FileCheck,
  RefreshCw,
} from "lucide-react";
import { SERVER } from "../../config/config.js";
import Navbar from "../shared/Navbar.jsx";

export default function Dashboard() {
  const [profile, setProfile] = useState(null);
  const [dashboardData, setDashboardData] = useState({
    enrolledSubjects: [],
    liveExams: [],
    recentSubmissions: [],
    stats: {
      enrolledCount: 0,
      availableExamsCount: 0,
      completedExamsCount: 0,
      averagePercentage: 0,
    },
  });
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("available"); // 'available' | 'completed' | 'subjects'

  const token = localStorage.getItem("token");

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [profileRes, examDashRes] = await Promise.all([
        fetch(`${SERVER}/api/v1/user/profile/profile-data`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${SERVER}/api/v1/user/exam/dashboard`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      const [profileData, examData] = await Promise.all([
        profileRes.json(),
        examDashRes.json(),
      ]);

      if (profileRes.ok && profileData.data) {
        setProfile(profileData.data);
      }
      if (examDashRes.ok && examData.data) {
        setDashboardData(examData.data);
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to load examination dashboard");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const pendingExams = dashboardData.liveExams.filter((e) => !e.isCompleted);
  const completedSubmissions = dashboardData.recentSubmissions || [];

  return (
    <div className="min-h-screen bg-[#070b19] text-slate-100 flex flex-col relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-10 left-1/3 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

      {/* Shared Navbar */}
      <Navbar user={profile} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 relative z-10 space-y-8">
        {/* Welcome Hero */}
        <div className="relative rounded-3xl bg-linear-to-r from-blue-900/30 via-indigo-900/20 to-purple-900/30 border border-blue-800/40 p-6 sm:p-8 backdrop-blur-md shadow-2xl shadow-blue-950/40 overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/15 text-blue-300 border border-blue-500/30">
                <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                AI-Powered Online Examination Portal
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                Welcome back,{" "}
                <span className="text-transparent bg-clip-text bg-linear-to-r from-blue-300 via-indigo-200 to-purple-300">
                  {profile?.name || "Student"}
                </span>
                !
              </h1>
              <p className="text-sm text-blue-200/70">
                Give your live subject assessments, check your scores instantly, and review AI explanations.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={loadData}
                className="p-2.5 rounded-xl bg-[#0d152d] hover:bg-[#131d3d] border border-blue-800/40 text-blue-300 hover:text-white transition-all cursor-pointer"
                title="Refresh Exams"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
              </button>

              <Link
                to="/profile"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-xs sm:text-sm text-white bg-linear-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:via-indigo-500 hover:to-purple-500 shadow-lg shadow-indigo-950/60 active:scale-[0.99] transition-all cursor-pointer"
              >
                <User className="w-4 h-4" />
                <span>My Profile</span>
              </Link>
            </div>
          </div>
        </div>

        {/* PRIORITY LIVE EXAM CALLOUT (If pending live tests exist) */}
        {pendingExams.length > 0 && (
          <div className="rounded-2xl bg-linear-to-r from-emerald-950/60 via-teal-950/40 to-blue-950/40 border border-emerald-500/40 p-6 shadow-xl shadow-emerald-950/30 animate-pulse-subtle">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-start sm:items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0">
                  <Radio className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                      Live Assessment Ready
                    </span>
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-white mt-0.5">
                    {pendingExams[0].title}
                  </h3>
                  <p className="text-xs text-blue-200/60">
                    Subject: {pendingExams[0].subject?.name} ({pendingExams[0].subject?.code}) • Duration: {pendingExams[0].duration} mins
                  </p>
                </div>
              </div>

              <Link
                to={`/exam/${pendingExams[0]._id}`}
                className="self-start sm:self-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm text-white bg-emerald-600 hover:bg-emerald-500 shadow-lg shadow-emerald-950 transition-all cursor-pointer"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Start Test Now</span>
              </Link>
            </div>
          </div>
        )}

        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="rounded-2xl bg-[#0d152d]/90 border border-blue-900/40 p-5 shadow-lg shadow-blue-950/30">
            <span className="text-xs font-semibold uppercase text-blue-200/60">
              Enrolled Subjects
            </span>
            <div className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
              {isLoading ? "..." : dashboardData.stats.enrolledCount}
            </div>
            <p className="text-[11px] text-blue-300/40 mt-1">Curricula joined</p>
          </div>

          <div className="rounded-2xl bg-[#0d152d]/90 border border-blue-900/40 p-5 shadow-lg shadow-blue-950/30">
            <span className="text-xs font-semibold uppercase text-blue-200/60">
              Active Tests
            </span>
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400 mt-2">
              {isLoading ? "..." : dashboardData.stats.availableExamsCount}
            </div>
            <p className="text-[11px] text-emerald-400/60 mt-1">Ready to take</p>
          </div>

          <div className="rounded-2xl bg-[#0d152d]/90 border border-blue-900/40 p-5 shadow-lg shadow-blue-950/30">
            <span className="text-xs font-semibold uppercase text-blue-200/60">
              Completed Tests
            </span>
            <div className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
              {isLoading ? "..." : dashboardData.stats.completedExamsCount}
            </div>
            <p className="text-[11px] text-blue-300/40 mt-1">Submitted exams</p>
          </div>

          <div className="rounded-2xl bg-[#0d152d]/90 border border-blue-900/40 p-5 shadow-lg shadow-blue-950/30">
            <span className="text-xs font-semibold uppercase text-blue-200/60">
              Average Score
            </span>
            <div className="text-2xl sm:text-3xl font-extrabold text-purple-400 mt-2">
              {isLoading ? "..." : `${dashboardData.stats.averagePercentage}%`}
            </div>
            <p className="text-[11px] text-purple-300/40 mt-1">Overall percentage</p>
          </div>
        </div>

        {/* Navigation Tabs for Content */}
        <div className="flex items-center gap-2 border-b border-blue-900/30 pb-3">
          <button
            onClick={() => setActiveTab("available")}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              activeTab === "available"
                ? "bg-blue-600/20 text-blue-300 border border-blue-500/30"
                : "text-blue-200/60 hover:text-white"
            }`}
          >
            Live Exams ({pendingExams.length})
          </button>

          <button
            onClick={() => setActiveTab("completed")}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              activeTab === "completed"
                ? "bg-blue-600/20 text-blue-300 border border-blue-500/30"
                : "text-blue-200/60 hover:text-white"
            }`}
          >
            My Results ({completedSubmissions.length})
          </button>

          <button
            onClick={() => setActiveTab("subjects")}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              activeTab === "subjects"
                ? "bg-blue-600/20 text-blue-300 border border-blue-500/30"
                : "text-blue-200/60 hover:text-white"
            }`}
          >
            Enrolled Subjects ({dashboardData.enrolledSubjects.length})
          </button>
        </div>

        {/* TAB 1: AVAILABLE LIVE EXAMS */}
        {activeTab === "available" && (
          <div>
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse">
                {[1, 2].map((n) => (
                  <div
                    key={n}
                    className="h-44 rounded-2xl bg-[#0d152d]/80 border border-blue-900/40"
                  />
                ))}
              </div>
            ) : pendingExams.length === 0 ? (
              <div className="rounded-2xl bg-[#0d152d]/90 border border-blue-900/40 p-12 text-center backdrop-blur-md">
                <Clock className="w-12 h-12 text-blue-400/30 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-white">No Live Exams Right Now</h3>
                <p className="text-xs text-blue-200/60 max-w-sm mx-auto mt-1">
                  When your instructor or administrator publishes a live test for your
                  enrolled subjects, it will appear here immediately.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {pendingExams.map((ex) => (
                  <div
                    key={ex._id}
                    className="rounded-2xl bg-[#0d152d]/90 border border-blue-900/40 p-6 backdrop-blur-md shadow-xl shadow-blue-950/40 flex flex-col justify-between hover:border-blue-700/60 transition-all"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold bg-blue-950 text-blue-300 border border-blue-800/40">
                          {ex.subject?.code}
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-950/80 text-emerald-400 border border-emerald-500/40">
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                          LIVE
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-white line-clamp-1">
                        {ex.title}
                      </h3>
                      <p className="text-xs text-blue-200/60 mt-1 line-clamp-1">
                        {ex.subject?.name} • Topic: {ex.topic}
                      </p>

                      <div className="flex items-center gap-2 mt-4 text-xs text-blue-200/70">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-blue-400" />
                          {ex.duration} mins
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Award className="w-3.5 h-3.5 text-purple-400" />
                          {ex.totalMarks} marks
                        </span>
                        <span>•</span>
                        <span className="capitalize">{ex.difficulty}</span>
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-blue-900/30">
                      <Link
                        to={`/exam/${ex._id}`}
                        className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-bold text-xs text-white bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-md shadow-indigo-950 transition-all"
                      >
                        <Play className="w-3.5 h-3.5 fill-white" />
                        <span>Start Test</span>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: COMPLETED EXAMS & SCORES */}
        {activeTab === "completed" && (
          <div>
            {completedSubmissions.length === 0 ? (
              <div className="rounded-2xl bg-[#0d152d]/90 border border-blue-900/40 p-12 text-center backdrop-blur-md">
                <FileCheck className="w-12 h-12 text-blue-400/30 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-white">No Test Results Yet</h3>
                <p className="text-xs text-blue-200/60 max-w-sm mx-auto mt-1">
                  Complete your live tests to receive immediate score evaluation and
                  review AI-generated explanations.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {completedSubmissions.map((sub) => (
                  <div
                    key={sub._id}
                    className="rounded-2xl bg-[#0d152d]/90 border border-blue-900/40 p-6 backdrop-blur-md shadow-xl shadow-blue-950/40 flex flex-col justify-between hover:border-blue-700/60 transition-all"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold bg-blue-950 text-blue-300 border border-blue-800/40">
                          {sub.subject?.code || "SUB"}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            sub.passed
                              ? "bg-emerald-950 text-emerald-400 border border-emerald-500/40"
                              : "bg-rose-950 text-rose-400 border border-rose-500/40"
                          }`}
                        >
                          {sub.passed ? "PASSED" : "FAILED"}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-white line-clamp-1">
                        {sub.exam?.title || "Assessment"}
                      </h3>
                      <p className="text-xs text-blue-200/60 mt-1">
                        {sub.subject?.name}
                      </p>

                      <div className="mt-4 p-3 rounded-xl bg-[#090f23]/80 border border-blue-900/30 flex items-center justify-between">
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-blue-300/50">
                            Score
                          </p>
                          <p className="text-lg font-black text-white">
                            {sub.score} / {sub.totalMarks}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] uppercase tracking-wider text-blue-300/50">
                            Percentage
                          </p>
                          <p className="text-lg font-black text-indigo-400">
                            {sub.percentage}%
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 pt-3 border-t border-blue-900/30">
                      <Link
                        to={`/exam/result/${sub._id}`}
                        className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold bg-indigo-950/60 hover:bg-indigo-900/60 text-indigo-300 border border-indigo-800/40 transition-all text-center"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Review AI Explanations</span>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: ENROLLED SUBJECTS */}
        {activeTab === "subjects" && (
          <div>
            {dashboardData.enrolledSubjects.length === 0 ? (
              <div className="rounded-2xl bg-[#0d152d]/90 border border-blue-900/40 p-12 text-center backdrop-blur-md">
                <BookOpen className="w-12 h-12 text-blue-400/30 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-white">No Enrolled Subjects</h3>
                <p className="text-xs text-blue-200/60 max-w-sm mx-auto mt-1">
                  You are not yet enrolled in any subject. Your administrator will add
                  you to classes soon.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {dashboardData.enrolledSubjects.map((sub) => (
                  <div
                    key={sub._id}
                    className="rounded-2xl bg-[#0d152d]/90 border border-blue-900/40 p-6 backdrop-blur-md shadow-xl"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="px-2.5 py-1 rounded-lg text-xs font-extrabold bg-blue-950 text-blue-300 border border-blue-800/50 font-mono tracking-wider">
                        {sub.code}
                      </span>
                      <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-900/40">
                        Enrolled
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-white">{sub.name}</h3>
                    <p className="text-xs text-blue-200/60 mt-1 line-clamp-2">
                      {sub.description || "Active academic subject curriculum."}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
