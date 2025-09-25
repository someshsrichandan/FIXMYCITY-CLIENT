import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Home, Gift, Plus, Bell, Settings } from "lucide-react";

const links = [
  { icon: Home, label: "Home", path: "/" },
  { icon: Gift, label: "Rewards", path: "/rewards" },
  { icon: Bell, label: "Notifications", path: "/notifications" },
  { icon: Settings, label: "Profile", path: "/profile" },
];

const TopNavigation: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <div className="hidden md:block sticky top-0 z-40 bg-white/80 dark:bg-gray-900/80 backdrop-blur border-b border-gray-200 dark:border-gray-800">
      <div className="max-w-screen-lg mx-auto px-6 py-3 flex items-center gap-4">
        <button
          className="text-xl font-bold bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent"
          onClick={() => navigate("/")}
        >
          FixMyCity
        </button>
        <nav className="ml-4 flex items-center gap-2">
          {links.map(({ icon: Icon, label, path }) => {
            const active = location.pathname === path;
            return (
              <button
                key={path}
                onClick={() => navigate(path)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                  active
                    ? "text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-600/10"
                    : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <Icon size={18} />
                <span className="hidden lg:inline">{label}</span>
              </button>
            );
          })}
        </nav>
        <div className="ml-auto">
          <button
            onClick={() => navigate("/report")}
            className="inline-flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-lg"
          >
            <Plus size={18} />
            Report
          </button>
        </div>
      </div>
    </div>
  );
};

export default TopNavigation;
