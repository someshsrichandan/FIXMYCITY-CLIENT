import React from "react";
import { X, MapPin, Clock, AlertTriangle, CheckCircle } from "lucide-react";
import type { FrontIssue } from "../services/api";

export interface IssueDetailModalProps {
  issue: (FrontIssue & { attachments?: string[] }) | null;
  open: boolean;
  onClose: () => void;
  loading?: boolean;
  onDelete?: (issueId: string) => Promise<void> | void;
  deleting?: boolean;
}

const badgeBase =
  "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium";

function statusStyle(status: FrontIssue["status"]) {
  switch (status) {
    case "resolved":
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
    case "in-progress":
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
    default:
      return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
  }
}

function statusIcon(status: FrontIssue["status"]) {
  switch (status) {
    case "resolved":
      return <CheckCircle size={14} />;
    case "in-progress":
      return <Clock size={14} />;
    default:
      return <AlertTriangle size={14} />;
  }
}

export const IssueDetailModal: React.FC<IssueDetailModalProps> = ({
  issue,
  open,
  onClose,
  loading,
  onDelete,
  deleting,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-lg bg-white dark:bg-gray-900 rounded-2xl shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Issue Details
          </h3>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 hover:text-gray-700"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>
        {loading && (
          <div className="p-8 text-center text-sm text-gray-500 dark:text-gray-400">
            Loading...
          </div>
        )}
        {!loading && issue && (
          <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
            {issue.attachments && issue.attachments.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {issue.attachments.map((src, idx) => (
                  <div
                    key={idx}
                    className="aspect-video bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden"
                  >
                    <img
                      src={src}
                      alt={`Attachment ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            )}
            <div className="space-y-2">
              <h4 className="text-base font-semibold text-gray-900 dark:text-white">
                {issue.title}
              </h4>
              <div className="flex flex-wrap gap-2">
                <span className={`${badgeBase} ${statusStyle(issue.status)}`}>
                  {statusIcon(issue.status)}
                  <span className="ml-1 capitalize">
                    {issue.status.replace("-", " ")}
                  </span>
                </span>
                <span
                  className={`${badgeBase} bg-indigo-100 text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-200 capitalize`}
                >
                  {issue.urgency} urgency
                </span>
              </div>
              <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-line leading-relaxed">
                {issue.description || "No description provided."}
              </p>
            </div>
            <div className="flex items-start gap-3 text-sm text-gray-600 dark:text-gray-400">
              <MapPin size={16} className="mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-gray-800 dark:text-gray-200">
                  Location
                </p>
                <p>{issue.location}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 text-sm text-gray-600 dark:text-gray-400">
              <Clock size={16} className="mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-gray-800 dark:text-gray-200">
                  Reported
                </p>
                <p>{issue.date}</p>
              </div>
            </div>
            {onDelete && (
              <div className="pt-2 flex justify-end border-t border-gray-200 dark:border-gray-700 mt-4">
                <button
                  disabled={!!deleting}
                  onClick={async () => {
                    if (!issue) return;
                    if (!confirm("Delete this issue permanently?")) return;
                    await onDelete(issue.id);
                  }}
                  className="px-4 py-2 text-sm rounded-md bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-medium shadow-sm"
                >
                  {deleting ? "Deleting..." : "Delete Issue"}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default IssueDetailModal;
