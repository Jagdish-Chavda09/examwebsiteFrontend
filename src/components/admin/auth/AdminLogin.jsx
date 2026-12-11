import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import { Eye, EyeOff, Lock, Mail, ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import { SERVER, header } from "../../../config/config.js";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onTouched",
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (formData) => {
    const toastId = toast.loading("Authenticating Admin access...");

    try {
      const response = await fetch(`${SERVER}/api/v1/admin/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(header?.headers || header || {}),
        },
        body: JSON.stringify({
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result?.message || result?.error?.detail || "Invalid email or password");
      }

      // Store admin session tokens
      if (result?.data?.token) {
        localStorage.setItem("adminToken", result.data.token);
        localStorage.setItem("token", result.data.token);
      }

      toast.success(result?.message || "Admin authentication successful!", {
        id: toastId,
        description: "Welcome to AI _ Exzam Admin Console.",
      });

      reset();
      navigate("/admin/dashboard", { replace: true });
    } catch (err) {
      toast.error("Admin Login Failed", {
        id: toastId,
        description: err.message || "Unable to authenticate. Please check your credentials.",
      });
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center bg-[#070b19] px-4 py-12 overflow-hidden text-slate-100">
      {/* Background ambient glow highlights */}
      <div className="absolute top-1/4 -left-20 w-80 h-80 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Login Card */}
      <div className="relative w-full max-w-md bg-[#0d152d]/90 border border-indigo-900/50 rounded-2xl p-8 sm:p-10 shadow-2xl backdrop-blur-md shadow-indigo-950/60 z-10">
        {/* Admin Badge Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 mb-4 shadow-sm shadow-indigo-950">
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
            <span>Admin Console</span>
          </div>

          <div className="inline-block p-3 rounded-2xl bg-linear-to-br from-indigo-600/30 via-purple-600/20 to-blue-600/30 border border-indigo-500/30 shadow-lg shadow-indigo-950/50 mb-3">
            <Lock className="w-6 h-6 text-indigo-400" />
          </div>

          <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-linear-to-r from-indigo-400 via-purple-300 to-blue-400">
            Administrator Sign In
          </h2>
          <p className="text-sm text-blue-200/60 mt-1.5">
            Log in to manage{" "}
            <span className="font-semibold text-indigo-300">AI _ Exzam</span> operations
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          {/* Email Field */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-blue-200/80 mb-2">
              Admin Email
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-blue-300/40">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                placeholder="admin@example.com"
                className={`w-full pl-10 pr-4 py-3 rounded-xl bg-[#090f23] text-gray-100 placeholder-blue-300/30 border text-sm transition-all duration-200 focus:outline-none focus:ring-2 ${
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
              <p className="text-red-400 text-xs mt-1.5 font-medium">
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Password Field */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-blue-200/80">
                Password
              </label>
              <Link
                to="/admin/forgotpassword"
                className="text-xs text-indigo-400 hover:text-purple-300 transition-colors font-medium"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-blue-300/40">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                className={`w-full pl-10 pr-11 py-3 rounded-xl bg-[#090f23] text-gray-100 placeholder-blue-300/30 border text-sm transition-all duration-200 focus:outline-none focus:ring-2 ${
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
              <p className="text-red-400 text-xs mt-1.5 font-medium">
                {errors.password.message}
              </p>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-4 py-3 px-4 rounded-xl font-semibold text-sm text-white bg-linear-to-r from-indigo-600 via-purple-600 to-blue-600 hover:from-indigo-500 hover:via-purple-500 hover:to-blue-500 shadow-lg shadow-indigo-950/60 hover:shadow-indigo-800/60 active:scale-[0.99] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{isSubmitting ? "Authenticating..." : "Sign In to Admin"}</span>
            {!isSubmitting && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        {/* Links Footer */}
        <div className="pt-6 mt-6 border-t border-blue-900/30 space-y-3 text-center">
          <p className="text-xs text-blue-200/50">
            Need an administrator account?{" "}
            <Link
              to="/admin/signup"
              className="text-indigo-400 hover:text-purple-300 transition-colors font-semibold ml-1"
            >
              Register as Admin
            </Link>
          </p>
          <p className="text-[11px] text-blue-300/40">
            Not an admin?{" "}
            <Link
              to="/login"
              className="text-blue-400 hover:text-blue-300 underline underline-offset-2 ml-1"
            >
              Switch to User / Student Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
