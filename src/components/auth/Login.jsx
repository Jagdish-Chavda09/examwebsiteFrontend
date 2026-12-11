import { useForm } from "react-hook-form";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import { Eye, EyeOff, Lock, Mail, ArrowRight } from "lucide-react";
import { SERVER, header } from "../../config/config.js";
import { useState } from "react";

export default function Login() {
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
    const toastId = toast.loading("Signing in to AI _ Exzam...");

    try {
      const response = await fetch(`${SERVER}/api/v1/user/auth/login`, {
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
        throw new Error(result?.message || "Invalid email or password");
      }

      localStorage.setItem("token", result.data.token);

      toast.success(result?.message || "Login successful!", {
        id: toastId,
        description: "Welcome back to AI _ Exzam.",
      });

      reset();
      navigate("/dashboard", { replace: true });
    } catch (err) {
      toast.error("Login Failed", {
        id: toastId,
        description: err.message || "Unable to authenticate. Please try again.",
      });
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center bg-[#070b19] px-4 py-12 overflow-hidden text-slate-100">
      {/* Background ambient glow circles */}
      <div className="absolute top-1/4 -left-20 w-80 h-80 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

      {/* Main Login Card */}
      <div className="relative w-full max-w-md bg-[#0d152d]/90 border border-blue-900/40 rounded-2xl p-8 sm:p-10 shadow-2xl backdrop-blur-md shadow-blue-950/60 z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-block p-3 rounded-2xl bg-linear-to-br from-blue-600/30 via-indigo-600/20 to-purple-600/30 border border-blue-500/30 shadow-lg shadow-blue-950/50 mb-3">
            <Lock className="w-6 h-6 text-blue-400" />
          </div>
          <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-linear-to-brfrom-blue-400 via-indigo-300 to-purple-400">
            Welcome Back
          </h2>
          <p className="text-sm text-blue-200/60 mt-1.5">
            Log in to continue with{" "}
            <span className="font-semibold text-blue-300">AI _ Exzam</span>
          </p>
        </div>

        {/* Login Form */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5"
          noValidate
        >
          {/* Email Field */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-blue-200/80 mb-2">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-blue-300/40">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                placeholder="you@example.com"
                className={`w-full pl-10 pr-4 py-3 rounded-xl bg-[#090f23] text-gray-100 placeholder-blue-300/30 border text-sm transition-all duration-200 focus:outline-none focus:ring-2 ${
                  errors.email
                    ? "border-red-500/80 focus:ring-red-500/30"
                    : "border-blue-900/60 focus:border-purple-500 focus:ring-purple-500/30"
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
                to="/forgotpassword"
                className="text-xs text-blue-400 hover:text-purple-300 transition-colors font-medium"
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
                })}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-blue-300/50 hover:text-blue-200 transition-colors cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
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
            className="w-full mt-4 py-3 px-4 rounded-xl font-semibold text-sm text-white bg-linear-to-br from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:via-indigo-500 hover:to-purple-500 shadow-lg shadow-indigo-950/60 hover:shadow-indigo-800/60 active:scale-[0.99] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{isSubmitting ? "Signing in..." : "Sign In"}</span>
            {!isSubmitting && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        {/* Footer Navigation */}
        <p className="text-center text-xs text-blue-200/50 mt-6">
          Don't have an account?{" "}
          <Link
            to="/signup"
            className="text-blue-400 hover:text-purple-300 transition-colors font-medium ml-1"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
