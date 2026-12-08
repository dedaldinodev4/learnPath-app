import type { CourseSpec } from "../build";

export const projectPlanningEssentials: CourseSpec = {
  slug: "project-planning-essentials",
  title: "Project Planning Essentials",
  shortDescription:
    "Turn a goal into a realistic plan, then track it and keep people informed.",
  description:
    "A practical introduction to planning small projects. You will define goals and scope, break work into tasks, estimate effort and sequence it, and learn simple ways to track progress and communicate status.",
  categoryId: "business",
  difficulty: "beginner",
  coverImage: null,
  instructor: {
    name: "Rowan Pike",
    title: "Project Lead and Instructor",
    bio: "Fictional demo instructor who prefers short, honest plans over long, optimistic ones.",
  },
  learningOutcomes: [
    "Write a clear goal and define what is in and out of scope",
    "Break a goal into small, concrete tasks",
    "Estimate effort as a range and sequence dependent work",
    "Track progress and report status simply",
  ],
  prerequisites: ["No prior project experience needed"],
  publishedAt: "2026-03-23T00:00:00.000Z",
  featured: false,
  modules: [
    {
      title: "Defining the Work",
      description: "Agree on what you are trying to achieve before planning how.",
      lessons: [
        {
          title: "Goals, scope, and outcomes",
          summary: "Say what success looks like and what is not included.",
          contentType: "reading",
          estimatedMinutes: 8,
          content: [
            {
              type: "paragraph",
              text: "A good goal describes an outcome you can recognize when it is done. Scope lists what is included, and just as importantly what is not, which protects the project from slowly growing past what anyone planned.",
            },
            {
              type: "callout",
              text: "If you cannot tell whether you have finished, the goal is not clear enough yet.",
            },
          ],
        },
        {
          title: "Breaking work into tasks",
          summary: "Split a large goal into pieces one person can finish.",
          contentType: "reading",
          estimatedMinutes: 10,
          content: [
            {
              type: "paragraph",
              text: "Large tasks hide uncertainty. Keep splitting work until each task is small enough to have a clear finish line, ideally something that takes from a few hours to a couple of days.",
            },
            {
              type: "list",
              items: [
                "Start from the goal and list the main deliverables",
                "Split each deliverable into concrete tasks",
                "Name each task with a verb, such as write or review",
              ],
            },
          ],
        },
      ],
    },
    {
      title: "Planning Time and Risk",
      description: "Estimate honestly and order the work sensibly.",
      lessons: [
        {
          title: "Estimating effort",
          summary: "Use ranges and buffers instead of a single optimistic number.",
          contentType: "reading",
          estimatedMinutes: 12,
          content: [
            {
              type: "paragraph",
              text: "Estimates are predictions, and predictions are uncertain. Giving a range, such as three to five days, communicates that uncertainty honestly, and adding a buffer for surprises makes the plan more likely to hold.",
            },
            {
              type: "callout",
              text: "Compare with similar past work whenever you can. It is usually more reliable than gut feeling.",
            },
          ],
        },
        {
          title: "Dependencies and sequencing",
          summary: "Decide what must happen before what.",
          contentType: "reading",
          estimatedMinutes: 10,
          content: [
            {
              type: "paragraph",
              text: "A dependency means one task cannot start or finish until another is done. Mapping dependencies shows which tasks are on the critical path, meaning a delay there delays the whole project.",
            },
            {
              type: "list",
              items: [
                "List what each task needs before it can start",
                "Find the longest chain of dependent tasks",
                "Start long chains early",
              ],
            },
          ],
        },
        {
          title: "Practice: plan a small event",
          summary: "Apply scoping, tasks, estimates, and sequencing.",
          contentType: "exercise",
          estimatedMinutes: 20,
          content: [
            {
              type: "paragraph",
              text: "Plan a small gathering, such as a workshop or a dinner for ten people. Write the goal and scope, list the tasks, estimate each as a range, and order them by dependency.",
            },
            {
              type: "list",
              items: [
                "One-sentence goal and a short scope list",
                "At least eight tasks with estimates",
                "The tasks in a sensible order",
              ],
            },
          ],
        },
      ],
    },
    {
      title: "Running the Plan",
      description: "Keep the work on track once it starts.",
      lessons: [
        {
          title: "Tracking progress",
          summary: "Know where things stand without heavy tools.",
          contentType: "reading",
          estimatedMinutes: 10,
          content: [
            {
              type: "paragraph",
              text: "A simple board with columns such as to do, in progress, and done is enough for most small projects. Review it regularly and watch for tasks that stay in progress for a long time, since they often signal a hidden problem.",
            },
          ],
        },
        {
          title: "Communicating status",
          summary: "Report progress, risks, and needs in a few lines.",
          contentType: "reading",
          estimatedMinutes: 8,
          content: [
            {
              type: "paragraph",
              text: "A useful status update answers three questions: what is done, what is next, and what is blocked or at risk. Raise problems early, when there is still time to adjust the plan.",
            },
            {
              type: "list",
              items: [
                "Done since the last update",
                "Planned next",
                "Risks and what help you need",
              ],
            },
          ],
        },
        {
          title: "Project: write a one-page project plan",
          summary: "Produce a complete short plan for a project of your choice.",
          contentType: "project",
          estimatedMinutes: 30,
          content: [
            {
              type: "paragraph",
              text: "Choose a small project you actually want to do. Write a one-page plan with the goal, scope, task list, estimates as ranges, dependencies, and how you will track progress and report status.",
            },
            {
              type: "list",
              items: [
                "Goal and scope",
                "Tasks with range estimates",
                "Dependencies and the longest chain",
                "A tracking and status routine",
              ],
            },
          ],
        },
      ],
    },
  ],
};
