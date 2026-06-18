const TOPIC_PROBLEMS = {
  arrays: [
    problem("Two Sum", "two-sum", "easy"),
    problem("Product of Array Except Self", "product-of-array-except-self", "medium"),
    problem("Maximum Subarray", "maximum-subarray", "medium"),
    problem("Container With Most Water", "container-with-most-water", "medium"),
    problem("Subarray Sum Equals K", "subarray-sum-equals-k", "medium")
  ],
  strings: [
    problem("Valid Anagram", "valid-anagram", "easy"),
    problem("Longest Substring Without Repeating Characters", "longest-substring-without-repeating-characters", "medium"),
    problem("Group Anagrams", "group-anagrams", "medium"),
    problem("Minimum Window Substring", "minimum-window-substring", "hard")
  ],
  "dynamic programming": [
    problem("Climbing Stairs", "climbing-stairs", "easy"),
    problem("House Robber", "house-robber", "medium"),
    problem("Coin Change", "coin-change", "medium"),
    problem("Longest Increasing Subsequence", "longest-increasing-subsequence", "medium"),
    problem("Partition Equal Subset Sum", "partition-equal-subset-sum", "medium")
  ],
  graphs: [
    problem("Number of Islands", "number-of-islands", "medium"),
    problem("Course Schedule", "course-schedule", "medium"),
    problem("Rotting Oranges", "rotting-oranges", "medium"),
    problem("Pacific Atlantic Water Flow", "pacific-atlantic-water-flow", "medium")
  ],
  trees: [
    problem("Maximum Depth of Binary Tree", "maximum-depth-of-binary-tree", "easy"),
    problem("Validate Binary Search Tree", "validate-binary-search-tree", "medium"),
    problem("Binary Tree Level Order Traversal", "binary-tree-level-order-traversal", "medium"),
    problem("Lowest Common Ancestor of a Binary Search Tree", "lowest-common-ancestor-of-a-binary-search-tree", "medium")
  ],
  "binary search": [
    problem("Binary Search", "binary-search", "easy"),
    problem("Search in Rotated Sorted Array", "search-in-rotated-sorted-array", "medium"),
    problem("Koko Eating Bananas", "koko-eating-bananas", "medium"),
    problem("Find Minimum in Rotated Sorted Array", "find-minimum-in-rotated-sorted-array", "medium")
  ],
  greedy: [
    problem("Jump Game", "jump-game", "medium"),
    problem("Gas Station", "gas-station", "medium"),
    problem("Partition Labels", "partition-labels", "medium"),
    problem("Non-overlapping Intervals", "non-overlapping-intervals", "medium")
  ],
  heaps: [
    problem("Kth Largest Element in an Array", "kth-largest-element-in-an-array", "medium"),
    problem("Top K Frequent Elements", "top-k-frequent-elements", "medium"),
    problem("Find Median from Data Stream", "find-median-from-data-stream", "hard"),
    problem("Task Scheduler", "task-scheduler", "medium")
  ],
  "two pointers": [
    problem("Valid Palindrome", "valid-palindrome", "easy"),
    problem("3Sum", "3sum", "medium"),
    problem("Trapping Rain Water", "trapping-rain-water", "hard")
  ],
  backtracking: [
    problem("Subsets", "subsets", "medium"),
    problem("Combination Sum", "combination-sum", "medium"),
    problem("Word Search", "word-search", "medium")
  ]
};

const DEFAULT_TOPICS = ["arrays", "strings", "binary search", "dynamic programming"];

export function buildPrepPlan({ contest, settings, progress }) {
  const now = Date.now();
  const daysUntilContest = Math.max(
    1,
    Math.ceil((contest.startTimeMs - now) / (24 * 60 * 60 * 1000))
  );
  const topics = normalizeTopics(settings.weakTopics);
  const dailyLoad = getDailyLoad(settings.skillLevel);
  const problemPool = buildProblemPool(topics);
  const acceptedCount = getAcceptedCount(progress);

  const days = Array.from({ length: Math.min(daysUntilContest, 7) }, (_, index) => {
    const dayNumber = index + 1;
    const focusTopic = topics[index % topics.length];
    const problems = pickProblems(problemPool, index * dailyLoad, dailyLoad);

    return {
      dayNumber,
      title: `Day ${dayNumber}: ${titleCase(focusTopic)} practice`,
      focusTopic,
      tasks: buildTasks({
        focusTopic,
        problems,
        skillLevel: settings.skillLevel,
        isFinalDay: dayNumber === Math.min(daysUntilContest, 7)
      })
    };
  });

  return {
    contestId: contest.id,
    contestTitle: contest.title,
    contestUrl: contest.url,
    generatedAt: new Date().toISOString(),
    summary: buildSummary(daysUntilContest, settings.skillLevel, acceptedCount),
    days
  };
}

export function buildPlanText(plan) {
  const lines = [
    plan.summary,
    plan.coachNote ? `Coach note: ${plan.coachNote}` : "",
    "",
    ...plan.days.flatMap((day) => [
      day.title,
      ...day.tasks.map(formatTask),
      ""
    ])
  ].filter((line, index, values) => line || values[index - 1]));

  return lines.join("\n").trim();
}

function buildSummary(daysUntilContest, skillLevel, acceptedCount) {
  const profileContext =
    acceptedCount === null
      ? "I could not read profile stats yet, so this plan uses your selected level and weak topics."
      : `Your public profile shows ${acceptedCount} accepted problems, so this plan is tuned as a ${skillLevel} sprint.`;

  return `${daysUntilContest} day(s) until contest. ${profileContext}`;
}

function buildTasks({ focusTopic, problems, skillLevel, isFinalDay }) {
  const tasks = [
    {
      type: "warmup",
      text: `Warm up with 1 easy ${focusTopic} problem.`
    },
    ...problems.map((item) => ({
      type: "problem",
      title: item.title,
      difficulty: item.difficulty,
      url: item.url,
      text: `Solve ${item.title} (${item.difficulty}).`
    }))
  ];

  if (skillLevel !== "beginner") {
    tasks.push({
      type: "review",
      text: "Review editorials only after a focused 25 minute attempt."
    });
  }

  if (isFinalDay) {
    tasks.push({
      type: "timed-set",
      text: "Do a 60-90 minute timed mixed set and write down misses."
    });
  }

  return tasks;
}

function normalizeTopics(weakTopics) {
  const topics = (weakTopics || [])
    .map((topic) => normalizeTopic(topic))
    .filter(Boolean);

  return topics.length ? topics : DEFAULT_TOPICS;
}

function getDailyLoad(skillLevel) {
  if (skillLevel === "beginner") return 2;
  if (skillLevel === "advanced") return 4;
  return 3;
}

function buildProblemPool(topics) {
  const chosen = topics.flatMap((topic) => TOPIC_PROBLEMS[topic] || []);
  return chosen.length ? chosen : DEFAULT_TOPICS.flatMap((topic) => TOPIC_PROBLEMS[topic]);
}

function pickProblems(problemPool, start, count) {
  return Array.from({ length: count }, (_, offset) => {
    return problemPool[(start + offset) % problemPool.length];
  });
}

function getAcceptedCount(progress) {
  if (!progress?.numAcceptedQuestions) return null;

  return progress.numAcceptedQuestions.reduce((total, item) => total + item.count, 0);
}

function titleCase(value) {
  return value.replace(/\b\w/g, (char) => char.toUpperCase());
}

function problem(title, slug, difficulty) {
  return {
    title,
    slug,
    difficulty,
    url: `https://leetcode.com/problems/${slug}/`
  };
}

function normalizeTopic(topic) {
  const value = topic.trim().toLowerCase();
  const aliases = {
    array: "arrays",
    string: "strings",
    dp: "dynamic programming",
    graph: "graphs",
    tree: "trees",
    heap: "heaps",
    "priority queue": "heaps",
    bs: "binary search",
    twopointers: "two pointers"
  };

  return aliases[value] || value;
}

function formatTask(task) {
  if (typeof task === "string") return `- ${task}`;
  if (task.type === "problem" && task.url) {
    return `- ${task.text} ${task.url}`;
  }

  return `- ${task.text}`;
}
