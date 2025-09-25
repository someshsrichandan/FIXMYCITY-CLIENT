# Mock Backend (JSON + localStorage)

This project uses a lightweight mock backend to simulate API calls during development.

What you get:

- Seed JSON files in `public/data` that are fetched on first run
- A TypeScript module `src/services/mockApi.ts` exposing async functions
- Persistence via `localStorage` for creates and updates
- Artificial latency to mimic real network calls

## Endpoints (functions)

- getIssues(): Promise<Issue[]> — loads from `/data/issues.json` or localStorage
- createIssue(input): Promise<Issue> — adds a new issue, updates user points and stats
- updateIssue(id, patch): Promise<Issue> — partial update (status, description, etc.)
- deleteIssue(id): Promise<void> — removes an issue
- getNotifications(): Promise<NotificationItem[]> — includes `read?: boolean`
- markNotificationRead(id): Promise<NotificationItem[]> — sets read true
- markAllNotificationsRead(): Promise<NotificationItem[]>
- getUser(): Promise<UserProfile>
- updateUser(patch): Promise<UserProfile>
- getRewards(): Promise<RewardsData>
- getChatHistory(): Promise<ChatMessage[]>
- sendChatMessage(text): Promise<ChatMessage[]> — appends user message and a bot reply

## Data seeds

- `public/data/issues.json`
- `public/data/notifications.json`
- `public/data/user.json`
- `public/data/rewards.json`
- `public/data/chat.json`

## Resetting the mock database

Clear the following localStorage keys in the browser devtools console:

```js
localStorage.removeItem("mock:issues");
localStorage.removeItem("mock:notifications");
localStorage.removeItem("mock:user");
localStorage.removeItem("mock:rewards");
localStorage.removeItem("mock:chat");
```

Reload the app and the seeds will be reloaded from `/public/data`.

## Notes

- The mock API is browser-only. Do not use on server-side rendering.
- Writes are immediate and synchronous to localStorage after simulated delay.
- You can edit the JSON files to change initial data without rebuilding.
