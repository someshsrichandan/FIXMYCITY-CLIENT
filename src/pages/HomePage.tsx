import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, ArrowRight, MapPin } from "lucide-react";
import { motion } from "framer-motion";
import IssueCard from "../components/IssueCard";
import IssueDetailModal from "../components/IssueDetailModal";
import MapPreview from "../components/MapPreview";
import { getUser, type UserProfile } from "../services/mockApi";
import {
  getIssues,
  getIssueById,
  type FrontIssue as Issue,
} from "../services/api";

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [issues, setIssues] = useState<Issue[]>([]);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState<
    (Issue & { attachments?: string[] }) | null
  >(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [iss, usr] = await Promise.all([getIssues(), getUser()]);
        if (!mounted) return;
        setIssues(iss);
        setUser(usr);
      } catch (e) {
        console.error(e);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20">
        <div className="mx-auto px-4 py-6 space-y-6 md:space-y-8 md:max-w-screen-lg">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between"
          >
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Hello, {user?.name ?? "User"}
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Welcome to FixMyCity
              </p>
            </div>
            <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center text-white font-semibold">
              {(user?.name ?? "U").charAt(0)}
            </div>
          </motion.div>

          {/* Report Issue Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl p-6 text-white relative overflow-hidden"
          >
            <div className="relative z-10">
              <h2 className="text-lg font-semibold mb-2">
                Want to report an issue?
              </h2>
              <p className="text-primary-50 mb-4 text-sm">
                Change your city. Earn with every effort.
              </p>
              <motion.button
                onClick={() => navigate("/report")}
                className="bg-white text-primary-600 px-6 py-2 rounded-lg font-semibold text-sm flex items-center gap-2 hover:bg-primary-50 transition-colors"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Plus size={16} />
                Report Issue
              </motion.button>
            </div>

            {/* Illustration placeholder */}
            <div className="absolute right-4 top-4 opacity-20">
              <div className="w-20 h-20 bg-white/90 rounded-full flex items-center justify-center">
                <MapPin size={32} />
              </div>
            </div>
          </motion.div>

          {/* Content Grid */}
          <div className="grid md:grid-cols-3 lg:grid-cols-3 gap-6 md:gap-8">
            {/* Left: Issues list (spans 2 columns on md+) */}
            <div className="md:col-span-2 space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    My Issues
                  </h2>
                  <button className="text-primary-600 dark:text-primary-400 text-sm font-medium flex items-center gap-1">
                    View More
                    <ArrowRight size={14} />
                  </button>
                </div>
                <div className="space-y-3">
                  {(loading ? [] : issues).slice(0, 5).map((issue, index) => (
                    <motion.div
                      key={issue.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 + index * 0.05 }}
                    >
                      <IssueCard
                        issue={issue}
                        onClick={async (iss) => {
                          setDetailOpen(true);
                          setDetailLoading(true);
                          try {
                            const full = await getIssueById(iss.id);
                            setSelectedIssue(full);
                          } catch (e) {
                            console.error(e);
                          } finally {
                            setDetailLoading(false);
                          }
                        }}
                      />
                    </motion.div>
                  ))}
                  {!loading && issues.length === 0 && (
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      No issues yet. Report your first one!
                    </div>
                  )}
                </div>
              </motion.div>
            </div>

            {/* Right: Map + Stats */}
            <div className="space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <MapPreview />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="grid grid-cols-2 gap-4"
              >
                <div className="bg-white dark:bg-gray-800 rounded-xl p-4 text-center">
                  <div className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                    {user?.stats.issuesReported ?? 0}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Issues Reported
                  </div>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-xl p-4 text-center">
                  <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                    {user?.stats.issuesResolved ?? 0}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Issues Resolved
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
      <IssueDetailModal
        open={detailOpen}
        issue={selectedIssue}
        loading={detailLoading}
        onClose={() => {
          setDetailOpen(false);
          setSelectedIssue(null);
        }}
        onDelete={async (id) => {
          // optimistic UI: mark deleting
          setDetailLoading(true);
          try {
            const ok = await (await import("../services/api")).deleteIssue(id);
            if (ok) {
              setIssues((prev) => prev.filter((i) => i.id !== id));
              setDetailOpen(false);
              setSelectedIssue(null);
            } else {
              alert("Failed to delete issue");
            }
          } finally {
            setDetailLoading(false);
          }
        }}
        deleting={detailLoading}
      />
    </>
  );
};

export default HomePage;
