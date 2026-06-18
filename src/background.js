import { STORAGE_KEYS } from "./constants.js";
import { createContestEvent, createPrepEvents } from "./calendar.js";
import { buildGeminiPrepPlan } from "./gemini.js";
import { fetchUpcomingContests, fetchUserProgress, filterContestsBySettings } from "./leetcode.js";
import { buildPrepPlan } from "./planner.js";
import { getSettings, getStoredSet, removeValue, saveStoredSet, setValue } from "./storage.js";

chrome.runtime.onInstalled.addListener(async () => {
  await chrome.alarms.create("leetsync.autoSync", {
    periodInMinutes: 60 * 12
  });
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name !== "leetsync.autoSync") return;

  const settings = await getSettings();
  if (!settings.autoSyncEnabled) return;

  try {
    await syncContests({ createPrepBlocks: true });
  } catch (error) {
    console.warn("LeetSync auto-sync failed", error);
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "SYNC_CONTESTS") {
    syncContests({ createPrepBlocks: message.createPrepBlocks })
      .then((result) => sendResponse({ ok: true, result }))
      .catch((error) => sendResponse({ ok: false, error: error.message }));
    return true;
  }

  if (message.type === "PREVIEW_PLAN") {
    previewPlan()
      .then((result) => sendResponse({ ok: true, result }))
      .catch((error) => sendResponse({ ok: false, error: error.message }));
    return true;
  }

  if (message.type === "RESET_SYNC_DATA") {
    resetSyncData()
      .then((result) => sendResponse({ ok: true, result }))
      .catch((error) => sendResponse({ ok: false, error: error.message }));
    return true;
  }

  return false;
});

async function syncContests({ createPrepBlocks }) {
  const settings = await getSettings();
  const contests = filterContestsBySettings(await fetchUpcomingContests(), settings);
  const progress = await fetchUserProgress(settings.leetcodeUsername);
  const syncedEventIds = await getStoredSet(STORAGE_KEYS.syncedEventIds);
  const created = [];

  for (const contest of contests) {
    if (syncedEventIds.has(contest.id)) continue;

    const plan = await createPlan({ contest, settings, progress });
    const contestEvent = await createContestEvent({ contest, settings, plan });
    const prepEvents = createPrepBlocks
      ? await createPrepEvents({ contest, settings, plan })
      : [];

    syncedEventIds.add(contest.id);
    created.push({
      contest,
      calendarEventId: contestEvent.id,
      calendarEventLink: contestEvent.htmlLink,
      prepEventCount: prepEvents.length,
      plan
    });
  }

  await saveStoredSet(STORAGE_KEYS.syncedEventIds, syncedEventIds);
  await setValue(STORAGE_KEYS.contests, contests);
  await setValue(STORAGE_KEYS.lastSync, new Date().toISOString());

  if (created[0]?.plan) {
    await setValue(STORAGE_KEYS.lastPlan, created[0].plan);
  }

  return {
    createdCount: created.length,
    contests,
    created
  };
}

async function previewPlan() {
  const settings = await getSettings();
  const contests = filterContestsBySettings(await fetchUpcomingContests(), settings);
  const nextContest = contests[0];

  if (!nextContest) {
    throw new Error("No upcoming LeetCode contests found.");
  }

  const progress = await fetchUserProgress(settings.leetcodeUsername);
  const plan = await createPlan({ contest: nextContest, settings, progress });
  await setValue(STORAGE_KEYS.lastPlan, plan);

  return {
    contest: nextContest,
    plan
  };
}

async function createPlan({ contest, settings, progress }) {
  const basePlan = buildPrepPlan({ contest, settings, progress });

  if (!settings.useGemini || !settings.geminiApiKey) {
    return {
      ...basePlan,
      source: "local"
    };
  }

  try {
    const geminiPlan = await buildGeminiPrepPlan({
      basePlan,
      contest,
      settings,
      progress
    });

    return {
      ...geminiPlan,
      source: "gemini"
    };
  } catch (error) {
    console.warn("Gemini plan failed. Falling back to local plan.", error);
    return {
      ...basePlan,
      source: "local",
      coachNote: "Gemini was unavailable, so this plan used the local coach."
    };
  }
}

async function resetSyncData() {
  await saveStoredSet(STORAGE_KEYS.syncedEventIds, new Set());
  await removeValue(STORAGE_KEYS.syncRecords);
  await removeValue(STORAGE_KEYS.lastSync);

  return {
    resetAt: new Date().toISOString()
  };
}
