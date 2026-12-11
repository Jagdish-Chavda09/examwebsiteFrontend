import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { LayoutDashboard, User, LogOut, Sparkles } from "lucide-react";

export default function Navbar({ user }) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    toast.success("Logged out successfully", {
      description: "See you next time!",
    });
    navigate("/login", { replace: true });
  };

  const navItems = [
    { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { label: "Profile", path: "/profile", icon: User },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-[#070b19]/80 backdrop-blur-xl border-b border-blue-900/30 shadow-lg shadow-black/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link to="/dashboard" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-linear-to-br from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center shadow-md shadow-indigo-950/60 group-hover:scale-105 transition-transform duration-200">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-base tracking-tight text-transparent bg-clip-text bg-linear-to-r from-blue-300 via-indigo-200 to-purple-300">
              AI _ Exzam
            </span>
            <span className="text-[10px] uppercase tracking-wider text-blue-400/60 -mt-0.5">
              Workspace
            </span>
          </div>
        </Link>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1 sm:gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-linear-to-r from-blue-600/20 via-indigo-600/20 to-purple-600/20 text-blue-300 border border-blue-500/30 shadow-sm shadow-blue-950/50"
                    : "text-blue-200/60 hover:text-white hover:bg-blue-950/40"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-blue-400" : "text-blue-300/60"}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Pill & Sign Out */}
        <div className="flex items-center gap-3">
          {user?.name && (
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-950/50 border border-blue-800/40">
              <div className="w-6 h-6 rounded-full bg-linear-to-tr from-blue-500 to-purple-500 text-white text-[11px] font-bold flex items-center justify-center">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <span className="text-xs text-blue-200/90 font-medium max-w-[120px] truncate">
                {user.name}
              </span>
            </div>
          )}

          <button
            onClick={handleLogout}
            title="Sign Out"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium text-rose-400 hover:text-rose-300 bg-rose-950/20 hover:bg-rose-950/40 border border-rose-900/30 hover:border-rose-800/50 transition-all duration-200 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
