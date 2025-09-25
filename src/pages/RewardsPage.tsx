import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Trophy, Star, Gift, Medal } from "lucide-react";
import { motion } from "framer-motion";
import { getRewardsReal, type RewardsResponse } from "../services/api";
import { getToken } from "../services/api";

const RewardsPage: React.FC = () => {
  const navigate = useNavigate();

  const [rewards, setRewards] = useState<RewardsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    (async () => {
      try {
        const token = getToken();
        if (!token) {
          setError("Login required to view rewards");
          setLoading(false);
          return;
        }
        const data = await getRewardsReal(token);
        setRewards(data);
      } catch (e) {
        console.error("Failed to load rewards", e);
        setError("Failed to load rewards");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20 md:pb-0">
      <div className="mx-auto md:max-w-screen-lg">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 px-4 py-6 shadow-sm">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/")}
              className="text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white"
            >
              <ArrowLeft size={24} />
            </button>
            <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
              Rewards & Leaderboard
            </h1>
          </div>
        </div>

        <div className="px-4 py-6 space-y-6">
          {/* Loading / Error */}
          {loading && (
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl text-center text-gray-500 dark:text-gray-400">
              Loading rewards...
            </div>
          )}
          {error && !loading && (
            <div className="bg-red-50 dark:bg-red-900/30 p-4 rounded-lg text-sm text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          {/* Your Points */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-r from-primary-400 to-primary-600 rounded-xl p-6 text-white"
          >
            <div className="text-center">
              <Trophy size={48} className="mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-2">Your Points</h2>
              <div className="text-4xl font-bold mb-2">
                {rewards?.points ?? 0}
              </div>
              <p className="text-purple-100">
                Rank #{rewards?.rank ?? "-"} in {rewards?.city ?? "-"}
              </p>
            </div>
          </motion.div>

          {/* Leaderboard */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Top Contributors
            </h3>
            <div className="space-y-3">
              {rewards?.leaderboard.map((user, index) => (
                <motion.div
                  key={user.rank}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + index * 0.05 }}
                  className={`flex items-center p-3 rounded-lg ${
                    user.isCurrentUser
                      ? "bg-primary-50 dark:bg-primary-600/10 border-2 border-primary-200 dark:border-primary-600"
                      : "bg-gray-50 dark:bg-gray-700"
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                      user.rank === 1
                        ? "bg-yellow-400 text-yellow-900"
                        : user.rank === 2
                        ? "bg-gray-300 text-gray-800"
                        : user.rank === 3
                        ? "bg-orange-400 text-orange-900"
                        : "bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100"
                    }`}
                  >
                    {user.rank}
                  </div>
                  <div className="ml-3 flex-1">
                    <p
                      className={`font-medium ${
                        user.isCurrentUser
                          ? "text-primary-900 dark:text-primary-100"
                          : "text-gray-900 dark:text-white"
                      }`}
                    >
                      {user.name}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {user.city}
                    </p>
                  </div>
                  <div
                    className={`text-lg font-bold ${
                      user.isCurrentUser
                        ? "text-primary-600 dark:text-primary-400"
                        : "text-gray-900 dark:text-white"
                    }`}
                  >
                    {user.points}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Achievements */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Achievements
            </h3>
            <div className="grid grid-cols-2 gap-4">
              {rewards?.achievements.map((achievement, index) => {
                const Icon =
                  achievement.icon === "star"
                    ? Star
                    : achievement.icon === "trophy"
                    ? Trophy
                    : achievement.icon === "gift"
                    ? Gift
                    : Medal;
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 + index * 0.05 }}
                    className={`p-4 rounded-lg text-center ${
                      achievement.earned
                        ? "bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400"
                        : "bg-gray-50 dark:bg-gray-700 text-gray-400 dark:text-gray-500"
                    }`}
                  >
                    <Icon size={32} className="mx-auto mb-2" />
                    <h4 className="font-medium text-sm mb-1">
                      {achievement.title}
                    </h4>
                    <p className="text-xs">{achievement.description}</p>
                    {achievement.earned && (
                      <div className="mt-2 text-xs font-medium text-green-600 dark:text-green-400">
                        ✓ Earned
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          {/* Point System Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              How to Earn Points
            </h3>
            <div className="space-y-3 text-sm text-gray-600 dark:text-gray-300">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                Points are awarded automatically based on your activity.
              </p>
              <div className="flex justify-between">
                <span>Report an issue</span>
                <span className="font-bold text-blue-600 dark:text-blue-400">
                  +10
                </span>
              </div>
              <div className="flex justify-between">
                <span>Your issue resolved</span>
                <span className="font-bold text-green-600 dark:text-green-400">
                  +5
                </span>
              </div>
              <div className="flex justify-between">
                <span>Weekly streak (5+ reports)</span>
                <span className="font-bold text-purple-600 dark:text-purple-400">
                  +20
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default RewardsPage;
