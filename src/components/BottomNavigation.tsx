import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Home, Gift, Plus, Bell, Settings } from "lucide-react";
import { motion } from "framer-motion";

const BottomNavigation: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { icon: Home, label: "Home", path: "/" },
    { icon: Gift, label: "Rewards", path: "/rewards" },
    { icon: Plus, label: "Report", path: "/report", primary: true },
    { icon: Bell, label: "Notifications", path: "/notifications" },
    { icon: Settings, label: "Settings", path: "/profile" },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 px-4 py-2 z-50">
      <div className="flex justify-around items-center max-w-sm mx-auto">
        {navItems.map(({ icon: Icon, label, path, primary }) => {
          const isActive = location.pathname === path;

          if (primary) {
            return (
              <motion.button
                key={path}
                onClick={() => navigate(path)}
                className="bg-primary-500 hover:bg-primary-600 text-white rounded-full p-3 shadow-lg"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Icon size={24} />
              </motion.button>
            );
          }

          return (
            <motion.button
              key={path}
              onClick={() => navigate(path)}
              className={`flex flex-col items-center p-2 rounded-lg transition-colors ${
                isActive
                  ? "text-primary-600 dark:text-primary-400"
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
              }`}
              whileTap={{ scale: 0.95 }}
            >
              <Icon size={20} />
              <span className="text-xs mt-1">{label}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

export default BottomNavigation;
