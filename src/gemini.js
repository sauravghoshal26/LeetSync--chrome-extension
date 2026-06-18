import { GEMINI_API_BASE_URL } from "./constants.js";

export async function buildGeminiPrepPlan({ basePlan, contest, settings, progress }) {
  if (!settings.useGemini || !settings.geminiApiKey) {
    return basePlan;
  }

  const prompt = buildPrompt({ basePlan, contest, settings, progress });
  const url = `${GEMINI_API_BASE_URL}/${encodeURIComponent(
    settings.geminiModel
  )}:generateContent`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-goog-api-key": settings.geminiApiKey
    },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }]
        }
      ],
      generationConfig: {
        temperature: 0.35,
        responseMimeType: "application/json"
      }
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Gemini plan failed: ${response.status} ${errorText}`);
  }

  const payload = await response.json();
  const text = payload.candidates?.[0]?.content?.parts?.[0]?.text;
  const parsed = JSON.parse(text || "{}");

  return mergeGeminiPlan(basePlan, parsed);
}

function buildPrompt({ basePlan, contest, settings, progress }) {
  const accepted = progress?.numAcceptedQuestions || [];
  const failed = progress?.numFailedQuestions || [];

  return JSON.stringify({
    instruction:
      "Create a concise LeetCode contest prep plan. Return only valid JSON. Keep the same number of days as basePlan.days. Each day needs title, focusTopic, and tasks. Each task must be plain text. Prefer practical contest prep. Do not invent paid resources.",
    outputShape: {
      coachNote: "one short sentence",
      days: [
        {
          title: "Day 1: Topic practice",
          focusTopic: "topic",
          tasks: ["task 1", "task 2", "task 3"]
        }
      ]
    },
    contest: {
      title: contest.title,
      startsAt: new Date(contest.startTimeMs).toISOString(),
      url: contest.url
    },
    userSettings: {
      skillLevel: settings.skillLevel,
      weakTopics: settings.weakTopics
    },
    publicProgress: {
      accepted,
      failed
    },
    basePlan
  });
}

function mergeGeminiPlan(basePlan, geminiPlan) {
  if (!Array.isArray(geminiPlan.days) || geminiPlan.days.length === 0) {
    return basePlan;
  }

  const days = basePlan.days.map((baseDay, index) => {
    const geminiDay = geminiPlan.days[index];
    if (!geminiDay || !Array.isArray(geminiDay.tasks)) return baseDay;

    return {
      ...baseDay,
      title: sanitizeText(geminiDay.title) || baseDay.title,
      focusTopic: sanitizeText(geminiDay.focusTopic) || baseDay.focusTopic,
      tasks: [
        ...geminiDay.tasks.map((task) => ({
          type: "gemini",
          text: sanitizeText(task)
        })),
        ...baseDay.tasks.filter((task) => task.type === "problem")
      ].slice(0, 7)
    };
  });

  return {
    ...basePlan,
    coachNote: sanitizeText(geminiPlan.coachNote) || "Enhanced with Gemini.",
    days
  };
}

function sanitizeText(value) {
  return String(value || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 240);
}
