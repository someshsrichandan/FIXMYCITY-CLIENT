const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

// Auth types
export type SignupData = {
  fullName: string;
  phone: string;
  email: string;
  password: string;
  address: {
    street: string;
    city: string;
    state: string;
    zip: string;
  };
};

export type LoginData = {
  phone: string;
  password: string;
};

export type User = {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  role: "citizen" | "admin";
  isPhoneVerified: boolean;
  avatarUrl?: string | null;
  address?: {
    street: string;
    city: string;
    state: string;
    zip: string;
  };
};

export type AuthResponse = {
  success: boolean;
  data: {
    accessToken: string;
    user: {
      id: string;
      fullName: string;
      role: "citizen" | "admin";
    };
  };
};

export type SignupResponse = {
  success: boolean;
  data: User;
};

export type BackendIssue = {
  _id: string;
  title: string;
  description?: string;
  status: "pending" | "in-progress" | "resolved" | "closed";
  urgency: "low" | "medium" | "high" | "critical";
  location?: string;
  coordinates?: { lat: number; lng: number };
  attachments: Array<{
    url: string;
    filename: string;
    mimetype: string;
    size: number;
  }>;
  createdAt: string;
  updatedAt: string;
};

export type FrontIssue = {
  id: string;
  title: string;
  description: string;
  status: "pending" | "in-progress" | "resolved";
  urgency: "low" | "medium" | "high";
  location: string;
  date: string; // human friendly
  image?: string;
};

function relativeTime(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const sec = Math.floor(diffMs / 1000);
  if (sec < 60) return "just now";
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min} min ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr} hr${hr > 1 ? "s" : ""} ago`;
  const day = Math.floor(hr / 24);
  return `${day} day${day > 1 ? "s" : ""} ago`;
}

function mapIssue(b: BackendIssue): FrontIssue {
  const urgency = b.urgency === "critical" ? "high" : b.urgency;
  const status = b.status === "closed" ? "resolved" : b.status; // best-effort mapping
  return {
    id: b._id,
    title: b.title,
    description: b.description || "",
    status: status as FrontIssue["status"],
    urgency: urgency as FrontIssue["urgency"],
    location: b.location || "Unknown",
    date: relativeTime(b.createdAt || new Date().toISOString()),
    image: b.attachments?.[0]?.url
      ? /^https?:\/\//i.test(b.attachments[0].url)
        ? b.attachments[0].url
        : `${API_URL}${b.attachments[0].url}`
      : undefined,
  };
}

export async function getIssues(): Promise<FrontIssue[]> {
  try {
    const res = await fetch(`${API_URL}/api/issues`);
    if (!res.ok) {
      // Gracefully degrade on server unreachable / 5xx
      console.warn("getIssues: backend returned status", res.status);
      return [];
    }
    const data = await res.json();
    const rawItems: BackendIssue[] = Array.isArray(data)
      ? data
      : data.items || [];
    return rawItems.map(mapIssue);
  } catch (err) {
    console.warn("getIssues: network error", err);
    return [];
  }
}

type CreateIssueInput = {
  title: string;
  description?: string;
  urgency: "low" | "medium" | "high" | "critical";
  category?:
    | "roads_infrastructure"
    | "garbage_collection"
    | "water_supply"
    | "electricity"
    | "street_lights"
    | "drainage"
    | "parks_gardens"
    | "others";
  location?: string;
  coordinates?: { lat: number; lng: number };
  reporter?: { name?: string; email?: string; phone?: string };
  // Support multiple files. Keep `file` for backward compat but prefer `files`.
  file?: File;
  files?: File[];
};

export async function createIssue(input: CreateIssueInput) {
  const fd = new FormData();
  fd.set("title", input.title);
  if (input.description) fd.set("description", input.description);
  fd.set("urgency", input.urgency);
  if (input.location) fd.set("location", input.location);
  if (input.category) fd.set("category", input.category);
  if (input.coordinates)
    fd.set("coordinates", JSON.stringify(input.coordinates));
  if (input.reporter) fd.set("reporter", JSON.stringify(input.reporter));
  // Append files. If single `file` provided, include it. Also support `files` array.
  if (input.file) fd.append("files", input.file);
  if (input.files && Array.isArray(input.files)) {
    for (const f of input.files) {
      fd.append("files", f);
    }
  }

  const token = getToken();
  const headers: Record<string, string> = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}/api/issues`, {
    method: "POST",
    headers,
    body: fd,
  });
  if (!res.ok) throw new Error("Failed to create issue");
  return res.json();
}

export async function resolveIssue(id: string) {
  // Use the dedicated quick resolve endpoint
  const res = await fetch(`${API_URL}/api/issues/${id}/resolve`, {
    method: "POST",
  });
  if (!res.ok) throw new Error("Failed to resolve issue");
  return res.json();
}

// Helper to build richer errors
class ApiError extends Error {
  status: number;
  fieldErrors?: Array<{ field: string; message: string }>;
  constructor(
    message: string,
    status: number,
    fieldErrors?: Array<{ field: string; message: string }>
  ) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

async function handleJsonResponse(res: Response) {
  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    if (!res.ok) throw new ApiError("Unexpected server response", res.status);
    return {};
  }
  return res.json();
}

function extractMessage(data: unknown, fallback: string) {
  if (!data) return fallback;
  try {
    const d = data as { message?: string };
    if (d && typeof d.message === "string") return d.message;
  } catch (e) {
    // ignore parsing guard
    console.warn("extractMessage parsing failed", e);
  }
  return fallback;
}

export async function signup(data: SignupData): Promise<SignupResponse> {
  const res = await fetch(`${API_URL}/api/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const body = await handleJsonResponse(res);
  if (!res.ok) {
    throw new ApiError(
      extractMessage(body, "Signup failed"),
      res.status,
      body?.errors
    );
  }
  return body;
}

export async function login(data: LoginData): Promise<AuthResponse> {
  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const body = await handleJsonResponse(res);
  if (!res.ok) {
    throw new ApiError(
      extractMessage(body, "Login failed"),
      res.status,
      body?.errors
    );
  }
  return body;
}

// Phone normalization helper (+91 enforcement)
export function normalizePhone(input: string): string {
  const trimmed = input.replace(/\s+/g, "").trim();
  if (trimmed.startsWith("+91") && /^\+91\d{10}$/.test(trimmed)) return trimmed;
  // If user entered exactly 10 digits assume Indian number and prepend +91
  if (/^\d{10}$/.test(trimmed)) return `+91${trimmed}`;
  return trimmed; // fallback; backend will validate
}

// Auth storage helpers
export function setToken(token: string) {
  localStorage.setItem("accessToken", token);
}

export function getToken(): string | null {
  return localStorage.getItem("accessToken");
}

export function removeToken() {
  localStorage.removeItem("accessToken");
}

export function setUser(user: User) {
  localStorage.setItem("user", JSON.stringify(user));
}

export function getUser(): User | null {
  const userData = localStorage.getItem("user");
  return userData ? JSON.parse(userData) : null;
}

export function removeUser() {
  localStorage.removeItem("user");
}

export function logout() {
  removeToken();
  removeUser();
}

// ---- Profile APIs ----

export async function getProfile(token: string): Promise<User> {
  const res = await fetch(`${API_URL}/api/profile`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const body = await handleJsonResponse(res);
  if (!res.ok) {
    throw new ApiError(
      extractMessage(body, "Failed to load profile"),
      res.status,
      body?.errors
    );
  }
  return body;
}

export type UpdateProfileInput = {
  fullName?: string;
  email?: string;
  address?: { street?: string; city?: string; state?: string; zip?: string };
  avatarUrl?: string;
};

export async function updateProfile(token: string, data: UpdateProfileInput) {
  const res = await fetch(`${API_URL}/api/profile`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  const body = await handleJsonResponse(res);
  if (!res.ok) {
    throw new ApiError(
      extractMessage(body, "Failed to update profile"),
      res.status,
      body?.errors
    );
  }
  return body as { success: true; message: string };
}

export async function getIssueById(
  id: string
): Promise<FrontIssue & { attachments?: string[] }> {
  try {
    const res = await fetch(`${API_URL}/api/issues/${id}`);
    if (!res.ok) {
      console.warn("getIssueById: status", res.status);
      throw new Error("Failed to fetch issue");
    }
      const data: BackendIssue = await res.json();
    const mapped = mapIssue(data) as FrontIssue & { attachments?: string[] };
    mapped.attachments = (data.attachments || [])
      .map((a) => {
        if (!a.url) return undefined;
        return /^https?:\/\//i.test(a.url) ? a.url : `${API_URL}${a.url}`;
      })
      .filter((u): u is string => typeof u === "string");
    return mapped;
  } catch (e) {
    console.error("getIssueById error", e);
    throw e;
  }
}

export async function deleteIssue(id: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_URL}/api/issues/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) return false;
    const data = await res.json();
    return !!data.success;
  } catch {
    return false;
  }
}

// ---- Rewards APIs ----
export type RewardsResponse = {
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
};

export async function getRewardsReal(token: string): Promise<RewardsResponse> {
  const res = await fetch(`${API_URL}/api/rewards/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const body = (await handleJsonResponse(res)) as unknown;
  if (!res.ok) throw new ApiError("Failed to load rewards", res.status);
  return body as RewardsResponse;
}

export async function getRewardTransactions(token: string) {
  const res = await fetch(`${API_URL}/api/rewards/me/transactions`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const body = (await handleJsonResponse(res)) as unknown;
  if (!res.ok)
    throw new ApiError("Failed to load reward transactions", res.status);
  return body as Array<{
    _id: string;
    points: number;
    reason: string;
    createdAt: string;
    meta?: Record<string, unknown>;
  }>;
}
