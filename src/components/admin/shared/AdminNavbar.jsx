import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  LayoutDashboard,
  BookOpen,
  Sparkles,
  LogOut,
  ShieldCheck,
  FileQuestion,
} from "lucide-react";

export default function AdminNavbar() {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("token");
    toast.success("Administrator logged out successfully");
    navigate("/admin/login", { replace: true });
  };

  const navItems = [
    { label: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
    { label: "Subjects & Students", path: "/admin/subjects", icon: BookOpen },
    { label: "AI Exams Manager", path: "/admin/exams", icon: Sparkles },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-[#070b19]/90 backdrop-blur-xl border-b border-indigo-900/40 shadow-lg shadow-black/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link to="/admin/dashboard" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-linear-to-br from-indigo-600 via-purple-600 to-blue-600 flex items-center justify-center shadow-md shadow-indigo-950/60 group-hover:scale-105 transition-transform duration-200">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-base tracking-tight text-transparent bg-clip-text bg-linear-to-r from-indigo-300 via-purple-200 to-blue-300">
                AI _ Exzam
              </span>
              <span className="px-1.5 py-0.2 rounded-md bg-indigo-500/20 text-indigo-300 text-[10px] font-bold border border-indigo-500/30">
                ADMIN
              </span>
            </div>
            <span className="text-[10px] uppercase tracking-wider text-indigo-400/60 -mt-0.5">
              Examination Control Center
            </span>
          </div>
        </Link>

        {/* Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? "bg-linear-to-r from-indigo-600/30 via-purple-600/30 to-blue-600/30 text-indigo-200 border border-indigo-500/40 shadow-md shadow-indigo-950/50"
                    : "text-blue-200/60 hover:text-white hover:bg-indigo-950/40"
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${
                    isActive ? "text-indigo-400" : "text-blue-300/60"
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Quick Actions & Logout */}
        <div className="flex items-center gap-2.5">
          {/* <Link
            to="/dashboard"
            className="hidden sm:inline-flex items-center text-xs text-blue-300/50 hover:text-blue-200 transition-colors mr-2"
          >
            
          </Link> */}

          <button
            onClick={handleLogout}
            title="Sign Out Admin"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium text-rose-400 hover:text-rose-300 bg-rose-950/20 hover:bg-rose-950/40 border border-rose-900/30 hover:border-rose-800/50 transition-all duration-200 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      <div className="md:hidden flex items-center justify-around border-t border-indigo-900/30 py-2 px-2 bg-[#090f23]/90">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center gap-1 py-1 px-3 rounded-lg text-[11px] font-medium ${
                isActive ? "text-indigo-300 font-bold" : "text-blue-200/60"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label.split(" ")[0]}</span>
            </Link>
          );
        })}
      </div>
    </header>
  );
}
