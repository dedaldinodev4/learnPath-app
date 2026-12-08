import type { CourseSpec } from "../build";

export const webFoundations: CourseSpec = {
  slug: "web-foundations",
  title: "Web Foundations",
  shortDescription:
    "Learn how the web works and build your first interactive page with HTML, CSS, and JavaScript.",
  description:
    "A beginner-friendly tour of how websites are delivered and built. You will learn how browsers and servers talk, write structured HTML, style it with CSS, and add behavior with JavaScript, finishing with a small interactive project.",
  categoryId: "software-development",
  difficulty: "beginner",
  coverImage: null,
  instructor: {
    name: "Jordan Ellery",
    title: "Frontend Instructor",
    bio: "Fictional demo instructor who enjoys turning confusing web concepts into small, clear steps.",
  },
  learningOutcomes: [
    "Explain what happens when a browser loads a web page",
    "Write well-structured, semantic HTML",
    "Style a page using CSS selectors and the box model",
    "Respond to user events with JavaScript",
  ],
  prerequisites: ["A computer with a modern web browser", "A plain text or code editor"],
  publishedAt: "2026-01-12T00:00:00.000Z",
  featured: true,
  modules: [
    {
      title: "How the Web Works",
      description: "Follow a page from a URL in the address bar to pixels on screen.",
      lessons: [
        {
          title: "Browsers, servers, and requests",
          summary: "What happens between typing a URL and seeing a page.",
          contentType: "reading",
          estimatedMinutes: 8,
          content: [
            {
              type: "paragraph",
              text: "When you open a web address, your browser sends an HTTP request to a server. The server replies with a response, usually an HTML document, and the browser then requests any extra files that document needs, such as stylesheets, scripts, and images.",
            },
            {
              type: "list",
              items: [
                "Protocol: how to talk to the server, such as https",
                "Domain: which server to ask",
                "Path: which resource on that server",
              ],
            },
            {
              type: "callout",
              text: "Every part of a URL answers a question: how, where, and what.",
            },
          ],
        },
        {
          title: "Anatomy of an HTML document",
          summary: "The skeleton every web page starts from.",
          contentType: "reading",
          estimatedMinutes: 10,
          content: [
            {
              type: "paragraph",
              text: "An HTML document is a tree of elements. The html element contains a head, which holds information about the page, and a body, which holds what people actually see.",
            },
            {
              type: "list",
              items: [
                "The doctype tells the browser to use modern standards",
                "The title element sets the text shown in the browser tab",
                "The lang attribute helps screen readers pronounce content correctly",
              ],
            },
          ],
        },
      ],
    },
    {
      title: "Structure and Style",
      description: "Describe content with meaningful HTML, then make it look good with CSS.",
      lessons: [
        {
          title: "Semantic HTML",
          summary: "Choose elements for their meaning, not their looks.",
          contentType: "reading",
          estimatedMinutes: 10,
          content: [
            {
              type: "paragraph",
              text: "Semantic elements such as header, nav, main, article, and footer describe the role of content. Browsers, search engines, and assistive technology all use that meaning, which is why a button should be a button element and not a styled div.",
            },
            {
              type: "callout",
              text: "If an element has a built-in behavior you need, such as a link or a button, use it instead of rebuilding it.",
            },
          ],
        },
        {
          title: "Styling with CSS selectors",
          summary: "Target elements and control their appearance.",
          contentType: "reading",
          estimatedMinutes: 12,
          content: [
            {
              type: "paragraph",
              text: "CSS rules pair a selector, which picks elements, with declarations, which set properties. Element, class, and id selectors cover most beginner needs, and classes are the most reusable of the three.",
            },
            {
              type: "list",
              items: [
                "Element selector: p",
                "Class selector: .card",
                "Descendant selector: nav a",
              ],
            },
          ],
        },
        {
          title: "Practice: style a profile card",
          summary: "Apply selectors and the box model to a small component.",
          contentType: "exercise",
          estimatedMinutes: 20,
          content: [
            {
              type: "paragraph",
              text: "Build a profile card with a name, a short bio, and a link. Give it padding, a border, and rounded corners using the box model.",
            },
            {
              type: "list",
              items: [
                "Use a class selector for the card",
                "Add padding and a border",
                "Make the link visibly different on hover",
              ],
            },
          ],
        },
      ],
    },
    {
      title: "Adding Behavior",
      description: "Use JavaScript to make the page react to people.",
      lessons: [
        {
          title: "JavaScript values and functions",
          summary: "The building blocks of every script.",
          contentType: "reading",
          estimatedMinutes: 12,
          content: [
            {
              type: "paragraph",
              text: "JavaScript programs work with values such as numbers, strings, and booleans, which you store in variables and transform with functions. A function takes inputs, does some work, and can return a result.",
            },
            {
              type: "callout",
              text: "Prefer const for values that will not be reassigned and let for values that will.",
            },
          ],
        },
        {
          title: "Responding to events",
          summary: "Run code when someone clicks, types, or submits.",
          contentType: "reading",
          estimatedMinutes: 10,
          content: [
            {
              type: "paragraph",
              text: "Events are signals from the browser, such as a click or a key press. You attach a listener to an element, and the browser calls your function when that event happens.",
            },
            {
              type: "list",
              items: [
                "Find the element in the page",
                "Add an event listener for the event you care about",
                "Update the page inside the listener",
              ],
            },
          ],
        },
        {
          title: "Project: interactive checklist",
          summary: "Combine HTML, CSS, and JavaScript in one small app.",
          contentType: "project",
          estimatedMinutes: 30,
          content: [
            {
              type: "paragraph",
              text: "Build a checklist page where people can add items and tick them off. Keep the HTML semantic, style it with a few classes, and use event listeners for adding and completing items.",
            },
            {
              type: "list",
              items: [
                "An input and a button to add an item",
                "A list that shows each item",
                "A checkbox that marks an item done",
              ],
            },
          ],
        },
      ],
    },
  ],
};
