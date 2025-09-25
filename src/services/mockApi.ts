/* Mock API module: loads initial seed from /public/data/*.json, persists to localStorage, simulates latency */
export type IssueStatus = "pending" | "in-progress" | "resolved";
export type Urgency = "low" | "medium" | "high";

export interface Issue {
  id: string;
  title: string;
  description: string;
  status: IssueStatus;
  urgency: Urgency;
  location: string;
  date: string; // human-friendly for UI
  image?: string;
}

export interface NotificationItem {
  id: number;
  type: "resolved" | "update" | "new" | "feedback";
  title: string;
  message: string;
  time: string;
  read?: boolean;
  issueId?: string; // optional link to an Issue in backend
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  city: string;
  points: number;
  stats: { issuesReported: number; issuesResolved: number };
}

export interface RewardsData {
  points: number;
  rank: number;
  city: string;
  leaderboard: Array<{
    rank: number;
    name: string;
    points: number;
    city: string;
    isCurrentUser?: boolean;
  }>;
  achievements: Array<{
    icon: "star" | "trophy" | "gift" | "medal";
    title: string;
    description: string;
    earned: boolean;
  }>;
}

const STORAGE_KEYS = {
  issues: "mock:issues",
  notifications: "mock:notifications",
  user: "mock:user",
  rewards: "mock:rewards",
  chat: "mock:chat",
};

const delay = (ms = 500) => new Promise((r) => setTimeout(r, ms));

async function readOrSeed<T>(key: string, seedPath: string): Promise<T> {
  const existing = localStorage.getItem(key);
  if (existing) return JSON.parse(existing) as T;
  const res = await fetch(seedPath);
  if (!res.ok) throw new Error(`Failed to load seed: ${seedPath}`);
  const data = (await res.json()) as T;
  localStorage.setItem(key, JSON.stringify(data));
  return data;
}

function write<T>(key: string, data: T) {
  localStorage.setItem(key, JSON.stringify(data));
}

export async function getIssues(): Promise<Issue[]> {
  await delay();
  return readOrSeed<Issue[]>(STORAGE_KEYS.issues, "/data/issues.json");
}

// createIssue removed in favor of real backend in services/api

export async function getNotifications(): Promise<NotificationItem[]> {
  await delay();
  // Do NOT seed from /data/notifications.json anymore.
  // Return whatever is in localStorage; default to empty array.
  const raw = localStorage.getItem(STORAGE_KEYS.notifications);
  const list: NotificationItem[] = raw ? JSON.parse(raw) : [];
  return list;
}

export async function markNotificationRead(
  id: number
): Promise<NotificationItem[]> {
  await delay(200);
  const list = (await getNotifications()) as NotificationItem[];
  const updated = list.map((n) => (n.id === id ? { ...n, read: true } : n));
  write(STORAGE_KEYS.notifications, updated);
  return updated;
}

export async function markAllNotificationsRead(): Promise<NotificationItem[]> {
  await delay(200);
  const list = (await getNotifications()) as NotificationItem[];
  const updated = list.map((n) => ({ ...n, read: true }));
  write(STORAGE_KEYS.notifications, updated);
  return updated;
}

// Remove a single notification by id
export async function removeNotification(
  id: number
): Promise<NotificationItem[]> {
  await delay(100);
  const list = (await getNotifications()) as NotificationItem[];
  const updated = list.filter((n) => n.id !== id);
  write(STORAGE_KEYS.notifications, updated);
  return updated;
}

// Clear notifications. If keepFeedbackOnly=true, only keep feedback notifications; otherwise wipe all
export async function clearNotifications(
  keepFeedbackOnly = false
): Promise<NotificationItem[]> {
  await delay(100);
  const list = (await getNotifications()) as NotificationItem[];
  const updated = keepFeedbackOnly
    ? list.filter((n) => n.type === "feedback")
    : [];
  write(STORAGE_KEYS.notifications, updated);
  return updated;
}

// Purge pre-seeded mock notifications (non-feedback) while keeping user-created feedback items
export async function purgeMockNotifications(): Promise<NotificationItem[]> {
  return clearNotifications(true);
}

export async function addFeedbackNotification(
  issueId: string,
  message?: string
) {
  const list = (await getNotifications()) as NotificationItem[];
  const nextId = list.reduce((max, n) => Math.max(max, n.id), 0) + 1;
  const now = new Date();
  const notif: NotificationItem = {
    id: nextId,
    type: "feedback",
    title: "Was your issue resolved?",
    message:
      message || "Please confirm whether your reported issue is resolved.",
    time: now.toLocaleString(),
    read: false,
    issueId,
  };
  const updated = [notif, ...list];
  write(STORAGE_KEYS.notifications, updated);
  return updated;
}

export async function getUser(): Promise<UserProfile> {
  await delay();
  return readOrSeed<UserProfile>(STORAGE_KEYS.user, "/data/user.json");
}

export async function updateUser(
  patch: Partial<UserProfile>
): Promise<UserProfile> {
  await delay(400);
  const current = await readOrSeed<UserProfile>(
    STORAGE_KEYS.user,
    "/data/user.json"
  );
  const updated: UserProfile = {
    ...current,
    ...patch,
    stats: { ...current.stats, ...(patch.stats ?? {}) },
  };
  write(STORAGE_KEYS.user, updated);
  return updated;
}

export async function getRewards(): Promise<RewardsData> {
  await delay();
  return readOrSeed<RewardsData>(STORAGE_KEYS.rewards, "/data/rewards.json");
}

// Issues CRUD (additional helpers)
export async function updateIssue(
  id: string,
  patch: Partial<Issue>
): Promise<Issue> {
  await delay(300);
  const issues = await readOrSeed<Issue[]>(
    STORAGE_KEYS.issues,
    "/data/issues.json"
  );
  const idx = issues.findIndex((i) => i.id === id);
  if (idx === -1) throw new Error("Issue not found");
  const updated = { ...issues[idx], ...patch } as Issue;
  issues[idx] = updated;
  write(STORAGE_KEYS.issues, issues);
  return updated;
}

export async function deleteIssue(id: string): Promise<void> {
  await delay(200);
  const issues = await readOrSeed<Issue[]>(
    STORAGE_KEYS.issues,
    "/data/issues.json"
  );
  const filtered = issues.filter((i) => i.id !== id);
  write(STORAGE_KEYS.issues, filtered);
}

// Chat mock
export interface ChatMessage {
  id: string;
  type: "user" | "bot";
  content: string;
  time: string; // human readable
}

export async function getChatHistory(): Promise<ChatMessage[]> {
  await delay(150);
  return readOrSeed<ChatMessage[]>(STORAGE_KEYS.chat, "/data/chat.json");
}

function botReplyFor(input: string): string {
  const q = input.toLowerCase();
  if (q.includes("report"))
    return "To report, tap the + Report button. Fill in details and submit. You earn points for each report!";
  if (q.includes("points") || q.includes("reward"))
    return "You earn 10 points per report and bonus points for resolutions. Check the Rewards tab.";
  if (q.includes("hello") || q.includes("hi"))
    return "Hello! How can I help you with FixMyCity today?";
  return "Thanks! I've noted that. For specific help, try: 'how to report' or 'rewards'.";
}

export async function sendChatMessage(text: string): Promise<ChatMessage[]> {
  if (!text.trim()) return getChatHistory();
  const history = await readOrSeed<ChatMessage[]>(
    STORAGE_KEYS.chat,
    "/data/chat.json"
  );
  const now = new Date();
  const fmt = now.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
  const userMsg: ChatMessage = {
    id: `${Date.now()}-u`,
    type: "user",
    content: text,
    time: fmt,
  };
  history.push(userMsg);
  // simulate thinking delay
  await delay(600);
  const botMsg: ChatMessage = {
    id: `${Date.now()}-b`,
    type: "bot",
    content: botReplyFor(text),
    time: new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
  history.push(botMsg);
  write(STORAGE_KEYS.chat, history);
  return history;
}
