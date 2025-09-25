import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Bell, CheckCircle, Clock, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import {
  markNotificationRead,
  removeNotification,
  clearNotifications,
  purgeMockNotifications,
  type NotificationItem,
} from "../services/mockApi";
import { resolveIssue } from "../services/api";

const NotificationsPage: React.FC = () => {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        // Purge any mock pre-seeded notifications and keep user-created feedback only
        const cleaned = await purgeMockNotifications();
        setNotifications(cleaned);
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
              Notifications
            </h1>
            <div className="ml-auto flex items-center gap-3">
              <button
                onClick={async () =>
                  setNotifications(await clearNotifications(false))
                }
                className="text-sm text-primary-600 dark:text-primary-400 hover:underline"
              >
                Clear all
              </button>
              <Bell size={24} className="text-gray-400" />
            </div>
          </div>
        </div>

        {/* Notifications List */}
        <div className="px-4 py-6 space-y-4">
          {notifications.map((notification, index) => {
            const Icon =
              notification.type === "resolved"
                ? CheckCircle
                : notification.type === "update"
                ? Clock
                : notification.type === "feedback"
                ? AlertCircle
                : AlertCircle;
            const color =
              notification.type === "resolved"
                ? "text-green-500"
                : notification.type === "update"
                ? "text-yellow-500"
                : notification.type === "feedback"
                ? "text-blue-600"
                : "text-blue-500";
            const bgColor =
              notification.type === "resolved"
                ? "bg-green-50 dark:bg-green-900/20"
                : notification.type === "update"
                ? "bg-yellow-50 dark:bg-yellow-900/20"
                : notification.type === "feedback"
                ? "bg-blue-50 dark:bg-blue-900/20"
                : "bg-primary-50 dark:bg-primary-600/10";
            return (
              <motion.div
                key={notification.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`${bgColor} rounded-xl p-4 border-l-4 ${
                  notification.type === "resolved"
                    ? "border-green-500"
                    : notification.type === "update"
                    ? "border-yellow-500"
                    : "border-blue-500"
                } ${
                  notification.read
                    ? ""
                    : "ring-2 ring-blue-200 dark:ring-blue-800"
                }`}
                onClick={async () => {
                  // Clicking the card marks read (if unread) but does not remove; keep default behavior
                  if (!notification.read) {
                    setNotifications(
                      await markNotificationRead(notification.id)
                    );
                  }
                }}
              >
                <div className="flex items-start space-x-3">
                  <Icon className={color} size={24} />
                  <div className="flex-1">
                    <h3
                      className={`font-semibold mb-1 ${
                        notification.read
                          ? "text-gray-900 dark:text-white"
                          : "text-blue-900 dark:text-blue-200"
                      }`}
                    >
                      {notification.title}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-300 text-sm mb-2">
                      {notification.message}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {notification.time}
                      </span>
                      {notification.type === "feedback" ? (
                        <div className="flex gap-2">
                          <button
                            className="text-xs px-3 py-1 rounded bg-green-600 text-white hover:bg-green-700"
                            onClick={async (e) => {
                              e.stopPropagation();
                              try {
                                let id = notification.issueId;
                                if (!id) {
                                  const input = window.prompt(
                                    "Enter the Issue ID to resolve:"
                                  );
                                  if (!input) return;
                                  id = input.trim();
                                }
                                await resolveIssue(id!);
                                alert(
                                  "Thanks for the feedback! We marked it resolved."
                                );
                                // Remove this notification after action
                                setNotifications(
                                  await removeNotification(notification.id)
                                );
                              } catch (err) {
                                alert("Failed to submit feedback.");
                              }
                            }}
                          >
                            Yes
                          </button>
                          <button
                            className="text-xs px-3 py-1 rounded bg-red-600 text-white hover:bg-red-700"
                            onClick={async (e) => {
                              e.stopPropagation();
                              // For "No", remove the notification from the list
                              setNotifications(
                                await removeNotification(notification.id)
                              );
                              alert(
                                "Thanks for the feedback! We will continue working on it."
                              );
                            }}
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          className="text-xs px-3 py-1 rounded bg-green-600 text-white hover:bg-green-700"
                          onClick={async (e) => {
                            e.stopPropagation();
                            try {
                              let id = notification.issueId;
                              if (!id) {
                                const input = window.prompt(
                                  "Enter the Issue ID to resolve:"
                                );
                                if (!input) return;
                                id = input.trim();
                              }
                              await resolveIssue(id!);
                              alert("Issue marked as resolved.");
                              // Remove this notification after resolve action
                              setNotifications(
                                await removeNotification(notification.id)
                              );
                            } catch (err) {
                              alert("Failed to resolve issue.");
                            }
                          }}
                        >
                          Resolve
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}

          {/* Empty State */}
          {!loading && notifications.length === 0 && (
            <div className="text-center py-12">
              <Bell
                size={48}
                className="text-gray-300 dark:text-gray-600 mx-auto mb-4"
              />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No notifications yet
              </h3>
              <p className="text-gray-500 dark:text-gray-400">
                We'll notify you when there are updates on your reported issues.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationsPage;
