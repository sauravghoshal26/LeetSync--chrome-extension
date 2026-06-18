import { GOOGLE_CALENDAR_EVENTS_URL } from "./constants.js";
import { buildPlanText } from "./planner.js";

export async function getGoogleAuthToken(interactive = true) {
  const result = await chrome.identity.getAuthToken({ interactive });
  const token = typeof result === "string" ? result : result?.token;

  if (!token) {
    throw new Error("Google sign-in did not return an access token.");
  }

  return token;
}

export async function createContestEvent({ contest, settings, plan }) {
  const token = await getGoogleAuthToken(true);
  const event = buildCalendarEvent(contest, settings, plan);
  const url = `${GOOGLE_CALENDAR_EVENTS_URL}/${encodeURIComponent(
    settings.calendarId
  )}/events`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json"
    },
    body: JSON.stringify(event)
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Calendar event failed: ${response.status} ${errorText}`);
  }

  return response.json();
}

export async function createPrepEvents({ contest, settings, plan }) {
  const token = await getGoogleAuthToken(true);
  const events = plan.days.map((day, index) =>
    buildPrepEvent(contest, settings, day, plan.days.length - index)
  );
  const created = [];

  for (const event of events) {
    const url = `${GOOGLE_CALENDAR_EVENTS_URL}/${encodeURIComponent(
      settings.calendarId
    )}/events`;
    const response = await fetch(url, {
      method: "POST",
      headers: {
        authorization: `Bearer ${token}`,
        "content-type": "application/json"
      },
      body: JSON.stringify(event)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Prep event failed: ${response.status} ${errorText}`);
    }

    created.push(await response.json());
  }

  return created;
}

function buildCalendarEvent(contest, settings, plan) {
  const start = new Date(contest.startTimeMs);
  const end = new Date(contest.startTimeMs + contest.durationSeconds * 1000);

  return {
    summary: contest.title,
    description: [
      `Contest: ${contest.url}`,
      "",
      "LeetSync Coach prep plan:",
      buildPlanText(plan)
    ].join("\n"),
    start: {
      dateTime: start.toISOString()
    },
    end: {
      dateTime: end.toISOString()
    },
    reminders: {
      useDefault: false,
      overrides: settings.reminderMinutes.map((minutes) => ({
        method: "popup",
        minutes
      }))
    },
    source: {
      title: "LeetCode Contest",
      url: contest.url
    }
  };
}

function buildPrepEvent(contest, settings, day, daysBeforeContest) {
  const contestStart = new Date(contest.startTimeMs);
  const prepDate = new Date(contestStart);
  prepDate.setDate(contestStart.getDate() - daysBeforeContest);
  prepDate.setHours(settings.prepReminderHour, 0, 0, 0);

  const end = new Date(prepDate);
  end.setMinutes(end.getMinutes() + 45);

  return {
    summary: `LeetCode prep: ${day.focusTopic}`,
    description: [
      `For ${contest.title}`,
      "",
      ...day.tasks.map(formatTaskForCalendar)
    ].join("\n"),
    start: {
      dateTime: prepDate.toISOString()
    },
    end: {
      dateTime: end.toISOString()
    },
    reminders: {
      useDefault: true
    }
  };
}

function formatTaskForCalendar(task) {
  if (typeof task === "string") return `- ${task}`;
  if (task.type === "problem" && task.url) {
    return `- ${task.text} ${task.url}`;
  }

  return `- ${task.text}`;
}
