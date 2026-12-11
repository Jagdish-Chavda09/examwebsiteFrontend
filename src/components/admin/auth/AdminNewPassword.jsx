import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Eye, EyeOff, Lock, ArrowLeft, ShieldCheck, CheckCircle2 } from "lucide-react";
import { SERVER, header } from "../../../config/config.js";

export default function AdminNewPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onTouched",
    defaultValues: {
      newPassword: "",
      confirmPassword: "",
    },
  });

  const newPassword = watch("newPassword", "");

  const handleResetPassword = async (formData) => {
    if (!token) {
      toast.error("Invalid or missing administrator reset token");
      return;
    }

    const toastId = toast.loading("Updating administrator password...");

    try {
      const response = await fetch(`${SERVER}/api/v1/admin/auth/change-password`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(header?.headers || header || {}),
        },
        body: JSON.stringify({
          token,
          password: formData.newPassword,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result?.message || result?.error?.detail || "Failed to reset administrator password");
      }

      toast.success(result?.message || "Administrator password updated successfully!", {
        id: toastId,
        description: "You can now log in with your new credentials.",
      });

      setTimeout(() => {
        navigate("/admin/login", { replace: true });
      }, 1200);
    } catch (error) {
      toast.error("Password Update Failed", {
        id: toastId,
        description: error.message || "Something went wrong. Please request a new reset link.",
      });
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center bg-[#070b19] px-4 py-12 overflow-hidden text-slate-100">
      {/* Background ambient glow highlights */}
      <div className="absolute top-1/4 -left-20 w-80 h-80 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

      {/* Main Card */}
      <div className="relative w-full max-w-md bg-[#0d152d]/90 border border-indigo-900/50 rounded-2xl p-8 sm:p-10 shadow-2xl backdrop-blur-md shadow-indigo-950/60 z-10">
        {/* Header Admin Badge */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 mb-3 shadow-sm shadow-indigo-950">
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
            <span>Admin Console</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-linear-to-r from-indigo-400 via-purple-300 to-blue-400">
            Set New Password
          </h2>
          <p className="text-xs sm:text-sm text-blue-200/60 mt-1.5">
            Create and confirm your updated administrator password.
          </p>
        </div>

        {!token ? (
          <div className="text-center space-y-4">
            <div className="p-4 bg-rose-950/40 border border-rose-800/40 rounded-xl text-xs sm:text-sm text-rose-300 leading-relaxed">
              Missing or expired administrator reset token. Please request a new link from the forgot password page.
            </div>
            <Link
              to="/admin/forgotpassword"
              className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-all shadow-md shadow-indigo-950/60"
            >
              Request New Reset Link
            </Link>
            <div>
              <Link
                to="/admin/login"
                className="text-xs text-blue-300/70 hover:text-white transition-colors"
              >
                Back to Admin Login
              </Link>
            </div>
          </div>
        ) : (
          <form className="space-y-4" onSubmit={handleSubmit(handleResetPassword)} noValidate>
            {/* New Password */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-blue-200/80 mb-1.5">
                New Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-blue-300/40">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="At least 8 characters"
                  className={`w-full pl-10 pr-11 py-2.5 rounded-xl bg-[#090f23] text-gray-100 placeholder-blue-300/30 border text-sm transition-all duration-200 focus:outline-none focus:ring-2 ${
                    errors.newPassword
                      ? "border-red-500/80 focus:ring-red-500/30"
                      : "border-blue-900/60 focus:border-indigo-500 focus:ring-indigo-500/30"
                  }`}
                  {...register("newPassword", {
                    required: "Password is required",
                    minLength: {
                      value: 8,
                      message: "Password must be at least 8 characters",
                    },
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-blue-300/50 hover:text-blue-200 transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.newPassword && (
                <p className="text-red-400 text-xs mt-1 font-medium">
                  {errors.newPassword.message}
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-blue-200/80 mb-1.5">
                Confirm New Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-blue-300/40">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Repeat new password"
                  className={`w-full pl-10 pr-11 py-2.5 rounded-xl bg-[#090f23] text-gray-100 placeholder-blue-300/30 border text-sm transition-all duration-200 focus:outline-none focus:ring-2 ${
                    errors.confirmPassword
                      ? "border-red-500/80 focus:ring-red-500/30"
                      : "border-blue-900/60 focus:border-indigo-500 focus:ring-indigo-500/30"
                  }`}
                  {...register("confirmPassword", {
                    required: "Please confirm your password",
                    validate: (value) => value === newPassword || "Passwords do not match",
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-blue-300/50 hover:text-blue-200 transition-colors cursor-pointer"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-red-400 text-xs mt-1 font-medium">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-3 py-3 px-4 rounded-xl font-semibold text-sm text-white bg-linear-to-r from-indigo-600 via-purple-600 to-blue-600 hover:from-indigo-500 hover:via-purple-500 hover:to-blue-500 shadow-lg shadow-indigo-950/60 hover:shadow-indigo-800/60 active:scale-[0.99] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isSubmitting ? "Updating Admin Password..." : "Set New Password"}
            </button>

            <div className="text-center pt-2">
              <Link
                to="/admin/login"
                className="inline-flex items-center text-xs text-blue-300/70 hover:text-white transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5 mr-1" />
                Back to Admin Login
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
