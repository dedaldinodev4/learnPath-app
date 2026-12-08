import type { CourseSpec } from "../build";

export const productiveLearningHabits: CourseSpec = {
  slug: "productive-learning-habits",
  title: "Productive Learning Habits",
  shortDescription:
    "Set clear goals, build a routine you can keep, and study in ways that make knowledge stick.",
  description:
    "Learn practical, well-established study methods. You will set a specific learning goal, build a sustainable routine, use active recall and spaced practice, take useful notes, and review your own progress each week.",
  categoryId: "productivity",
  difficulty: "beginner",
  coverImage: null,
  instructor: {
    name: "Imani Brooks",
    title: "Learning Coach",
    bio: "Fictional demo instructor who helps busy people fit learning into real schedules.",
  },
  learningOutcomes: [
    "Write a specific, achievable learning goal",
    "Build a routine you can maintain on busy weeks",
    "Use active recall and spaced practice",
    "Review your progress and adjust your plan weekly",
  ],
  prerequisites: ["Something you want to learn"],
  publishedAt: "2026-04-06T00:00:00.000Z",
  featured: true,
  modules: [
    {
      title: "Setting Up to Learn",
      description: "Decide what to learn and make time for it.",
      lessons: [
        {
          title: "Defining a learning goal",
          summary: "Turn a vague wish into something you can work toward.",
          contentType: "reading",
          estimatedMinutes: 8,
          content: [
            {
              type: "paragraph",
              text: "Learn Spanish is a wish. Hold a five-minute conversation about daily life in eight weeks is a goal. A good goal is specific, has a time frame, and lets you tell whether you reached it.",
            },
            {
              type: "callout",
              text: "Write the goal as something you will be able to do, not something you will have studied.",
            },
          ],
        },
        {
          title: "Building a sustainable routine",
          summary: "Small, regular sessions beat occasional marathons.",
          contentType: "reading",
          estimatedMinutes: 10,
          content: [
            {
              type: "paragraph",
              text: "A routine you can keep matters more than an ambitious one you abandon. Choose a realistic amount of time, tie it to an existing habit or time of day, and plan for the weeks when life gets busy.",
            },
            {
              type: "list",
              items: [
                "Pick a duration you can keep even on a bad day",
                "Attach the session to a regular cue, such as after breakfast",
                "Decide in advance what a minimum session looks like",
              ],
            },
          ],
        },
      ],
    },
    {
      title: "Learning Effectively",
      description: "Use techniques that research consistently supports.",
      lessons: [
        {
          title: "Active recall and spaced practice",
          summary: "Retrieve information instead of rereading it.",
          contentType: "reading",
          estimatedMinutes: 12,
          content: [
            {
              type: "paragraph",
              text: "Active recall means trying to remember something without looking, for example by answering a question from memory. Spaced practice means revisiting material over increasing intervals instead of all at once. Together they help knowledge last.",
            },
            {
              type: "list",
              items: [
                "Close the material and write what you remember",
                "Check what you missed",
                "Return to it after a day, then a few days, then a week",
              ],
            },
          ],
        },
        {
          title: "Taking useful notes",
          summary: "Capture ideas in your own words.",
          contentType: "reading",
          estimatedMinutes: 10,
          content: [
            {
              type: "paragraph",
              text: "Notes work best when you rewrite ideas in your own words instead of copying. Add a question or an example of your own, which forces you to process what you read and gives you something to quiz yourself with later.",
            },
            {
              type: "callout",
              text: "If your notes could be photocopied from the source, you have not yet made them yours.",
            },
          ],
        },
        {
          title: "Practice: summarize from memory",
          summary: "Try active recall on something you just studied.",
          contentType: "exercise",
          estimatedMinutes: 15,
          content: [
            {
              type: "paragraph",
              text: "Read a short article or lesson once. Then close it and write a summary from memory, including one example. Open it again and note what you forgot or got wrong.",
            },
            {
              type: "list",
              items: [
                "Read once, then close the material",
                "Write the summary from memory",
                "Compare and mark the gaps",
              ],
            },
          ],
        },
      ],
    },
    {
      title: "Staying on Track",
      description: "Protect your focus and keep improving your approach.",
      lessons: [
        {
          title: "Managing distractions",
          summary: "Make focus easier by changing your environment.",
          contentType: "reading",
          estimatedMinutes: 8,
          content: [
            {
              type: "paragraph",
              text: "Relying on willpower alone is tiring. It is easier to remove temptations, such as silencing notifications and keeping your phone out of reach, than to resist them again and again during a session.",
            },
          ],
        },
        {
          title: "Reviewing weekly progress",
          summary: "Look back briefly and adjust.",
          contentType: "reading",
          estimatedMinutes: 10,
          content: [
            {
              type: "paragraph",
              text: "A short weekly review keeps your plan honest. Look at what you completed, what got in the way, and what you will change next week. Small adjustments made regularly beat big restarts.",
            },
            {
              type: "list",
              items: [
                "What did I complete?",
                "What got in the way?",
                "What will I do differently next week?",
              ],
            },
          ],
        },
        {
          title: "Project: design a four-week study plan",
          summary: "Combine goal, routine, techniques, and review in one plan.",
          contentType: "project",
          estimatedMinutes: 25,
          content: [
            {
              type: "paragraph",
              text: "Choose a topic you want to learn. Write a four-week plan with a specific goal, a realistic weekly schedule, the techniques you will use, and a weekly review slot. Keep it to one page.",
            },
            {
              type: "list",
              items: [
                "A specific goal with a finish line",
                "A realistic weekly schedule",
                "Recall and spaced practice built in",
                "A weekly review",
              ],
            },
          ],
        },
      ],
    },
  ],
};
