import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { SERVER, header } from "../../../config/config.js";

export default function AdminSignup() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onTouched",
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const passwordValue = watch("password");

  const onSubmit = async (formData) => {
    const toastId = toast.loading("Creating Administrator account...");

    try {
      const response = await fetch(`${SERVER}/api/v1/admin/auth/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(header?.headers || header || {}),
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result?.message || result?.error?.detail || "Admin registration failed");
      }

      setRegisteredEmail(formData.email.trim().toLowerCase());

      toast.success(result?.message || "Administrator account created!", {
        id: toastId,
        description: "Please check your inbox to verify your email.",
      });

      reset();
    } catch (err) {
      toast.error("Admin Registration Error", {
        id: toastId,
        description: err.message || "Failed to create administrator account.",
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
        {registeredEmail ? (
          /* Confirmation State */
          <div className="text-center space-y-6">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 mx-auto shadow-lg shadow-emerald-950/50">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-white tracking-tight">
                Verify Your Admin Email
              </h2>
              <p className="text-sm text-blue-200/70">
                A verification link has been sent to your administrator address:
              </p>
              <p className="text-sm font-semibold text-indigo-300 bg-indigo-950/40 py-2 px-3 rounded-xl border border-indigo-800/40 inline-block break-all">
                {registeredEmail}
              </p>
              <p className="text-xs text-blue-200/50 pt-2">
                Click the link in the email to activate your account before logging in.
              </p>
            </div>

            <div className="pt-2 space-y-3">
              <Link
                to="/admin/login"
                className="w-full inline-flex items-center justify-center py-3 px-4 rounded-xl font-semibold text-sm text-white bg-linear-to-r from-indigo-600 via-purple-600 to-blue-600 hover:from-indigo-500 hover:via-purple-500 hover:to-blue-500 shadow-lg shadow-indigo-950/60 transition-all duration-200"
              >
                Go to Admin Login
              </Link>

              <button
                type="button"
                onClick={() => setRegisteredEmail("")}
                className="w-full py-2.5 px-4 text-xs text-blue-300/70 hover:text-white transition-colors cursor-pointer"
              >
                Register another admin
              </button>
            </div>
          </div>
        ) : (
          /* Signup Form */
          <>
            {/* Header */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 mb-3 shadow-sm shadow-indigo-950">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                <span>Admin Console</span>
              </div>
              <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-linear-to-r from-indigo-400 via-purple-300 to-blue-400">
                Admin Registration
              </h2>
              <p className="text-sm text-blue-200/60 mt-1.5">
                Create an administrator account for{" "}
                <span className="font-semibold text-indigo-300">AI _ Exzam</span>
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-blue-200/80 mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-blue-300/40">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    placeholder="Admin Name"
                    className={`w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#090f23] text-gray-100 placeholder-blue-300/30 border text-sm transition-all duration-200 focus:outline-none focus:ring-2 ${
                      errors.name
                        ? "border-red-500/80 focus:ring-red-500/30"
                        : "border-blue-900/60 focus:border-indigo-500 focus:ring-indigo-500/30"
                    }`}
                    {...register("name", {
                      required: "Name is required",
                      minLength: {
                        value: 2,
                        message: "Name must be at least 2 characters",
                      },
                    })}
                  />
                </div>
                {errors.name && (
                  <p className="text-red-400 text-xs mt-1 font-medium">
                    {errors.name.message}
                  </p>
                )}
              </div>

              {/* Email Address */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-blue-200/80 mb-1.5">
                  Admin Email
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-blue-300/40">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    placeholder="admin@example.com"
                    className={`w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#090f23] text-gray-100 placeholder-blue-300/30 border text-sm transition-all duration-200 focus:outline-none focus:ring-2 ${
                      errors.email
                        ? "border-red-500/80 focus:ring-red-500/30"
                        : "border-blue-900/60 focus:border-indigo-500 focus:ring-indigo-500/30"
                    }`}
                    {...register("email", {
                      required: "Email is required",
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: "Please enter a valid email address",
                      },
                    })}
                  />
                </div>
                {errors.email && (
                  <p className="text-red-400 text-xs mt-1 font-medium">
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-blue-200/80 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-blue-300/40">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="At least 8 characters"
                    className={`w-full pl-10 pr-11 py-2.5 rounded-xl bg-[#090f23] text-gray-100 placeholder-blue-300/30 border text-sm transition-all duration-200 focus:outline-none focus:ring-2 ${
                      errors.password
                        ? "border-red-500/80 focus:ring-red-500/30"
                        : "border-blue-900/60 focus:border-indigo-500 focus:ring-indigo-500/30"
                    }`}
                    {...register("password", {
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
                {errors.password && (
                  <p className="text-red-400 text-xs mt-1 font-medium">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-blue-200/80 mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-blue-300/40">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Repeat password"
                    className={`w-full pl-10 pr-11 py-2.5 rounded-xl bg-[#090f23] text-gray-100 placeholder-blue-300/30 border text-sm transition-all duration-200 focus:outline-none focus:ring-2 ${
                      errors.confirmPassword
                        ? "border-red-500/80 focus:ring-red-500/30"
                        : "border-blue-900/60 focus:border-indigo-500 focus:ring-indigo-500/30"
                    }`}
                    {...register("confirmPassword", {
                      required: "Please confirm your password",
                      validate: (val) => val === passwordValue || "Passwords do not match",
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
                  <p className="text-red-400 text-xs mt-1 font-medium">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-2 py-3 px-4 rounded-xl font-semibold text-sm text-white bg-linear-to-r from-indigo-600 via-purple-600 to-blue-600 hover:from-indigo-500 hover:via-purple-500 hover:to-blue-500 shadow-lg shadow-indigo-950/60 hover:shadow-indigo-800/60 active:scale-[0.99] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{isSubmitting ? "Creating Admin Account..." : "Create Admin Account"}</span>
                {!isSubmitting && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            {/* Footer */}
            <div className="pt-6 mt-6 border-t border-blue-900/30 space-y-2 text-center">
              <p className="text-xs text-blue-200/50">
                Already registered as Admin?{" "}
                <Link
                  to="/admin/login"
                  className="text-indigo-400 hover:text-purple-300 transition-colors font-semibold ml-1"
                >
                  Admin Sign In
                </Link>
              </p>
              <p className="text-[11px] text-blue-300/40">
                Student or test-taker?{" "}
                <Link
                  to="/signup"
                  className="text-blue-400 hover:text-blue-300 underline underline-offset-2 ml-1"
                >
                  Create User Account
                </Link>
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
