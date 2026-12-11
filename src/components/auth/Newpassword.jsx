import { useForm } from "react-hook-form";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { SERVER } from "../../config/config.js";
import { toast } from "sonner";

function ResetPassword() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token");
    const navigate = useNavigate();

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
        <div className="flex w-full h-screen items-center justify-center bg-gradient-to-br from-blue-100 via-white to-cyan-100 px-4 sm:px-6">
            <div className="w-full max-w-md p-8 bg-white shadow-lg rounded-2xl border border-gray-200">
                {/* Brand Header */}
                <div className="mb-8 text-center">
                    <h1 className="font-serif font-bold bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent text-3xl mb-2">
                        SpendWithMe
                    </h1>
                    <p className="text-gray-600 text-lg font-medium">Create New Password</p>
                    <p className="text-gray-400 text-xs mt-1">
                        Enter and confirm your new secure password.
                    </p>
                </div>

                {!token ? (
                    <div className="text-center space-y-4">
                        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
                            Missing or invalid password reset token. Please request a new link.
                        </div>
                        <Link
                            to="/forgot-password"
                            className="inline-block text-sm text-blue-600 hover:text-blue-700 font-medium"
                        >
                            Request new reset link
                        </Link>
                    </div>
                ) : (
                    <form className="space-y-4" onSubmit={handleSubmit(handleResetPassword)} noValidate>
                        {/* New Password Field */}
                        <div className="space-y-1">
                            <label htmlFor="newPassword" className="block text-gray-700 text-sm font-medium">
                                New Password
                            </label>
                            <input
                                type="password"
                                id="newPassword"
                                className={`p-3 border ${errors.newPassword ? "border-red-500" : "border-gray-300"
                                    } rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent transition-all`}
                                placeholder="Enter at least 8 characters"
                                {...register("newPassword", {
                                    required: "Password is required",
                                    minLength: {
                                        value: 8,
                                        message: "Password must be at least 8 characters",
                                    },
                                })}
                            />
                            {errors.newPassword && (
                                <p className="text-red-500 text-xs mt-1">{errors.newPassword.message}</p>
                            )}
                        </div>

                        {/* Confirm Password Field */}
                        <div className="space-y-1">
                            <label htmlFor="confirmPassword" className="block text-gray-700 text-sm font-medium">
                                Confirm Password
                            </label>
                            <input
                                type="password"
                                id="confirmPassword"
                                className={`p-3 border ${errors.confirmPassword ? "border-red-500" : "border-gray-300"
                                    } rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent transition-all`}
                                placeholder="Re-enter your new password"
                                {...register("confirmPassword", {
                                    required: "Please confirm your password",
                                    validate: (value) =>
                                        value === newPassword || "Passwords do not match",
                                })}
                            />
                            {errors.confirmPassword && (
                                <p className="text-red-500 text-xs mt-1">{errors.confirmPassword.message}</p>
                            )}
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            className="w-full h-12 mt-6 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-medium rounded-lg transition-all hover:from-cyan-600 hover:to-blue-700 flex items-center justify-center disabled:opacity-60 disabled:cursor-not-allowed"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? (
                                <span className="flex items-center">
                                    <svg
                                        className="animate-spin -ml-1 mr-2 h-5 w-5 text-white"
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                    >
                                        <circle
                                            className="opacity-25"
                                            cx="12"
                                            cy="12"
                                            r="10"
                                            stroke="currentColor"
                                            strokeWidth="4"
                                        />
                                        <path
                                            className="opacity-75"
                                            fill="currentColor"
                                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                        />
                                    </svg>
                                    Updating Password...
                                </span>
                            ) : (
                                "Reset Password"
                            )}
                        </button>

                        <div className="text-center pt-2">
                            <Link
                                to="/login"
                                className="text-sm text-gray-500 hover:text-gray-800 transition-colors"
                            >
                                ← Back to login
                            </Link>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}

export default ResetPassword;