import type { PathSpec } from "./build";

/** `level` is the overall difficulty a learner should expect from the whole path. */
export const pathSpecs: readonly PathSpec[] = [
  {
    slug: "frontend-starter",
    title: "Frontend Starter",
    description:
      "Go from how the web works to writing safer code with types. A first step toward building real interfaces.",
    level: "intermediate",
    stages: [
      {
        title: "Build the basics",
        description: "Learn how pages are delivered, structured, styled, and made interactive.",
        courseSlugs: ["web-foundations"],
      },
      {
        title: "Write safer code",
        description: "Add static types so mistakes show up in your editor, not in production.",
        courseSlugs: ["typescript-essentials"],
      },
    ],
  },
  {
    slug: "data-thinking",
    title: "Data Thinking",
    description:
      "Learn to read data critically, then understand at a conceptual level how machine learning models learn from it.",
    level: "intermediate",
    stages: [
      {
        title: "Read data critically",
        description: "Summarize data, read charts honestly, and ask measurable questions.",
        courseSlugs: ["data-literacy"],
      },
      {
        title: "Understand learning from data",
        description: "Explore how models are trained, tested, and judged, without writing code.",
        courseSlugs: ["machine-learning-concepts"],
      },
    ],
  },
  {
    slug: "organized-learner",
    title: "Organized Learner",
    description:
      "Build habits for learning well, plan work so it gets finished, and present your ideas clearly.",
    level: "beginner",
    stages: [
      {
        title: "Learn how to learn",
        description: "Set goals, build a routine, and study with methods that last.",
        courseSlugs: ["productive-learning-habits"],
      },
      {
        title: "Plan the work",
        description: "Break goals into tasks, estimate effort, and track progress.",
        courseSlugs: ["project-planning-essentials"],
      },
      {
        title: "Communicate clearly",
        description: "Make what you produce easier to read and understand.",
        courseSlugs: ["visual-design-basics"],
      },
    ],
  },
];
