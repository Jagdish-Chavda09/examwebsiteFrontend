import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import {
  Mail,
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  AlertCircle,
  Loader2,
  KeyRound,
} from "lucide-react";
import { SERVER, header } from "../../../config/config.js";

export default function AdminForgotPassword() {
  const [submittedEmail, setSubmittedEmail] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onTouched",
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (formData) => {
    const toastId = toast.loading("Sending administrator password reset link...");

    try {
      const email = formData.email.trim().toLowerCase();
      const response = await fetch(`${SERVER}/api/v1/admin/auth/forgot-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(header?.headers || header || {}),
        },
        body: JSON.stringify({ email }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result?.message || result?.error?.detail || "Failed to process password reset");
      }

      setSubmittedEmail(email);

      toast.success(result?.message || "Password reset link sent!", {
        id: toastId,
        description: "Please check your inbox for instructions.",
      });

      reset();
    } catch (err) {
      toast.error("Reset Request Failed", {
        id: toastId,
        description: err.message || "Unable to send reset link. Please try again.",
      });
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center bg-[#070b19] px-4 py-12 overflow-hidden text-slate-100">
      {/* Background ambient glow highlights */}
      <div className="absolute top-1/4 -left-20 w-80 h-80 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Card */}
      <div className="relative w-full max-w-md bg-[#0d152d]/90 border border-indigo-900/50 rounded-2xl p-8 sm:p-10 shadow-2xl backdrop-blur-md shadow-indigo-950/60 z-10">
        {/* Header Admin Badge */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 mb-3 shadow-sm shadow-indigo-950">
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
            <span>Admin Console</span>
          </div>

          <div className="inline-block p-3 rounded-2xl bg-linear-to-br from-indigo-600/30 via-purple-600/20 to-blue-600/30 border border-indigo-500/30 shadow-lg shadow-indigo-950/50 mb-3">
            <KeyRound className="w-6 h-6 text-indigo-400" />
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-linear-to-r from-indigo-400 via-purple-300 to-blue-400">
            Recover Admin Access
          </h2>
          <p className="text-sm text-blue-200/60 mt-1.5">
            Enter your administrator email to receive a password reset link
          </p>
        </div>

        {submittedEmail ? (
          /* Confirmation Screen */
          <div className="text-center space-y-6">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 mx-auto shadow-lg shadow-emerald-950/50">
              <CheckCircle2 className="w-7 h-7" />
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-bold text-white tracking-tight">
                Instructions Dispatched
              </h3>
              <p className="text-xs text-blue-200/70">
                If an administrator account exists, a secure reset link has been dispatched to:
              </p>
              <p className="text-xs sm:text-sm font-semibold text-indigo-300 bg-indigo-950/50 py-2 px-3 rounded-xl border border-indigo-800/40 inline-block break-all">
                {submittedEmail}
              </p>
              <p className="text-[11px] text-blue-300/50 pt-2">
                The link is cryptographically signed and expires shortly.
              </p>
            </div>

            <div className="pt-2 space-y-3">
              <button
                type="button"
                onClick={() => setSubmittedEmail("")}
                className="w-full py-2.5 px-4 bg-[#090f23] hover:bg-indigo-950/50 border border-indigo-800/40 text-blue-200 text-xs sm:text-sm font-medium rounded-xl transition-all duration-200 cursor-pointer"
              >
                Send to another email
              </button>

              <Link
                to="/admin/login"
                className="inline-flex items-center justify-center text-xs sm:text-sm font-medium text-indigo-400 hover:text-white transition-colors"
              >
                <ArrowLeft className="w-4 h-4 mr-1.5" />
                Return to Admin Login
              </Link>
            </div>
          </div>
        ) : (
          /* Email Input Form */
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-blue-200/80 mb-2">
                Administrator Email Address
              </label>

              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-blue-300/40">
                  <Mail className="w-4 h-4" />
                </span>

                <input
                  type="email"
                  placeholder="admin@example.com"
                  autoComplete="email"
                  {...register("email", {
                    required: "Email address is required",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Please enter a valid email address",
                    },
                  })}
                  className={`w-full pl-10 pr-4 py-3 rounded-xl bg-[#090f23] text-gray-100 placeholder-blue-300/30 border text-sm transition-all duration-200 focus:outline-none focus:ring-2 ${
                    errors.email
                      ? "border-red-500/80 focus:ring-red-500/30"
                      : "border-blue-900/60 focus:border-indigo-500 focus:ring-indigo-500/30"
                  }`}
                />
              </div>

              {errors.email && (
                <p className="inline-flex items-center text-xs text-red-400 mt-1.5 font-medium">
                  <AlertCircle className="w-3.5 h-3.5 mr-1 shrink-0" />
                  {errors.email.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center py-3 px-4 rounded-xl font-semibold text-sm text-white bg-linear-to-r from-indigo-600 via-purple-600 to-blue-600 hover:from-indigo-500 hover:via-purple-500 hover:to-blue-500 shadow-lg shadow-indigo-950/60 hover:shadow-indigo-800/60 active:scale-[0.99] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Sending Reset Link...
                </>
              ) : (
                "Send Reset Link"
              )}
            </button>

            <div className="text-center pt-2">
              <Link
                to="/admin/login"
                className="inline-flex items-center text-xs sm:text-sm font-medium text-blue-300/70 hover:text-white transition-colors"
              >
                <ArrowLeft className="w-4 h-4 mr-1.5" />
                Back to Admin Login
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
