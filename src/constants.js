export const STORAGE_KEYS = {
  settings: "leetsync.settings",
  contests: "leetsync.contests",
  syncedEventIds: "leetsync.syncedEventIds",
  syncRecords: "leetsync.syncRecords",
  lastSync: "leetsync.lastSync",
  lastPlan: "leetsync.lastPlan"
};

export const DEFAULT_SETTINGS = {
  leetcodeUsername: "",
  skillLevel: "intermediate",
  weakTopics: ["dynamic programming", "graphs"],
  weeklyEnabled: true,
  biweeklyEnabled: true,
  autoSyncEnabled: false,
  useGemini: false,
  geminiApiKey: "",
  geminiModel: "gemini-3.5-flash",
  calendarId: "primary",
  reminderMinutes: [1440, 30],
  prepReminderHour: 19
};

export const LEETCODE_GRAPHQL_URL = "https://leetcode.com/graphql";
export const GOOGLE_CALENDAR_EVENTS_URL =
  "https://www.googleapis.com/calendar/v3/calendars";
export const GEMINI_API_BASE_URL =
  "https://generativelanguage.googleapis.com/v1beta/models";
