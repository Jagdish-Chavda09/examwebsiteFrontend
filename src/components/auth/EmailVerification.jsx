import { useEffect, useState } from "react";
import { CheckCircle, XCircle, RefreshCcw, ArrowLeft } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { header, SERVER } from "../../config/config.js";

const EmailVerification = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const token = new URLSearchParams(location.search).get("token");

  // Derive initial values lazily to prevent synchronous setState cascading renders
  const [status, setStatus] = useState(() => (token ? "verifying" : "error"));
  const [message, setMessage] = useState(() =>
    token ? "" : "Verification token is missing or invalid.",
  );

  useEffect(() => {
    if (!token) return;

    let isMounted = true;

    const verifyEmail = async () => {
      try {
        const response = await fetch(
          `${SERVER}/api/v1/user/auth/signup-verification`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(header?.headers || header || {}),
            },
            body: JSON.stringify({
              token,
            }),
          },
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data?.message || "Verification failed.");
        }

        if (isMounted) {
          setStatus("success");
          setMessage(data?.message || "Email verified successfully!");
        }
      } catch (error) {
        if (!isMounted) return;

        setStatus("error");
        setMessage(
          error.message || "Unable to connect to the server. Please try again.",
        );
      }
    };

    verifyEmail();

    return () => {
      isMounted = false;
    };
  }, [token]);

  return (
    <div className="min-h-screen relative flex items-center justify-center bg-[#070b19] px-4 py-12 overflow-hidden text-slate-100">
      {/* Background ambient glow highlights */}
      <div className="absolute top-1/4 -left-20 w-80 h-80 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

      {/* Main Verification Card */}
      <div className="relative w-full max-w-md bg-[#0d152d]/90 border border-blue-900/40 rounded-2xl p-8 sm:p-10 shadow-2xl backdrop-blur-md shadow-blue-950/60 z-10">
        <div className="flex flex-col items-center text-center">
          {/* Status: Verifying */}
          {status === "verifying" && (
            <>
              <div className="relative w-20 h-20 rounded-full bg-blue-950/60 border border-blue-500/30 flex items-center justify-center shadow-lg shadow-blue-900/30 mb-6">
                <RefreshCcw className="w-10 h-10 text-blue-400 animate-spin" />
              </div>
              <h2 className="text-2xl font-extrabold text-transparent bg-clip-text bg-linear-to-r from-blue-400 via-indigo-300 to-purple-400">
                Verifying Your Email
              </h2>
              <p className="mt-3 text-sm text-blue-200/60 leading-relaxed max-w-xs">
                Please wait while we validate your credentials and activate your
                account...
              </p>
            </>
          )}

          {/* Status: Success */}
          {status === "success" && (
            <>
              <div className="relative w-20 h-20 rounded-full bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-center shadow-lg shadow-emerald-900/30 mb-6">
                <CheckCircle className="w-10 h-10 text-emerald-400" />
              </div>
              <h2 className="text-2xl font-extrabold text-transparent bg-clip-text bg-linear-to-r from-emerald-400 via-teal-300 to-cyan-400">
                Verified!
              </h2>
              <p className="mt-2 text-sm font-semibold text-emerald-300/90">
                {message}
              </p>
              <p className="mt-2 text-xs text-blue-200/60 leading-relaxed max-w-xs">
                Your email has been confirmed. You now have full access to
                SpendWithMe.
              </p>
              <button
                type="button"
                onClick={() => navigate("/login")}
                className="mt-7 w-full py-3 px-4 rounded-xl font-semibold text-sm text-white bg-linear-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:via-indigo-500 hover:to-purple-500 shadow-lg shadow-indigo-950/60 hover:shadow-indigo-800/60 active:scale-[0.99] transition-all duration-200 cursor-pointer"
              >
                Go to Login
              </button>
            </>
          )}

          {/* Status: Error */}
          {status === "error" && (
            <>
              <div className="relative w-20 h-20 rounded-full bg-rose-950/40 border border-rose-500/30 flex items-center justify-center shadow-lg shadow-rose-900/30 mb-6">
                <XCircle className="w-10 h-10 text-rose-400" />
              </div>
              <h2 className="text-2xl font-extrabold text-transparent bg-clip-text bg-linear-to-r from-rose-400 via-pink-300 to-purple-400">
                Verification Failed
              </h2>
              <p className="mt-2 text-sm font-semibold text-rose-300/90">
                {message || "We couldn't verify your email."}
              </p>
              <p className="mt-2 text-xs text-blue-200/60 leading-relaxed max-w-xs">
                The verification token may be expired or already used. Please
                request a new verification link.
              </p>

              <div className="mt-7 w-full">
                <button
                  type="button"
                  onClick={() => navigate("/signup")}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-blue-200 border border-blue-800/50 bg-[#090f23] hover:bg-blue-900/30 hover:border-blue-600 hover:text-white transition-all duration-200 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Signup
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmailVerification;
