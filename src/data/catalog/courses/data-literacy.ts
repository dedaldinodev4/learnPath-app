import type { CourseSpec } from "../build";

export const dataLiteracy: CourseSpec = {
  slug: "data-literacy",
  title: "Data Literacy Basics",
  shortDescription:
    "Read, summarize, and question data with confidence, no programming required.",
  description:
    "Learn to think clearly about data. You will explore what data can and cannot tell you, summarize it with simple statistics, read charts critically, and turn a vague question into something measurable.",
  categoryId: "data-ai",
  difficulty: "beginner",
  coverImage: null,
  instructor: {
    name: "Tomas Reyes",
    title: "Data Analyst and Instructor",
    bio: "Fictional demo instructor who believes good questions matter more than complicated tools.",
  },
  learningOutcomes: [
    "Tell the difference between categorical and numerical data",
    "Summarize a dataset with the mean, median, and range",
    "Spot misleading charts",
    "Explain why correlation does not prove causation",
  ],
  prerequisites: ["Basic arithmetic", "No programming experience needed"],
  publishedAt: "2026-02-09T00:00:00.000Z",
  featured: true,
  modules: [
    {
      title: "Thinking with Data",
      description: "Understand what data is and what it can support.",
      lessons: [
        {
          title: "What data can and cannot tell you",
          summary: "Data answers specific questions, not every question.",
          contentType: "reading",
          estimatedMinutes: 8,
          content: [
            {
              type: "paragraph",
              text: "Data is a record of something that was measured, which means it only reflects what was collected, how, and from whom. A dataset about customer purchases cannot tell you why people did not buy.",
            },
            {
              type: "callout",
              text: "Before trusting a number, ask who and what it leaves out.",
            },
          ],
        },
        {
          title: "Types of data",
          summary: "Categories, counts, and measurements need different handling.",
          contentType: "reading",
          estimatedMinutes: 10,
          content: [
            {
              type: "paragraph",
              text: "Categorical data puts things into groups, such as favorite color. Numerical data measures amounts, such as height or number of purchases. The type of data decides which summaries and charts make sense.",
            },
            {
              type: "list",
              items: [
                "Categorical: labels or groups",
                "Discrete numerical: counts, such as 3 orders",
                "Continuous numerical: measurements, such as 72.4 kg",
              ],
            },
          ],
        },
      ],
    },
    {
      title: "Summarizing Data",
      description: "Describe a set of numbers with a few honest measures.",
      lessons: [
        {
          title: "Averages and spread",
          summary: "Mean, median, and range, and when each one misleads.",
          contentType: "reading",
          estimatedMinutes: 12,
          content: [
            {
              type: "paragraph",
              text: "The mean adds up all values and divides by how many there are. The median is the middle value when they are sorted. One extreme value can pull the mean a long way while barely moving the median.",
            },
            {
              type: "list",
              items: [
                "Mean: sensitive to extreme values",
                "Median: resistant to extreme values",
                "Range: the gap between the smallest and largest value",
              ],
            },
          ],
        },
        {
          title: "Reading charts honestly",
          summary: "Notice the tricks that make a chart say more than the data does.",
          contentType: "reading",
          estimatedMinutes: 10,
          content: [
            {
              type: "paragraph",
              text: "A bar chart whose axis does not start at zero can make a small difference look huge. Always check the axis labels, the scale, and the time range before drawing a conclusion.",
            },
            {
              type: "callout",
              text: "If a chart makes a surprising claim, look at the axes first.",
            },
          ],
        },
        {
          title: "Practice: summarize a small dataset",
          summary: "Compute and compare simple measures by hand.",
          contentType: "exercise",
          estimatedMinutes: 20,
          content: [
            {
              type: "paragraph",
              text: "Write down the number of hours you slept each night for a week, or use any seven numbers. Calculate the mean, median, and range, then add one extreme value and see which measure changes the most.",
            },
            {
              type: "list",
              items: [
                "Sort the values",
                "Find the median and calculate the mean",
                "Add an extreme value and recalculate",
              ],
            },
          ],
        },
      ],
    },
    {
      title: "Asking Good Questions",
      description: "Turn curiosity into something you can actually measure.",
      lessons: [
        {
          title: "From question to measurement",
          summary: "Make a vague question specific enough to answer.",
          contentType: "reading",
          estimatedMinutes: 10,
          content: [
            {
              type: "paragraph",
              text: "A question like are users happy is too vague to answer. Rewrite it so that it names what you will measure, for whom, and over what period, such as the share of new users who return within seven days.",
            },
            {
              type: "list",
              items: [
                "What exactly will be measured?",
                "Who is included?",
                "Over what period?",
              ],
            },
          ],
        },
        {
          title: "Correlation is not causation",
          summary: "Two things moving together does not mean one causes the other.",
          contentType: "reading",
          estimatedMinutes: 10,
          content: [
            {
              type: "paragraph",
              text: "Two measures can rise and fall together because one causes the other, because a third factor drives both, or by pure coincidence. A pattern is a reason to investigate, not proof of a cause.",
            },
            {
              type: "callout",
              text: "When you see a link, ask what else could explain it.",
            },
          ],
        },
        {
          title: "Project: one-page data brief",
          summary: "Summarize a question, the data, and a cautious conclusion.",
          contentType: "project",
          estimatedMinutes: 30,
          content: [
            {
              type: "paragraph",
              text: "Pick a small question you care about, collect a handful of measurements, and write a one-page brief. State the question, describe the data and its limits, show one simple summary, and give a conclusion that does not claim more than the data supports.",
            },
            {
              type: "list",
              items: [
                "A specific, measurable question",
                "A short description of the data and its limits",
                "One summary number or chart",
                "A cautious conclusion",
              ],
            },
          ],
        },
      ],
    },
  ],
};
