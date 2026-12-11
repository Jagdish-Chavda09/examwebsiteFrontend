import { useEffect, useState } from "react";
import { CheckCircle2, XCircle, RefreshCcw, ArrowLeft, ShieldCheck } from "lucide-react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { SERVER, header } from "../../../config/config.js";

export default function AdminEmailVerification() {
  const navigate = useNavigate();
  const location = useLocation();
  const token = new URLSearchParams(location.search).get("token");

  const [status, setStatus] = useState(() => (token ? "verifying" : "error"));
  const [message, setMessage] = useState(() =>
    token ? "" : "Admin verification token is missing or invalid.",
  );

  useEffect(() => {
    if (!token) return;

    let isMounted = true;

    const verifyAdminEmail = async () => {
      try {
        const response = await fetch(
          `${SERVER}/api/v1/admin/auth/signup-verification`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(header?.headers || header || {}),
            },
            body: JSON.stringify({ token }),
          },
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data?.message || data?.error?.detail || "Admin verification failed.");
        }

        if (isMounted) {
          setStatus("success");
          setMessage(data?.message || "Administrator email verified successfully!");
        }
      } catch (error) {
        if (!isMounted) return;
        setStatus("error");
        setMessage(
          error.message || "Unable to complete admin verification. Please try again.",
        );
      }
    };

    verifyAdminEmail();

    return () => {
      isMounted = false;
    };
  }, [token]);

  return (
    <div className="min-h-screen relative flex items-center justify-center bg-[#070b19] px-4 py-12 overflow-hidden text-slate-100">
      {/* Background ambient glow highlights */}
      <div className="absolute top-1/4 -left-20 w-80 h-80 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

      {/* Main Verification Card */}
      <div className="relative w-full max-w-md bg-[#0d152d]/90 border border-indigo-900/50 rounded-2xl p-8 sm:p-10 shadow-2xl backdrop-blur-md shadow-indigo-950/60 z-10 text-center">
        {/* Admin Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 mb-6 shadow-sm shadow-indigo-950">
          <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
          <span>Admin Portal</span>
        </div>

        {/* State: Verifying */}
        {status === "verifying" && (
          <div className="space-y-4">
            <div className="relative w-20 h-20 rounded-full bg-indigo-950/60 border border-indigo-500/30 flex items-center justify-center shadow-lg shadow-indigo-900/30 mx-auto">
              <RefreshCcw className="w-10 h-10 text-indigo-400 animate-spin" />
            </div>
            <h2 className="text-2xl font-extrabold text-transparent bg-clip-text bg-linear-to-r from-indigo-400 via-purple-300 to-blue-400">
              Verifying Administrator
            </h2>
            <p className="text-sm text-blue-200/60 leading-relaxed max-w-xs mx-auto">
              Validating cryptographic tokens and activating administrator privileges...
            </p>
          </div>
        )}

        {/* State: Success */}
        {status === "success" && (
          <div className="space-y-4">
            <div className="relative w-20 h-20 rounded-full bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-center shadow-lg shadow-emerald-900/30 mx-auto">
              <CheckCircle2 className="w-10 h-10 text-emerald-400" />
            </div>
            <h2 className="text-2xl font-extrabold text-transparent bg-clip-text bg-linear-to-r from-emerald-400 via-teal-300 to-cyan-400">
              Admin Verified!
            </h2>
            <p className="text-sm font-semibold text-emerald-300/95">{message}</p>
            <p className="text-xs text-blue-200/60 leading-relaxed max-w-xs mx-auto">
              Your administrator credentials have been confirmed. You now have full access to manage AI _ Exzam.
            </p>
            <button
              type="button"
              onClick={() => navigate("/admin/login")}
              className="mt-4 w-full py-3 px-4 rounded-xl font-semibold text-sm text-white bg-linear-to-r from-indigo-600 via-purple-600 to-blue-600 hover:from-indigo-500 hover:via-purple-500 hover:to-blue-500 shadow-lg shadow-indigo-950/60 transition-all duration-200 cursor-pointer"
            >
              Sign In to Admin Console
            </button>
          </div>
        )}

        {/* State: Error */}
        {status === "error" && (
          <div className="space-y-4">
            <div className="relative w-20 h-20 rounded-full bg-rose-950/40 border border-rose-500/30 flex items-center justify-center shadow-lg shadow-rose-900/30 mx-auto">
              <XCircle className="w-10 h-10 text-rose-400" />
            </div>
            <h2 className="text-2xl font-extrabold text-transparent bg-clip-text bg-linear-to-r from-rose-400 via-pink-300 to-purple-400">
              Verification Failed
            </h2>
            <p className="text-sm font-semibold text-rose-300/90">{message}</p>
            <p className="text-xs text-blue-200/60 leading-relaxed max-w-xs mx-auto">
              The administrator verification token may be invalid, expired, or already used.
            </p>

            <div className="pt-2 flex flex-col gap-2">
              <Link
                to="/admin/signup"
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-blue-200 border border-blue-800/50 bg-[#090f23] hover:bg-blue-900/30 hover:border-blue-600 hover:text-white transition-all duration-200"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Admin Signup
              </Link>
              <Link
                to="/admin/login"
                className="text-xs text-indigo-400 hover:text-purple-300 pt-1"
              >
                Go to Admin Login
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
