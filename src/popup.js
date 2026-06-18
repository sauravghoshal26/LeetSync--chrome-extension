import { STORAGE_KEYS } from "./constants.js";
import { buildPlanText } from "./planner.js";
import { getSettings, getValue, saveSettings } from "./storage.js";

const fields = {
  leetcodeUsername: document.querySelector("#leetcodeUsername"),
  skillLevel: document.querySelector("#skillLevel"),
  weakTopics: document.querySelector("#weakTopics"),
  weeklyEnabled: document.querySelector("#weeklyEnabled"),
  biweeklyEnabled: document.querySelector("#biweeklyEnabled"),
  autoSyncEnabled: document.querySelector("#autoSyncEnabled"),
  createPrepBlocks: document.querySelector("#createPrepBlocks"),
  useGemini: document.querySelector("#useGemini"),
  geminiApiKey: document.querySelector("#geminiApiKey")
};

const saveButton = document.querySelector("#saveButton");
const previewButton = document.querySelector("#previewButton");
const syncButton = document.querySelector("#syncButton");
const resetSyncButton = document.querySelector("#resetSyncButton");
const statusText = document.querySelector("#statusText");
const planPanel = document.querySelector("#planPanel");
const planTitle = document.querySelector("#planTitle");
const planText = document.querySelector("#planText");
const resultPanel = document.querySelector("#resultPanel");
const resultList = document.querySelector("#resultList");

if (!globalThis.chrome?.runtime?.id || !globalThis.chrome?.storage?.local) {
  showExtensionContextWarning();
} else {
  init();
}

async function init() {
  const settings = await getSettings();
  hydrateFields(settings);

  saveButton.addEventListener("click", saveFromFields);
  previewButton.addEventListener("click", previewPlan);
  syncButton.addEventListener("click", syncCalendar);
  resetSyncButton.addEventListener("click", resetSyncData);

  getValue(STORAGE_KEYS.lastPlan).then((lastPlan) => {
    if (lastPlan) renderPlan(lastPlan);
  });
}

function hydrateFields(settings) {
  fields.leetcodeUsername.value = settings.leetcodeUsername;
  fields.skillLevel.value = settings.skillLevel;
  fields.weakTopics.value = settings.weakTopics.join(", ");
  fields.weeklyEnabled.checked = settings.weeklyEnabled;
  fields.biweeklyEnabled.checked = settings.biweeklyEnabled;
  fields.autoSyncEnabled.checked = settings.autoSyncEnabled;
  fields.useGemini.checked = settings.useGemini;
  fields.geminiApiKey.value = settings.geminiApiKey;
}

async function saveFromFields() {
  await saveSettings(readFields());
  setStatus("Settings saved.");
}

async function previewPlan() {
  await runAction(previewButton, "Generating plan...", async () => {
    await saveSettings(readFields());
    const response = await chrome.runtime.sendMessage({ type: "PREVIEW_PLAN" });
    assertOk(response);
    renderPlan(response.result.plan);
    setStatus(`Plan ready for ${response.result.contest.title}.`);
  });
}

async function syncCalendar() {
  await runAction(syncButton, "Syncing calendar...", async () => {
    await saveSettings(readFields());
    const response = await chrome.runtime.sendMessage({
      type: "SYNC_CONTESTS",
      createPrepBlocks: fields.createPrepBlocks.checked
    });
    assertOk(response);
    const { createdCount, contests } = response.result;
    setStatus(
      createdCount
        ? `Added ${createdCount} contest(s) to Google Calendar.`
        : `No new contests to add. Found ${contests.length} upcoming contest(s).`
    );
    renderSyncResult(response.result);

    if (response.result.created[0]?.plan) {
      renderPlan(response.result.created[0].plan);
    }
  });
}

async function resetSyncData() {
  const confirmed = confirm(
    "Reset local sync memory? Existing Google Calendar events will stay. A future sync may add duplicates."
  );
  if (!confirmed) return;

  await runAction(resetSyncButton, "Resetting sync memory...", async () => {
    const response = await chrome.runtime.sendMessage({ type: "RESET_SYNC_DATA" });
    assertOk(response);
    resultPanel.hidden = true;
    setStatus("Sync memory reset. Existing calendar events were not deleted.");
  });
}

function readFields() {
  return {
    leetcodeUsername: fields.leetcodeUsername.value.trim(),
    skillLevel: fields.skillLevel.value,
    weakTopics: fields.weakTopics.value
      .split(",")
      .map((topic) => topic.trim())
      .filter(Boolean),
    weeklyEnabled: fields.weeklyEnabled.checked,
    biweeklyEnabled: fields.biweeklyEnabled.checked,
    autoSyncEnabled: fields.autoSyncEnabled.checked,
    useGemini: fields.useGemini.checked,
    geminiApiKey: fields.geminiApiKey.value.trim()
  };
}

function renderPlan(plan) {
  planPanel.hidden = false;
  planTitle.textContent = `${plan.contestTitle} (${plan.source || "local"} coach)`;
  planText.textContent = buildPlanText(plan);
}

function renderSyncResult(result) {
  resultPanel.hidden = false;
  resultList.textContent = "";

  if (!result.created.length) {
    const item = document.createElement("div");
    item.className = "result-item";
    item.innerHTML = `<p>Everything is already synced. Upcoming contests found: ${result.contests.length}.</p>`;
    resultList.append(item);
    return;
  }

  for (const created of result.created) {
    const item = document.createElement("div");
    item.className = "result-item";

    const title = document.createElement("p");
    title.textContent = `${created.contest.title} added with ${created.prepEventCount} prep block(s).`;
    item.append(title);

    if (created.calendarEventLink) {
      const link = document.createElement("a");
      link.href = created.calendarEventLink;
      link.target = "_blank";
      link.rel = "noreferrer";
      link.textContent = "Open calendar event";
      item.append(link);
    }

    resultList.append(item);
  }
}

async function runAction(button, pendingText, action) {
  const buttons = [saveButton, previewButton, syncButton, resetSyncButton];
  buttons.forEach((item) => {
    item.disabled = true;
  });
  setStatus(pendingText);

  try {
    await action();
  } catch (error) {
    setStatus(error.message);
  } finally {
    buttons.forEach((item) => {
      item.disabled = false;
    });
  }
}

function assertOk(response) {
  if (!response?.ok) {
    throw new Error(response?.error || "Something went wrong.");
  }
}

function setStatus(message) {
  statusText.textContent = message;
}

function showExtensionContextWarning() {
  [saveButton, previewButton, syncButton].forEach((button) => {
    button.disabled = true;
  });

  setStatus(
    "Open LeetSync from Chrome's extensions menu. This file preview cannot use Chrome extension APIs."
  );
}
