# LeetSync Coach

LeetSync Coach is a free-first Chrome extension MVP that adds upcoming LeetCode contests to Google Calendar and generates a lightweight prep plan before each contest.

## What Works In This MVP

- Fetch upcoming LeetCode contests from public LeetCode data.
- Filter Weekly and Biweekly contests.
- Connect to Google Calendar with Chrome Identity OAuth.
- Create contest calendar events with reminders.
- Optionally create prep blocks before the contest.
- Generate a local, rule-based prep plan from:
  - days until contest
  - selected skill level
  - weak topics
  - public LeetCode profile progress when available
- Optionally enhance prep plans with Gemini when the user supplies their own API key.
- Reset local sync memory from the popup.
- Show sync results with Google Calendar event links.

No paid APIs are required.

## Why The AI Is Rule-Based First

The current "AI coach" is deterministic JavaScript in `src/planner.js`. This keeps the extension free, private, and review-friendly. Later, the planner can be upgraded to use a free local model, user-provided API key, or backend service without changing the rest of the extension flow.

This MVP now supports an optional user-provided Gemini API key. The local coach remains the fallback when Gemini is disabled, quota is exhausted, or the Gemini request fails.

## Setup

1. Create a Google Cloud project.
2. Enable the Google Calendar API.
3. Create an OAuth client for a Chrome extension.
4. Replace the placeholder `client_id` in `manifest.json`.
5. Open `chrome://extensions`.
6. Enable Developer mode.
7. Click "Load unpacked".
8. Select this `leetsync-extension` folder.

## Google OAuth Notes

The extension requests only:

```text
https://www.googleapis.com/auth/calendar.events
```

That scope allows creating and editing events created by the app. It is much safer than requesting full calendar access.

For local development, Chrome will show the extension ID after loading it unpacked. Use that ID when creating the Google OAuth client.

## Free Resource Strategy

- Chrome extension: free to build and test locally.
- LeetCode contest/profile data: public data where available.
- Google Calendar API: free for normal personal-scale usage under Google's quotas.
- Planning layer: local rule-based coach, no paid LLM.
- Optional Gemini API: free-tier usage may be available depending on Google's current model limits and account eligibility.
- Storage: `chrome.storage.local`, no database required.

## Limitations

- You must configure a real Google OAuth client ID before calendar sync works.
- LeetCode may change public GraphQL fields or restrict requests.
- The extension does not ask for or store a LeetCode password.
- The prep plan is "AI-like" but currently rule-based.

## Next Product Steps

- Add onboarding screens.
- Improve problem recommendations with a larger topic/problem map.
- Add optional post-contest reflection.
- Add import/export settings.
- Publish privacy policy and Chrome Web Store listing assets.
