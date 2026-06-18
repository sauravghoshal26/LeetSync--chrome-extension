# Chrome Web Store Checklist

Use this before publishing LeetSync Coach.

## Required Product Work

- Replace development OAuth consent setup with production OAuth consent configuration.
- Add a public privacy policy URL based on `PRIVACY.md`.
- Confirm Google Calendar API scope justification.
- Decide whether Gemini remains bring-your-own-key or moves behind a backend.
- Add extension icons in 16, 32, 48, and 128 px sizes.
- Add screenshots of the popup and resulting calendar events.
- Add a short description and detailed description.
- Test install from a clean Chrome profile.
- Test Google sign-in with a non-owner test account.

## Current Permissions

```json
[
  "alarms",
  "identity",
  "storage"
]
```

## Current Host Permissions

```json
[
  "https://leetcode.com/*",
  "https://generativelanguage.googleapis.com/*",
  "https://www.googleapis.com/*"
]
```

## Store Positioning

Suggested one-liner:

```text
Automatically add LeetCode contests to Google Calendar and generate a personalized contest prep plan.
```

Suggested longer description:

```text
LeetSync Coach helps competitive programmers stay ready for LeetCode Weekly and Biweekly contests. It syncs upcoming contests to Google Calendar, adds reminders, and generates a prep plan based on your selected skill level and weak topics. Optional Gemini support can enhance the plan when you provide your own Gemini API key.
```
