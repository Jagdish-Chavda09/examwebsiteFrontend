import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  BookOpen,
  Plus,
  Users,
  Search,
  Trash2,
  X,
  CheckCircle2,
  Sparkles,
  UserPlus,
  UserMinus,
  RefreshCw,
} from "lucide-react";
import { SERVER } from "../../../config/config.js";
import AdminNavbar from "../shared/AdminNavbar.jsx";

export default function AdminSubjects() {
  const [subjects, setSubjects] = useState([]);
  const [allStudents, setAllStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [activeSubjectForEnroll, setActiveSubjectForEnroll] = useState(null);
  const [studentSearchQuery, setStudentSearchQuery] = useState("");
  const [selectedStudentIds, setSelectedStudentIds] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const token =
    localStorage.getItem("adminToken") || localStorage.getItem("token");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: "",
      code: "",
      description: "",
    },
  });

  const fetchSubjectsAndStudents = async () => {
    setIsLoading(true);
    try {
      const [subjectsRes, studentsRes] = await Promise.all([
        fetch(`${SERVER}/api/v1/admin/subject`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${SERVER}/api/v1/admin/subject/students`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      const [subjectsData, studentsData] = await Promise.all([
        subjectsRes.json(),
        studentsRes.json(),
      ]);

      if (subjectsRes.ok && subjectsData.data) {
        setSubjects(subjectsData.data);
      }
      if (studentsRes.ok && studentsData.data) {
        setAllStudents(studentsData.data);
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to load subjects or students");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSubjectsAndStudents();
  }, []);

  // Create Subject
  const onCreateSubject = async (formData) => {
    setIsSubmitting(true);
    const toastId = toast.loading("Creating subject...");
    try {
      const res = await fetch(`${SERVER}/api/v1/admin/subject`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to create subject");

      toast.success(result.message || "Subject created successfully!", {
        id: toastId,
      });

      reset();
      setIsCreateModalOpen(false);
      fetchSubjectsAndStudents();
    } catch (err) {
      toast.error(err.message, { id: toastId });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete Subject
  const handleDeleteSubject = async (subjectId, subjectName) => {
    if (
      !window.confirm(
        `Are you sure you want to delete subject "${subjectName}" and all associated exams?`
      )
    ) {
      return;
    }

    try {
      const res = await fetch(`${SERVER}/api/v1/admin/subject/${subjectId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to delete");

      toast.success("Subject deleted successfully");
      setSubjects((prev) => prev.filter((s) => s._id !== subjectId));
    } catch (err) {
      toast.error(err.message);
    }
  };

  // Open Enroll Modal
  const openEnrollModal = (subject) => {
    setActiveSubjectForEnroll(subject);
    setSelectedStudentIds([]);
    setStudentSearchQuery("");
  };

  // Add Students to Subject
  const handleAddStudents = async () => {
    if (selectedStudentIds.length === 0) {
      toast.warning("Please select at least one student to enroll");
      return;
    }

    const toastId = toast.loading("Enrolling students...");
    try {
      const res = await fetch(
        `${SERVER}/api/v1/admin/subject/${activeSubjectForEnroll._id}/students`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ studentIds: selectedStudentIds }),
        }
      );
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to enroll students");

      toast.success(result.message, { id: toastId });
      setActiveSubjectForEnroll(result.data);
      setSelectedStudentIds([]);
      fetchSubjectsAndStudents();
    } catch (err) {
      toast.error(err.message, { id: toastId });
    }
  };

  // Remove Student from Subject
  const handleRemoveStudent = async (studentId, studentName) => {
    try {
      const res = await fetch(
        `${SERVER}/api/v1/admin/subject/${activeSubjectForEnroll._id}/students/${studentId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to remove student");

      toast.success(`${studentName} removed from subject`);
      setActiveSubjectForEnroll(result.data);
      fetchSubjectsAndStudents();
    } catch (err) {
      toast.error(err.message);
    }
  };

  // Toggle selection for student
  const toggleStudentSelection = (studentId) => {
    setSelectedStudentIds((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    );
  };

  // Filter students for the enrollment modal
  const enrolledStudentIdSet = new Set(
    (activeSubjectForEnroll?.students || []).map((s) => s._id || s)
  );

  const unenrolledStudents = allStudents.filter(
    (st) =>
      !enrolledStudentIdSet.has(st._id) &&
      (st.name.toLowerCase().includes(studentSearchQuery.toLowerCase()) ||
        st.email.toLowerCase().includes(studentSearchQuery.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-[#070b19] text-slate-100 flex flex-col relative overflow-hidden">
      <div className="absolute top-10 left-1/3 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />

      <AdminNavbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 relative z-10 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-white">
              Subject & Student Management
            </h1>
            <p className="text-sm text-blue-200/60 mt-1">
              Create curriculum subjects, define codes, and assign enrolled students.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchSubjectsAndStudents}
              className="p-2.5 rounded-xl bg-[#0d152d] hover:bg-[#131d3d] border border-indigo-900/40 text-blue-300 hover:text-white transition-all cursor-pointer"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
            </button>
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm text-white bg-linear-to-r from-indigo-600 via-purple-600 to-blue-600 hover:from-indigo-500 hover:via-purple-500 hover:to-blue-500 shadow-lg shadow-indigo-950/60 active:scale-[0.99] transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Subject</span>
            </button>
          </div>
        </div>

        {/* Subjects Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-48 rounded-2xl bg-[#0d152d]/80 border border-indigo-900/40"
              />
            ))}
          </div>
        ) : subjects.length === 0 ? (
          <div className="rounded-2xl bg-[#0d152d]/90 border border-indigo-900/40 p-12 text-center backdrop-blur-md">
            <BookOpen className="w-12 h-12 text-indigo-400/40 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-white">No Subjects Added Yet</h3>
            <p className="text-xs text-blue-200/60 max-w-sm mx-auto mt-1 mb-6">
              Create subjects like Mathematics, Physics, or Computer Science to start
              adding students and generating AI tests.
            </p>
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Create First Subject
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {subjects.map((sub) => (
              <div
                key={sub._id}
                className="rounded-2xl bg-[#0d152d]/90 border border-indigo-900/40 p-6 backdrop-blur-md shadow-xl shadow-indigo-950/30 flex flex-col justify-between hover:border-indigo-700/60 transition-all group"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <span className="px-2.5 py-1 rounded-lg text-xs font-extrabold bg-indigo-950 text-indigo-300 border border-indigo-700/50 font-mono tracking-wider">
                      {sub.code}
                    </span>
                    <button
                      onClick={() => handleDeleteSubject(sub._id, sub.name)}
                      className="p-1.5 rounded-lg text-rose-400/60 hover:text-rose-400 hover:bg-rose-950/30 transition-colors cursor-pointer"
                      title="Delete Subject"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <h3 className="text-lg font-bold text-white group-hover:text-indigo-300 transition-colors">
                    {sub.name}
                  </h3>
                  <p className="text-xs text-blue-200/60 mt-1 line-clamp-2">
                    {sub.description || "No curriculum description provided."}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-indigo-900/30 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-blue-200/60 flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-indigo-400" />
                      <span>{sub.studentCount || 0} Students Enrolled</span>
                    </span>
                    <span className="text-blue-200/60">
                      {sub.examCount || 0} Exams
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => openEnrollModal(sub)}
                      className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold bg-indigo-950/60 hover:bg-indigo-900/60 text-indigo-300 border border-indigo-800/40 transition-all cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Students</span>
                    </button>

                    <Link
                      to={`/admin/exams?subjectId=${sub._id}`}
                      className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold bg-purple-950/40 hover:bg-purple-900/40 text-purple-300 border border-purple-800/40 transition-all text-center"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>AI Exam</span>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* CREATE SUBJECT MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#0d152d] border border-indigo-800/50 p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-indigo-900/30">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-indigo-400" />
                <h3 className="text-lg font-bold text-white">Create New Subject</h3>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1 rounded-lg text-blue-300/60 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onCreateSubject)} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-blue-200/80 mb-1.5">
                  Subject Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Data Structures & Algorithms"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090f23] text-gray-100 border border-blue-900/60 focus:border-indigo-500 focus:outline-none text-sm"
                  {...register("name", { required: "Subject name is required" })}
                />
                {errors.name && (
                  <p className="text-red-400 text-xs mt-1">{errors.name.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-blue-200/80 mb-1.5">
                  Subject Code
                </label>
                <input
                  type="text"
                  placeholder="e.g. CS201"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090f23] text-gray-100 border border-blue-900/60 focus:border-indigo-500 focus:outline-none text-sm uppercase font-mono"
                  {...register("code", { required: "Subject code is required" })}
                />
                {errors.code && (
                  <p className="text-red-400 text-xs mt-1">{errors.code.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-blue-200/80 mb-1.5">
                  Description (Optional)
                </label>
                <textarea
                  rows="3"
                  placeholder="Brief curriculum description..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090f23] text-gray-100 border border-blue-900/60 focus:border-indigo-500 focus:outline-none text-sm resize-none"
                  {...register("description")}
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-blue-300/60 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl font-semibold text-xs text-white bg-linear-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-lg shadow-indigo-950/60 transition-all cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? "Creating..." : "Save Subject"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MANAGE STUDENTS MODAL */}
      {activeSubjectForEnroll && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-[#0d152d] border border-indigo-800/50 shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="p-6 border-b border-indigo-900/40 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-bold text-white">
                    Manage Enrolled Students
                  </h3>
                  <span className="px-2 py-0.5 rounded text-xs font-mono font-bold bg-indigo-950 text-indigo-300 border border-indigo-800/40">
                    {activeSubjectForEnroll.code}
                  </span>
                </div>
                <p className="text-xs text-blue-200/60 mt-0.5">
                  Subject: {activeSubjectForEnroll.name}
                </p>
              </div>
              <button
                onClick={() => setActiveSubjectForEnroll(null)}
                className="p-1 rounded-lg text-blue-300/60 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content - Two Sections */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Currently Enrolled Students */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-blue-300/80 mb-3 flex items-center gap-2">
                  <Users className="w-4 h-4 text-emerald-400" />
                  <span>
                    Currently Enrolled (
                    {activeSubjectForEnroll.students?.length || 0})
                  </span>
                </h4>

                {(!activeSubjectForEnroll.students ||
                  activeSubjectForEnroll.students.length === 0) ? (
                  <p className="text-xs text-blue-300/40 italic p-3 rounded-xl bg-[#090f23]/60 border border-blue-900/20">
                    No students currently enrolled in this subject.
                  </p>
                ) : (
                  <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
                    {activeSubjectForEnroll.students.map((st) => (
                      <div
                        key={st._id}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-[#090f23]/80 border border-indigo-950"
                      >
                        <div>
                          <p className="text-xs font-bold text-white">{st.name}</p>
                          <p className="text-[11px] text-blue-300/50">{st.email}</p>
                        </div>
                        <button
                          onClick={() => handleRemoveStudent(st._id, st.name)}
                          className="p-1 rounded text-rose-400/60 hover:text-rose-400 hover:bg-rose-950/30 transition-colors"
                          title="Remove from Subject"
                        >
                          <UserMinus className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Add New Students */}
              <div className="pt-4 border-t border-indigo-900/40">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-blue-300/80 flex items-center gap-2">
                    <UserPlus className="w-4 h-4 text-indigo-400" />
                    <span>Enroll More Students</span>
                  </h4>

                  {/* Search Input */}
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-blue-400/40 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search students..."
                      value={studentSearchQuery}
                      onChange={(e) => setStudentSearchQuery(e.target.value)}
                      className="pl-8 pr-3 py-1.5 text-xs rounded-xl bg-[#090f23] border border-blue-900/60 text-white placeholder-blue-300/30 focus:outline-none focus:border-indigo-500 w-48 sm:w-56"
                    />
                  </div>
                </div>

                {unenrolledStudents.length === 0 ? (
                  <p className="text-xs text-blue-300/40 italic p-3 rounded-xl bg-[#090f23]/60">
                    No additional unregistered students found matching search.
                  </p>
                ) : (
                  <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
                    {unenrolledStudents.map((st) => {
                      const isSelected = selectedStudentIds.includes(st._id);
                      return (
                        <div
                          key={st._id}
                          onClick={() => toggleStudentSelection(st._id)}
                          className={`flex items-center justify-between p-2.5 rounded-xl border transition-all cursor-pointer ${
                            isSelected
                              ? "bg-indigo-950/60 border-indigo-500/60"
                              : "bg-[#090f23]/60 border-indigo-950 hover:border-indigo-800/40"
                          }`}
                        >
                          <div>
                            <p className="text-xs font-bold text-white">
                              {st.name}
                            </p>
                            <p className="text-[11px] text-blue-300/50">
                              {st.email}
                            </p>
                          </div>
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {}}
                            className="w-4 h-4 rounded text-indigo-600 accent-indigo-600 cursor-pointer"
                          />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-indigo-900/40 bg-[#090f23]/80 flex items-center justify-between">
              <span className="text-xs text-blue-300/60">
                {selectedStudentIds.length} student(s) selected
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveSubjectForEnroll(null)}
                  className="px-3.5 py-1.5 text-xs font-semibold text-blue-300/60 hover:text-white"
                >
                  Done
                </button>
                <button
                  type="button"
                  onClick={handleAddStudents}
                  disabled={selectedStudentIds.length === 0}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-linear-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-40 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Enroll Selected</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
