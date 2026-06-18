import { DEFAULT_SETTINGS, STORAGE_KEYS } from "./constants.js";

export async function getSettings() {
  const result = await chrome.storage.local.get(STORAGE_KEYS.settings);
  return {
    ...DEFAULT_SETTINGS,
    ...(result[STORAGE_KEYS.settings] || {})
  };
}

export async function saveSettings(settings) {
  await chrome.storage.local.set({
    [STORAGE_KEYS.settings]: {
      ...DEFAULT_SETTINGS,
      ...settings
    }
  });
}

export async function getStoredSet(key) {
  const result = await chrome.storage.local.get(key);
  return new Set(result[key] || []);
}

export async function saveStoredSet(key, valueSet) {
  await chrome.storage.local.set({
    [key]: Array.from(valueSet)
  });
}

export async function setValue(key, value) {
  await chrome.storage.local.set({ [key]: value });
}

export async function getValue(key, fallback = null) {
  const result = await chrome.storage.local.get(key);
  return result[key] ?? fallback;
}

export async function removeValue(key) {
  await chrome.storage.local.remove(key);
}
