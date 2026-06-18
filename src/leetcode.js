import { LEETCODE_GRAPHQL_URL } from "./constants.js";

const CONTEST_QUERY = `
query contestUpcomingContests {
  upcomingContests {
    title
    titleSlug
    startTime
    duration
  }
}
`;

const USER_PROFILE_QUERY = `
query userProfileUserQuestionProgressV2($userSlug: String!) {
  userProfileUserQuestionProgressV2(userSlug: $userSlug) {
    numAcceptedQuestions {
      count
      difficulty
    }
    numFailedQuestions {
      count
      difficulty
    }
  }
}
`;

export async function fetchUpcomingContests() {
  const data = await leetcodeGraphql(CONTEST_QUERY);
  const contests = data.upcomingContests || [];

  return contests
    .map((contest) => ({
      id: contest.titleSlug,
      title: contest.title,
      titleSlug: contest.titleSlug,
      startTimeMs: contest.startTime * 1000,
      durationSeconds: contest.duration,
      url: `https://leetcode.com/contest/${contest.titleSlug}/`
    }))
    .sort((a, b) => a.startTimeMs - b.startTimeMs);
}

export async function fetchUserProgress(username) {
  if (!username) return null;

  try {
    const data = await leetcodeGraphql(USER_PROFILE_QUERY, {
      userSlug: username.trim()
    });

    return data.userProfileUserQuestionProgressV2 || null;
  } catch (error) {
    console.warn("Unable to fetch LeetCode profile progress", error);
    return null;
  }
}

export function filterContestsBySettings(contests, settings) {
  return contests.filter((contest) => {
    const title = contest.title.toLowerCase();
    if (title.includes("biweekly")) return settings.biweeklyEnabled;
    if (title.includes("weekly")) return settings.weeklyEnabled;
    return true;
  });
}

async function leetcodeGraphql(query, variables = {}) {
  const response = await fetch(LEETCODE_GRAPHQL_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json"
    },
    body: JSON.stringify({ query, variables })
  });

  if (!response.ok) {
    throw new Error(`LeetCode request failed: ${response.status}`);
  }

  const payload = await response.json();
  if (payload.errors?.length) {
    throw new Error(payload.errors[0].message || "LeetCode GraphQL error");
  }

  return payload.data;
}
