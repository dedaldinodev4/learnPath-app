import type { CourseSpec } from "../build";

export const typescriptEssentials: CourseSpec = {
  slug: "typescript-essentials",
  title: "TypeScript Essentials",
  shortDescription:
    "Add static types to JavaScript and catch whole classes of bugs before your code runs.",
  description:
    "A practical introduction to TypeScript for people who already write basic JavaScript. You will learn core types, model real data with unions and interfaces, turn on strict mode, and type asynchronous code in a small project.",
  categoryId: "software-development",
  difficulty: "intermediate",
  coverImage: null,
  instructor: {
    name: "Mina Castellan",
    title: "Software Engineer and Instructor",
    bio: "Fictional demo instructor focused on making type systems feel like a helpful assistant instead of an obstacle.",
  },
  learningOutcomes: [
    "Annotate variables, functions, and objects with types",
    "Model data with unions, interfaces, and type aliases",
    "Narrow types safely instead of using type assertions",
    "Type asynchronous functions that return promises",
  ],
  prerequisites: [
    "Comfort with JavaScript variables, functions, and objects",
    "Web Foundations or equivalent experience",
  ],
  publishedAt: "2026-01-26T00:00:00.000Z",
  featured: false,
  modules: [
    {
      title: "Type Basics",
      description: "Learn what types are and how to describe simple values.",
      lessons: [
        {
          title: "Why static types",
          summary: "What types catch before your code ever runs.",
          contentType: "reading",
          estimatedMinutes: 8,
          content: [
            {
              type: "paragraph",
              text: "TypeScript checks your code while you write it. If a function expects a number and you pass a string, the editor tells you immediately instead of letting the mistake surface later as a confusing runtime error.",
            },
            {
              type: "callout",
              text: "TypeScript types are erased when the code is compiled, so they cost nothing at runtime.",
            },
          ],
        },
        {
          title: "Primitives, arrays, and objects",
          summary: "The everyday types you will use constantly.",
          contentType: "reading",
          estimatedMinutes: 12,
          content: [
            {
              type: "paragraph",
              text: "Primitive types include string, number, and boolean. Arrays are written as the element type followed by brackets, and object types list their properties with a type for each.",
            },
            {
              type: "list",
              items: [
                "string, number, boolean for simple values",
                "number[] for a list of numbers",
                "{ name: string; age: number } for an object shape",
              ],
            },
          ],
        },
        {
          title: "Practice: annotate a function",
          summary: "Add parameter and return types to existing code.",
          contentType: "exercise",
          estimatedMinutes: 15,
          content: [
            {
              type: "paragraph",
              text: "Take three small JavaScript functions and add explicit parameter and return types. Then call each one with a wrong argument on purpose and read the error message.",
            },
            {
              type: "list",
              items: [
                "Annotate every parameter",
                "Annotate the return type",
                "Fix every error the editor reports",
              ],
            },
          ],
        },
      ],
    },
    {
      title: "Modeling Data",
      description: "Describe realistic data and handle the different shapes it can take.",
      lessons: [
        {
          title: "Unions and narrowing",
          summary: "Represent a value that can be one of several types.",
          contentType: "reading",
          estimatedMinutes: 12,
          content: [
            {
              type: "paragraph",
              text: "A union type such as string | number says a value can be either one. Before you use a union value, you narrow it with a check like typeof, and TypeScript then knows which type you are working with inside that branch.",
            },
            {
              type: "callout",
              text: "Narrowing with a real check is safer than forcing a type with an assertion.",
            },
          ],
        },
        {
          title: "Interfaces and type aliases",
          summary: "Name the shapes your program works with.",
          contentType: "reading",
          estimatedMinutes: 10,
          content: [
            {
              type: "paragraph",
              text: "Both interfaces and type aliases give a name to a shape so you can reuse it. For plain object shapes they behave very similarly, and type aliases can additionally describe unions and other combinations.",
            },
            {
              type: "list",
              items: [
                "Use interface for object shapes that other code may extend",
                "Use type for unions and combinations",
                "Pick one convention for your team and stay consistent",
              ],
            },
          ],
        },
        {
          title: "Generics in practice",
          summary: "Write one function that works for many types.",
          contentType: "reading",
          estimatedMinutes: 14,
          content: [
            {
              type: "paragraph",
              text: "A generic is a type placeholder. A function like firstItem<T>(items: T[]): T | undefined works for arrays of any element type while still telling the caller exactly what comes back.",
            },
            {
              type: "callout",
              text: "Reach for generics when the same logic must work across types, not by default.",
            },
          ],
        },
      ],
    },
    {
      title: "Working with Real Code",
      description: "Apply types to strictness settings, async code, and a small project.",
      lessons: [
        {
          title: "Strict mode",
          summary: "Turn on the checks that catch the most bugs.",
          contentType: "reading",
          estimatedMinutes: 8,
          content: [
            {
              type: "paragraph",
              text: "The strict compiler option enables a family of checks, including rejecting values that might be null or undefined where a real value is required. It can feel demanding at first, but it prevents some of the most common runtime errors.",
            },
          ],
        },
        {
          title: "Typing async code",
          summary: "Describe functions that return promises.",
          contentType: "reading",
          estimatedMinutes: 10,
          content: [
            {
              type: "paragraph",
              text: "An async function always returns a promise, and its return type is written as Promise of the value it eventually produces. When you await it, TypeScript gives you the unwrapped value.",
            },
            {
              type: "list",
              items: [
                "Return type: Promise<User> for an async function that resolves to a User",
                "await unwraps the promise",
                "Handle failures with try and catch",
              ],
            },
          ],
        },
        {
          title: "Project: type a small API client",
          summary: "Define types for responses and write typed fetch helpers.",
          contentType: "project",
          estimatedMinutes: 35,
          content: [
            {
              type: "paragraph",
              text: "Write a tiny client that fetches a list of items from a made-up endpoint. Define interfaces for the response, write a generic helper that parses JSON into a given type, and handle the loading and error cases explicitly.",
            },
            {
              type: "list",
              items: [
                "Define the response interface",
                "Write a typed fetch helper",
                "Handle an empty list and a failed request",
              ],
            },
          ],
        },
      ],
    },
  ],
};
