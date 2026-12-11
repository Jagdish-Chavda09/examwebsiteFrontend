import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  Eye,
  EyeOff,
  Lock,
  KeyRound,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { SERVER } from "../../config/config.js";

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const navigate = useNavigate();

  const [showNewPassword, setShowNewPassword] = useState(false);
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
      toast.error("Invalid or missing reset token");
      return;
    }

    const loadingId = toast.loading("Updating password...");

    try {
      const response = await fetch(
        `${SERVER}/api/v1/user/auth/change-password`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            token,
            password: formData.newPassword,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result?.message || "Failed to reset password");
      }

      toast.success(result?.message || "Password updated successfully!", {
        id: loadingId,
      });

      setTimeout(() => {
        navigate("/login");
      }, 1200);
    } catch (error) {
      toast.error(error.message || "Something went wrong", {
        id: loadingId,
      });
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center bg-[#070b19] px-4 py-12 overflow-hidden text-slate-100">
      {/* Background ambient glow circles */}
      <div className="absolute top-1/4 -left-20 w-80 h-80 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

      {/* Main Reset Password Card */}
      <div className="relative w-full max-w-md bg-[#0d152d]/90 border border-blue-900/40 rounded-2xl p-8 sm:p-10 shadow-2xl backdrop-blur-md shadow-blue-950/60 z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-block p-3 rounded-2xl bg-linear-to-br from-blue-600/30 via-indigo-600/20 to-purple-600/30 border border-blue-500/30 shadow-lg shadow-blue-950/50 mb-3">
            <KeyRound className="w-6 h-6 text-blue-400" />
          </div>
          <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-linear-to-br from-blue-400 via-indigo-300 to-purple-400">
            Create New Password
          </h2>
          <p className="text-sm text-blue-200/60 mt-1.5">
            Secure your{" "}
            <span className="font-semibold text-blue-300">AI _ Exzam</span>{" "}
            account with a new password
          </p>
        </div>

        {!token ? (
          <div className="text-center space-y-5">
            <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-sm text-red-300 flex flex-col items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-400" />
              <p>
                Missing or invalid password reset token. Please request a new
                link.
              </p>
            </div>
            <Link
              to="/forgotpassword"
              className="w-full py-3 px-4 rounded-xl font-semibold text-sm text-white bg-linear-to-br from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:via-indigo-500 hover:to-purple-500 shadow-lg shadow-indigo-950/60 hover:shadow-indigo-800/60 transition-all duration-200 inline-flex items-center justify-center gap-2"
            >
              <span>Request New Reset Link</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <form
            className="space-y-5"
            onSubmit={handleSubmit(handleResetPassword)}
            noValidate
          >
            {/* New Password Field */}
            <div>
              <label
                htmlFor="newPassword"
                className="block text-xs font-semibold uppercase tracking-wider text-blue-200/80 mb-2"
              >
                New Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-blue-300/40">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type={showNewPassword ? "text" : "password"}
                  id="newPassword"
                  placeholder="Enter at least 8 characters"
                  className={`w-full pl-10 pr-11 py-3 rounded-xl bg-[#090f23] text-gray-100 placeholder-blue-300/30 border text-sm transition-all duration-200 focus:outline-none focus:ring-2 ${
                    errors.newPassword
                      ? "border-red-500/80 focus:ring-red-500/30"
                      : "border-blue-900/60 focus:border-purple-500 focus:ring-purple-500/30"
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
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-blue-300/50 hover:text-blue-200 transition-colors cursor-pointer"
                >
                  {showNewPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {errors.newPassword && (
                <p className="text-red-400 text-xs mt-1.5 font-medium">
                  {errors.newPassword.message}
                </p>
              )}
            </div>

            {/* Confirm Password Field */}
            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-xs font-semibold uppercase tracking-wider text-blue-200/80 mb-2"
              >
                Confirm Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-blue-300/40">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  id="confirmPassword"
                  placeholder="Re-enter your new password"
                  className={`w-full pl-10 pr-11 py-3 rounded-xl bg-[#090f23] text-gray-100 placeholder-blue-300/30 border text-sm transition-all duration-200 focus:outline-none focus:ring-2 ${
                    errors.confirmPassword
                      ? "border-red-500/80 focus:ring-red-500/30"
                      : "border-blue-900/60 focus:border-indigo-500 focus:ring-indigo-500/30"
                  }`}
                  {...register("confirmPassword", {
                    required: "Please confirm your password",
                    validate: (value) =>
                      value === newPassword || "Passwords do not match",
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-blue-300/50 hover:text-blue-200 transition-colors cursor-pointer"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-red-400 text-xs mt-1.5 font-medium">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-4 py-3 px-4 rounded-xl font-semibold text-sm text-white bg-linear-to-br from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:via-indigo-500 hover:to-purple-500 shadow-lg shadow-indigo-950/60 hover:shadow-indigo-800/60 active:scale-[0.99] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Updating Password...</span>
                </>
              ) : (
                <>
                  <span>Reset Password</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* Footer Navigation */}
        <div className="text-center mt-6">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs text-blue-400 hover:text-purple-300 transition-colors font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to login</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;