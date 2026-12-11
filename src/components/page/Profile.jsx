import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  User,
  Mail,
  Shield,
  CheckCircle2,
  Copy,
  Check,
  Save,
  RotateCcw,
  RefreshCw,
  KeyRound,
  ArrowLeft,
  Calendar,
  Lock,
  Sparkles,
} from "lucide-react";
import { SERVER } from "../../config/config.js";
import Navbar from "../shared/Navbar.jsx";

export default function Profile() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [copiedId, setCopiedId] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isDirty },
  } = useForm({
    defaultValues: {
      name: "",
    },
  });

  const watchedName = watch("name");

  // Fetch Profile Data from API
  const fetchProfile = async (showToast = false) => {
    setIsLoading(true);
    const token = localStorage.getItem("token");

    if (!token) {
      toast.error("Authentication required. Please login.");
      navigate("/login", { replace: true });
      return;
    }

    let toastId;
    if (showToast) {
      toastId = toast.loading("Refreshing profile...");
    }

    try {
      const response = await fetch(`${SERVER}/api/v1/user/profile/profile-data`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem("token");
          toast.error("Session expired. Please log in again.");
          navigate("/login", { replace: true });
          return;
        }
        throw new Error(result?.message || result?.error?.detail || "Failed to load profile data");
      }

      setProfile(result.data);
      reset({
        name: result.data?.name || "",
      });

      if (showToast && toastId) {
        toast.success("Profile refreshed", { id: toastId });
      }
    } catch (err) {
      console.error("Fetch profile error:", err);
      if (showToast && toastId) {
        toast.error("Failed to refresh profile", {
          id: toastId,
          description: err.message,
        });
      } else {
        toast.error("Could not load profile", {
          description: err.message,
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // Submit Profile Update (Name) to API
  const onUpdateProfile = async (data) => {
    const trimmedName = data.name.trim();
    if (!trimmedName) {
      toast.error("Name cannot be empty");
      return;
    }

    if (trimmedName === profile?.name) {
      toast.info("No changes made to update");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Session expired. Please log in again.");
      navigate("/login", { replace: true });
      return;
    }

    setIsUpdating(true);
    const toastId = toast.loading("Updating profile...");

    try {
      const response = await fetch(`${SERVER}/api/v1/user/profile/update-profile`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: trimmedName }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result?.message || result?.error?.detail || "Failed to update profile");
      }

      // Update local state with the new name
      setProfile((prev) => ({
        ...prev,
        name: trimmedName,
      }));

      reset({ name: trimmedName });

      toast.success(result?.message || "Profile updated successfully!", {
        id: toastId,
      });
    } catch (err) {
      console.error("Update profile error:", err);
      toast.error("Update Failed", {
        id: toastId,
        description: err.message || "Failed to update profile details.",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  // Copy User ID to Clipboard
  const handleCopyId = () => {
    if (profile?._id) {
      navigator.clipboard.writeText(profile._id);
      setCopiedId(true);
      toast.success("User ID copied to clipboard!");
      setTimeout(() => setCopiedId(false), 2000);
    }
  };

  // Reset form to latest saved values
  const handleCancel = () => {
    reset({
      name: profile?.name || "",
    });
    toast.info("Changes reverted");
  };

  // Get user avatar initials
  const getInitials = (name) => {
    if (!name) return "U";
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <div className="min-h-screen bg-[#070b19] text-slate-100 relative overflow-hidden flex flex-col">
      {/* Background ambient lighting */}
      <div className="absolute top-10 left-1/4 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 right-10 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-80 h-80 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Navbar */}
      <Navbar user={profile} />

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 relative z-10">
        {/* Back Link & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs text-blue-300/70 hover:text-blue-300 transition-colors mb-2 group"
            >
              <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
              <span>Back to Dashboard</span>
            </Link>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-transparent bg-clip-text bg-linear-to-r from-blue-300 via-indigo-200 to-purple-300">
              Account Profile
            </h1>
            <p className="text-xs sm:text-sm text-blue-200/60 mt-1">
              Manage your personal information, view account details, and security settings.
            </p>
          </div>

          <button
            onClick={() => fetchProfile(true)}
            disabled={isLoading}
            className="self-start sm:self-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#0d152d] hover:bg-[#121c3b] border border-blue-900/40 text-blue-300 hover:text-white transition-all shadow-md shadow-black/20 cursor-pointer disabled:opacity-50"
            title="Reload profile data"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
            <span>{isLoading ? "Refreshing..." : "Refresh Data"}</span>
          </button>
        </div>

        {/* Loading Skeleton */}
        {isLoading && !profile ? (
          <div className="space-y-6 animate-pulse">
            <div className="h-44 rounded-2xl bg-[#0d152d]/80 border border-blue-900/40" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 h-72 rounded-2xl bg-[#0d152d]/80 border border-blue-900/40" />
              <div className="h-72 rounded-2xl bg-[#0d152d]/80 border border-blue-900/40" />
            </div>
          </div>
        ) : profile ? (
          <div className="space-y-6">
            {/* Profile Overview Card */}
            <div className="relative rounded-2xl bg-[#0d152d]/90 border border-blue-900/40 p-6 sm:p-8 backdrop-blur-md shadow-xl shadow-blue-950/40 overflow-hidden">
              {/* Subtle top banner accent */}
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-linear-to-r from-blue-500 via-indigo-500 to-purple-500" />

              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                {/* Avatar with Glow and Initials */}
                <div className="relative group shrink-0">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-linear-to-tr from-blue-600 via-indigo-600 to-purple-600 p-0.5 shadow-xl shadow-indigo-950/60">
                    <div className="w-full h-full rounded-[14px] bg-[#090f23] flex items-center justify-center font-extrabold text-2xl sm:text-3xl text-transparent bg-clip-text bg-linear-to-br from-blue-200 to-purple-200">
                      {getInitials(profile.name)}
                    </div>
                  </div>
                  <span
                    className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-[#090f23] flex items-center justify-center shadow-md shadow-emerald-950"
                    title="Account Active"
                  >
                    <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                  </span>
                </div>

                {/* Profile Identity Details */}
                <div className="flex-1 text-center sm:text-left space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                    <h2 className="text-xl sm:text-2xl font-bold text-white tracking-wide">
                      {profile.name}
                    </h2>
                    <div className="flex items-center justify-center sm:justify-start gap-2">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/30">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        Verified
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-purple-500/10 text-purple-300 border border-purple-500/30">
                        <Sparkles className="w-3 h-3 text-purple-400" />
                        Standard User
                      </span>
                    </div>
                  </div>

                  <p className="text-sm text-blue-200/70 flex items-center justify-center sm:justify-start gap-1.5">
                    <Mail className="w-4 h-4 text-blue-400/80" />
                    <span>{profile.email}</span>
                  </p>

                  {/* User ObjectId with Copy button */}
                  <div className="pt-1 flex items-center justify-center sm:justify-start gap-2">
                    <span className="text-xs text-blue-300/40 font-mono">ID: {profile._id}</span>
                    <button
                      onClick={handleCopyId}
                      className="p-1 rounded-md text-blue-300/60 hover:text-white hover:bg-blue-900/40 transition-colors cursor-pointer"
                      title="Copy User ID"
                    >
                      {copiedId ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Grid for Form & Settings */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Edit Profile Form (2 cols) */}
              <div className="lg:col-span-2 rounded-2xl bg-[#0d152d]/90 border border-blue-900/40 p-6 sm:p-8 backdrop-blur-md shadow-xl shadow-blue-950/40">
                <div className="flex items-center gap-2.5 mb-6 pb-4 border-b border-blue-900/30">
                  <div className="p-2 rounded-xl bg-blue-600/10 border border-blue-500/20 text-blue-400">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">Personal Details</h3>
                    <p className="text-xs text-blue-200/60">
                      Update your account display name visible across AI _ Exzam.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleSubmit(onUpdateProfile)} className="space-y-5" noValidate>
                  {/* Name Field */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-blue-200/80 mb-2">
                      Full Name
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-blue-300/40">
                        <User className="w-4 h-4" />
                      </span>
                      <input
                        type="text"
                        placeholder="Your full name"
                        className={`w-full pl-10 pr-4 py-3 rounded-xl bg-[#090f23] text-gray-100 placeholder-blue-300/30 border text-sm transition-all duration-200 focus:outline-none focus:ring-2 ${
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
                          maxLength: {
                            value: 50,
                            message: "Name cannot exceed 50 characters",
                          },
                        })}
                      />
                    </div>
                    {errors.name && (
                      <p className="text-red-400 text-xs mt-1.5 font-medium">
                        {errors.name.message}
                      </p>
                    )}
                  </div>

                  {/* Email Field (Read Only) */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-blue-200/80">
                        Email Address
                      </label>
                      <span className="inline-flex items-center gap-1 text-[11px] text-blue-400/70">
                        <Lock className="w-3 h-3" />
                        Read-only
                      </span>
                    </div>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-blue-300/30">
                        <Mail className="w-4 h-4" />
                      </span>
                      <input
                        type="email"
                        value={profile.email || ""}
                        disabled
                        readOnly
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#060b18]/60 text-blue-200/50 border border-blue-900/30 text-sm cursor-not-allowed select-all"
                      />
                    </div>
                    <p className="text-[11px] text-blue-300/40 mt-1.5">
                      Your email address is your unique login credential and cannot be edited directly.
                    </p>
                  </div>

                  {/* Form Action Buttons */}
                  <div className="pt-4 flex items-center justify-end gap-3 border-t border-blue-900/30">
                    <button
                      type="button"
                      onClick={handleCancel}
                      disabled={isUpdating || (!isDirty && watchedName === profile.name)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-blue-300/70 hover:text-white bg-blue-950/30 hover:bg-blue-900/30 border border-blue-800/30 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset</span>
                    </button>

                    <button
                      type="submit"
                      disabled={isUpdating || watchedName === profile.name}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-linear-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:via-indigo-500 hover:to-purple-500 shadow-lg shadow-indigo-950/60 hover:shadow-indigo-800/60 active:scale-[0.99] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      <span>{isUpdating ? "Saving Changes..." : "Save Changes"}</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Security & Account Info (1 col) */}
              <div className="space-y-6">
                {/* Security Card */}
                <div className="rounded-2xl bg-[#0d152d]/90 border border-blue-900/40 p-6 backdrop-blur-md shadow-xl shadow-blue-950/40 space-y-4">
                  <div className="flex items-center gap-2.5 pb-3 border-b border-blue-900/30">
                    <div className="p-2 rounded-xl bg-purple-600/10 border border-purple-500/20 text-purple-400">
                      <Shield className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">Security & Password</h4>
                      <p className="text-[11px] text-blue-200/50">Manage your access security</p>
                    </div>
                  </div>

                  <p className="text-xs text-blue-200/70 leading-relaxed">
                    Need to update your security credentials? You can request a password reset anytime.
                  </p>

                  <Link
                    to="/forgotpassword"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-blue-300 hover:text-white bg-blue-950/40 hover:bg-blue-900/40 border border-blue-800/40 transition-all duration-200 shadow-sm shadow-blue-950"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-blue-400" />
                    <span>Reset Password</span>
                  </Link>
                </div>

                {/* Account Details Card */}
                <div className="rounded-2xl bg-[#0d152d]/90 border border-blue-900/40 p-6 backdrop-blur-md shadow-xl shadow-blue-950/40 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-blue-300/80">
                    Account Overview
                  </h4>

                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between py-1.5 border-b border-blue-900/20">
                      <span className="text-blue-200/60">Status</span>
                      <span className="text-emerald-400 font-medium flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Active & Verified
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-1.5 border-b border-blue-900/20">
                      <span className="text-blue-200/60">Role</span>
                      <span className="text-blue-200 font-medium">Standard User</span>
                    </div>

                    <div className="flex items-center justify-between py-1.5">
                      <span className="text-blue-200/60">Authentication</span>
                      <span className="text-blue-200 font-mono text-[11px]">JWT Bearer</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl bg-[#0d152d]/90 border border-red-900/40 p-10 text-center backdrop-blur-md">
            <p className="text-red-400 font-medium mb-4">
              Unable to load your profile details at this moment.
            </p>
            <button
              onClick={() => fetchProfile(true)}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-all cursor-pointer"
            >
              Try Again
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
