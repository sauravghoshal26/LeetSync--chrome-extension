# LeetSync Coach Privacy Notes

LeetSync Coach is designed as a free-first Chrome extension with local storage and minimal permissions.

## Data Stored Locally

The extension may store the following in `chrome.storage.local`:

- LeetCode username
- selected skill level
- weak topics
- sync preferences
- optional Gemini API key
- local record of which contest IDs have already been synced
- last generated prep plan

This data stays in the browser profile unless the user exports, syncs, or shares the browser profile through Chrome features.

## Data Sent To LeetCode

The extension calls public LeetCode endpoints to fetch:

- upcoming contest information
- public profile progress for the entered username, when available

The extension does not ask for or store a LeetCode password.

## Data Sent To Google Calendar

When the user signs in with Google, the extension requests:

```text
https://www.googleapis.com/auth/calendar.events
```

The extension uses this permission to create contest and prep events in the selected calendar.

## Optional Gemini Usage

Gemini support is optional. If enabled, the extension sends contest information, selected weak topics, selected skill level, public profile progress, and a base prep plan to the Gemini API to generate an enhanced plan.

The Gemini API key is supplied by the user and stored locally in the browser. For a public production app, a backend proxy or safer key-management design should be considered instead of asking users to paste API keys into the extension.

Google's Gemini API pricing page says free-tier usage is available for some models. Google's API key docs also warn that API keys should be treated like passwords and not hardcoded into client-side apps.

## Data Not Collected

This MVP does not include:

- analytics
- ads
- backend accounts
- external database storage
- LeetCode password collection
- sale of user data

## User Controls

Users can:

- remove the extension from Chrome
- clear extension data from Chrome settings
- reset local sync memory from the extension popup
- disable Gemini and remove the Gemini API key from settings
