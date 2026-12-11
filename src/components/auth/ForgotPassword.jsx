import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, Mail } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { SERVER } from '../../config/config.js';

export default function ForgotPassword() {
    const {
        register,
        handleSubmit,
        getValues,
        reset,
        formState: { errors, isSubmitting, isSubmitSuccessful },
    } = useForm({
        mode: "onTouched",
        defaultValues: {
            email: '',
        },
    });

    const onSubmit = async (formData) => {
        const toastId = toast.loading("Sending reset link to your email...");

        try {
            const response = await fetch(`${SERVER}/api/v1/user/auth/forgot-password`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: formData.email.trim().toLowerCase()
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result?.message || "Unable to send password reset link. Please try again.");
            }

            toast.success(result?.message || "Password reset link sent successfully!", {
                id: toastId,
                description: "Please check your email inbox.",
            });

            reset();
        } catch (err) {
            toast.error("Password Reset Failed", {
                id: toastId,
                description: err.message || "Unable to reset password. Please try again.",
            });
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl relative overflow-hidden">

                {/* Decorative Glow */}
                <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

                {isSubmitSuccessful ? (
                    /* Confirmation Screen */
                    <div className="text-center space-y-6">
                        <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                            <CheckCircle2 className="w-7 h-7" />
                        </div>

                        <div className="space-y-2">
                            <h2 className="text-2xl font-bold text-white tracking-tight">Check your email</h2>
                            <p className="text-sm text-slate-400">
                                If an account exists for this address, a reset link has been sent to:
                            </p>
                            {/* Reads email directly from form values */}
                            <p className="text-sm font-medium text-slate-200 bg-slate-800/60 py-1.5 px-3 rounded-lg border border-slate-700/50 inline-block break-all">
                                {getValues('email')}
                            </p>
                        </div>

                        <div className="pt-2 space-y-3">
                            {/* Resetting the form automatically sets isSubmitSuccessful back to false */}
                            <button
                                type="button"
                                onClick={() => reset()}
                                className="w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-xl transition duration-200 cursor-pointer"
                            >
                                Try another email
                            </button>

                            <a
                                href="/login"
                                className="inline-flex items-center justify-center text-sm font-medium text-slate-400 hover:text-white transition duration-200"
                            >
                                <ArrowLeft className="w-4 h-4 mr-1.5" />
                                Back to login
                            </a>
                        </div>
                    </div>
                ) : (
                    /* Email Input Form */
                    <div>
                        <div className="space-y-2 text-center mb-6">
                            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 mb-2">
                                <Mail className="w-6 h-6" />
                            </div>
                            <h1 className="text-2xl font-bold text-white tracking-tight">Forgot password?</h1>
                            <p className="text-sm text-slate-400">
                                Enter your registered email address and we'll send you a password reset link.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
                            <div className="space-y-1.5">
                                <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                                    Email Address
                                </label>

                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                                        <Mail className="w-4 h-4" />
                                    </div>

                                    <input
                                        id="email"
                                        type="email"
                                        placeholder="name@example.com"
                                        autoComplete="email"
                                        {...register('email', {
                                            required: 'Email address is required',
                                            pattern: {
                                                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                                message: 'Please enter a valid email address',
                                            },
                                        })}
                                        className={`w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/60 border text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:ring-2 transition duration-200 ${errors.email
                                            ? 'border-rose-500/60 focus:border-rose-500 focus:ring-rose-500/20'
                                            : 'border-slate-800 focus:border-blue-500 focus:ring-blue-500/20 hover:border-slate-700'
                                            }`}
                                    />
                                </div>

                                {errors.email && (
                                    <p className="inline-flex items-center text-xs text-rose-400 mt-1.5 font-medium">
                                        <AlertCircle className="w-3.5 h-3.5 mr-1 shrink-0" />
                                        {errors.email.message}
                                    </p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full flex items-center justify-center py-2.5 px-4 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-xl shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 transition duration-200 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Sending link...
                                    </>
                                ) : (
                                    'Send Reset Link'
                                )}
                            </button>

                            <div className="text-center pt-2">
                                <a
                                    href="/login"
                                    className="inline-flex items-center text-sm font-medium text-slate-400 hover:text-white transition duration-200"
                                >
                                    <ArrowLeft className="w-4 h-4 mr-1.5" />
                                    Back to login
                                </a>
                            </div>
                        </form>
                    </div>
                )}

            </div>
        </div>
    );
}