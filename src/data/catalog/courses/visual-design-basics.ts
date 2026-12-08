import type { CourseSpec } from "../build";

export const visualDesignBasics: CourseSpec = {
  slug: "visual-design-basics",
  title: "Visual Design Basics",
  shortDescription:
    "Make layouts clearer and more attractive using hierarchy, spacing, color, and type.",
  description:
    "Learn the handful of principles that make most designs easier to read. You will practice hierarchy, alignment, spacing, color contrast, and type, then apply them to a one-page announcement.",
  categoryId: "design",
  difficulty: "beginner",
  coverImage: null,
  instructor: {
    name: "Sana Okoye",
    title: "Visual Designer and Instructor",
    bio: "Fictional demo instructor who thinks clarity is the most underrated design skill.",
  },
  learningOutcomes: [
    "Use hierarchy to guide a reader's attention",
    "Apply consistent alignment and spacing",
    "Choose text and background colors with enough contrast",
    "Pair typefaces and organize content on a simple grid",
  ],
  prerequisites: ["No design experience needed", "Any tool you like, including pen and paper"],
  publishedAt: "2026-03-09T00:00:00.000Z",
  featured: false,
  modules: [
    {
      title: "Seeing Like a Designer",
      description: "Train your eye to notice structure, emphasis, and rhythm.",
      lessons: [
        {
          title: "Hierarchy and emphasis",
          summary: "Show readers what matters most.",
          contentType: "reading",
          estimatedMinutes: 8,
          content: [
            {
              type: "paragraph",
              text: "Visual hierarchy tells people what to look at first, second, and third. Size, weight, color, and position all create emphasis, and when everything is emphasized, nothing stands out.",
            },
            {
              type: "callout",
              text: "Squint at your design. The most important thing should still be visible.",
            },
          ],
        },
        {
          title: "Alignment and spacing",
          summary: "Create order with consistent edges and gaps.",
          contentType: "reading",
          estimatedMinutes: 10,
          content: [
            {
              type: "paragraph",
              text: "Aligning elements to shared edges makes a layout feel intentional. Spacing groups related items together and separates unrelated ones, so give related things less space between them than between groups.",
            },
            {
              type: "list",
              items: [
                "Pick a small set of spacing values and reuse them",
                "Align text to a shared left edge where possible",
                "Use white space to separate groups",
              ],
            },
          ],
        },
      ],
    },
    {
      title: "Color and Type",
      description: "Choose colors and fonts that support readability.",
      lessons: [
        {
          title: "Color roles and contrast",
          summary: "Use color with purpose and keep text readable.",
          contentType: "reading",
          estimatedMinutes: 12,
          content: [
            {
              type: "paragraph",
              text: "Give each color a job, such as background, text, or accent, instead of using many colors for decoration. Readability depends on contrast, and a common accessibility guideline asks for a contrast ratio of at least 4.5 to 1 for normal-size text.",
            },
            {
              type: "callout",
              text: "Do not rely on color alone to communicate something. Add a label or an icon too.",
            },
          ],
        },
        {
          title: "Choosing and pairing typefaces",
          summary: "Keep type simple and consistent.",
          contentType: "reading",
          estimatedMinutes: 10,
          content: [
            {
              type: "paragraph",
              text: "Most designs work well with one or two typefaces. Create contrast with size and weight rather than adding more fonts, and choose line lengths and sizes that make paragraphs comfortable to read.",
            },
            {
              type: "list",
              items: [
                "Limit yourself to one or two typefaces",
                "Use size and weight to show hierarchy",
                "Keep body text comfortably large",
              ],
            },
          ],
        },
        {
          title: "Practice: improve a flyer",
          summary: "Redesign a cluttered flyer using what you have learned.",
          contentType: "exercise",
          estimatedMinutes: 20,
          content: [
            {
              type: "paragraph",
              text: "Take any busy flyer or announcement and redesign it. Decide what the single most important message is, reduce the number of fonts and colors, and align everything to a clear structure.",
            },
            {
              type: "list",
              items: [
                "Name the one message that matters most",
                "Cut anything that does not support it",
                "Check contrast and alignment",
              ],
            },
          ],
        },
      ],
    },
    {
      title: "Layout and Feedback",
      description: "Organize a whole page and improve it with input from others.",
      lessons: [
        {
          title: "Grids and layout",
          summary: "Use columns to organize content.",
          contentType: "reading",
          estimatedMinutes: 10,
          content: [
            {
              type: "paragraph",
              text: "A grid divides a page into columns so elements line up predictably. Even a simple two- or three-column grid gives a layout structure and makes it easier to add or change content later.",
            },
          ],
        },
        {
          title: "Giving and receiving design feedback",
          summary: "Make critique specific and useful.",
          contentType: "reading",
          estimatedMinutes: 8,
          content: [
            {
              type: "paragraph",
              text: "Useful feedback describes what a viewer notices and how it affects the goal, instead of stating personal taste. Ask what the design is trying to achieve first, then judge whether it succeeds.",
            },
            {
              type: "list",
              items: [
                "Start with the goal of the design",
                "Describe what you see, then the effect",
                "Suggest one change at a time",
              ],
            },
          ],
        },
        {
          title: "Project: one-page announcement",
          summary: "Design a clear announcement from scratch.",
          contentType: "project",
          estimatedMinutes: 30,
          content: [
            {
              type: "paragraph",
              text: "Design a one-page announcement for a real or imaginary event. Include a headline, key details, and a call to action. Apply hierarchy, spacing, contrast, and a simple grid, then ask someone for feedback and improve it once.",
            },
            {
              type: "list",
              items: [
                "A clear headline and supporting details",
                "Consistent alignment and spacing",
                "Readable text and sufficient contrast",
                "One round of feedback and a revision",
              ],
            },
          ],
        },
      ],
    },
  ],
};
