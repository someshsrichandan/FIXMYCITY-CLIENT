import React from "react";
import { MapPin, Clock, CheckCircle, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

import type { FrontIssue as Issue } from "../services/api";

interface IssueCardProps {
  issue: Issue;
  onClick?: (issue: Issue) => void;
}

const IssueCard: React.FC<IssueCardProps> = ({ issue, onClick }) => {
  const getStatusIcon = (status: Issue["status"]) => {
    switch (status) {
      case "resolved":
        return <CheckCircle className="text-green-500" size={16} />;
      case "in-progress":
        return <Clock className="text-yellow-500" size={16} />;
      default:
        return <AlertCircle className="text-red-500" size={16} />;
    }
  };

  const getStatusColor = (status: Issue["status"]) => {
    switch (status) {
      case "resolved":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      case "in-progress":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
      default:
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
    }
  };

  const getUrgencyColor = (urgency: Issue["urgency"]) => {
    switch (urgency) {
      case "high":
        return "border-red-500";
      case "medium":
        return "border-yellow-500";
      default:
        return "border-green-500";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      onClick={() => onClick?.(issue)}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : -1}
      onKeyDown={(e) => {
        if (!onClick) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick(issue);
        }
      }}
      className={`group bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border-l-4 ${getUrgencyColor(
        issue.urgency
      )} ${
        onClick
          ? "cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary-500 hover:shadow-md transition-shadow"
          : ""
      }`}
    >
      <div className="flex justify-between items-start mb-3">
        <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
          {issue.title}
        </h3>
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusColor(
            issue.status
          )}`}
        >
          {getStatusIcon(issue.status)}
          {issue.status.charAt(0).toUpperCase() + issue.status.slice(1)}
        </span>
      </div>

      <p className="text-gray-600 dark:text-gray-300 text-sm mb-3 line-clamp-2">
        {issue.description}
      </p>

      <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
        <div className="flex items-center gap-1">
          <MapPin size={12} />
          <span>{issue.location}</span>
        </div>
        <span>{issue.date}</span>
      </div>
    </motion.div>
  );
};

export default IssueCard;
