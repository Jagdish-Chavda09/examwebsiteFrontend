import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { SERVER } from "../../config/config.js";

export default function Signup() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onTouched",
  });

  const onSubmit = async (data) => {
    const toastId = toast.loading("Creating your account...");

    try {
      const response = await fetch(`${SERVER}/api/v1/user/auth/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Signup failed");
      }

      console.log(result);

      toast.success(result.message || "Account created successfully!", {
        id: toastId,
        description: "You can now log in to your account.",
      });

      reset();
    } catch (err) {
      toast.error("Signup Error", {
        id: toastId,
        description: err.message,
      });
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center bg-[#070b19] px-4 py-12 overflow-hidden">
      {/* Background ambient glow circles */}
      <div className="absolute top-1/4 -left-20 w-80 h-80 bg-blue-600/25 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-purple-600/25 rounded-full blur-3xl pointer-events-none" />

      {/* Signup Card */}
      <div className="relative w-full max-w-md bg-[#0d152d]/90 border border-blue-900/40 rounded-2xl p-8 shadow-2xl backdrop-blur-md shadow-blue-950/50">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-linear-to-r from-blue-400 via-indigo-300 to-purple-400">
            Create an Account
          </h2>
          <p className="text-sm text-blue-200/60 mt-1.5">
            Join us today and explore the platform
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5"
          noValidate
        >
          {/* Full Name Field */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-blue-200/80 mb-2">
              Full Name
            </label>
            <input
              type="text"
              placeholder="Alex Johnson"
              className={`w-full px-4 py-3 rounded-xl bg-[#090f23] text-gray-100 placeholder-blue-300/30 border text-sm transition-all duration-200 focus:outline-none focus:ring-2 ${
                errors.name
                  ? "border-red-500/80 focus:ring-red-500/30"
                  : "border-blue-900/60 focus:border-blue-500 focus:ring-blue-500/30"
              }`}
              {...register("name", {
                required: "Name is required",
                minLength: {
                  value: 2,
                  message: "Name must be at least 2 characters",
                },
              })}
            />
            {errors.name && (
              <p className="text-red-400 text-xs mt-1.5 font-medium">
                {errors.name.message}
              </p>
            )}
          </div>

          {/* Email Field */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-blue-200/80 mb-2">
              Email Address
            </label>
            <input
              type="email"
              placeholder="name@example.com"
              className={`w-full px-4 py-3 rounded-xl bg-[#090f23] text-gray-100 placeholder-blue-300/30 border text-sm transition-all duration-200 focus:outline-none focus:ring-2 ${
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
            {errors.email && (
              <p className="text-red-400 text-xs mt-1.5 font-medium">
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Password Field */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-blue-200/80 mb-2">
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              className={`w-full px-4 py-3 rounded-xl bg-[#090f23] text-gray-100 placeholder-blue-300/30 border text-sm transition-all duration-200 focus:outline-none focus:ring-2 ${
                errors.password
                  ? "border-red-500/80 focus:ring-red-500/30"
                  : "border-blue-900/60 focus:border-indigo-500 focus:ring-indigo-500/30"
              }`}
              {...register("password", {
                required: "Password is required",
                minLength: {
                  value: 6,
                  message: "Password must be at least 6 characters",
                },
              })}
            />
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
            className="w-full mt-4 py-3 px-4 rounded-xl font-semibold text-sm text-white bg-linear-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:via-indigo-500 hover:to-purple-500 shadow-lg shadow-indigo-900/40 hover:shadow-indigo-800/60 active:scale-[0.99] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isSubmitting ? "Creating account..." : "Sign Up"}
          </button>
        </form>

        <p className="text-center text-xs text-blue-200/50 mt-6">
          Already have an account?{" "}
          <a
            href="/login"
            className="text-blue-400 hover:text-purple-300 transition-colors font-medium"
          >
            Log in
          </a>
        </p>
      </div>
    </div>
  );
}
