import type { CourseSpec } from "../build";

export const machineLearningConcepts: CourseSpec = {
  slug: "machine-learning-concepts",
  title: "Machine Learning Concepts",
  shortDescription:
    "Understand how models learn from examples, how to tell if they work, and where they go wrong.",
  description:
    "A code-free introduction to machine learning ideas. You will learn the difference between rules and learning, how training and test data work, why models overfit, and how to judge a model responsibly.",
  categoryId: "data-ai",
  difficulty: "intermediate",
  coverImage: null,
  instructor: {
    name: "Elan Whitcombe",
    title: "Applied ML Instructor",
    bio: "Fictional demo instructor who explains machine learning with everyday examples instead of equations.",
  },
  learningOutcomes: [
    "Describe how learning from examples differs from writing rules",
    "Explain features, labels, and the train and test split",
    "Recognize overfitting and data leakage",
    "Question a model's accuracy and the data behind it",
  ],
  prerequisites: [
    "Data Literacy Basics or equivalent comfort with averages and charts",
    "No programming required",
  ],
  publishedAt: "2026-02-23T00:00:00.000Z",
  featured: false,
  modules: [
    {
      title: "What Machine Learning Is",
      description: "Learn the core idea and the vocabulary used throughout the field.",
      lessons: [
        {
          title: "Rules versus learning from examples",
          summary: "Two different ways to get a computer to make decisions.",
          contentType: "reading",
          estimatedMinutes: 8,
          content: [
            {
              type: "paragraph",
              text: "In traditional programming, a person writes the rules. In machine learning, a person supplies many examples and an algorithm finds patterns that map inputs to outputs. This helps most when the rules are too complicated to write down by hand.",
            },
            {
              type: "callout",
              text: "A model is only as good as the examples it learned from.",
            },
          ],
        },
        {
          title: "Features and labels",
          summary: "What goes into a model and what it tries to predict.",
          contentType: "reading",
          estimatedMinutes: 10,
          content: [
            {
              type: "paragraph",
              text: "Features are the pieces of information given to a model, such as a home's size and location. The label is the answer you want it to predict, such as the sale price. Choosing good features is a large part of the work.",
            },
            {
              type: "list",
              items: [
                "Features: the inputs",
                "Label: the known answer in training examples",
                "Prediction: the model's answer for new inputs",
              ],
            },
          ],
        },
      ],
    },
    {
      title: "Training and Evaluating",
      description: "See how models are built and how we find out whether they work.",
      lessons: [
        {
          title: "Training and test data",
          summary: "Why you must test on examples the model has never seen.",
          contentType: "reading",
          estimatedMinutes: 12,
          content: [
            {
              type: "paragraph",
              text: "Data is usually split into a training set, which the model learns from, and a test set, which is held back. Scoring on the test set estimates how the model will behave on new data, which is what actually matters.",
            },
            {
              type: "callout",
              text: "A model graded on its own training examples is like a student graded on questions they have already seen.",
            },
          ],
        },
        {
          title: "Overfitting and underfitting",
          summary: "When a model memorizes too much or learns too little.",
          contentType: "reading",
          estimatedMinutes: 12,
          content: [
            {
              type: "paragraph",
              text: "An overfit model matches its training data very closely, including noise, and performs worse on new data. An underfit model is too simple to capture the real pattern at all. The goal is a model that generalizes.",
            },
            {
              type: "list",
              items: [
                "Overfitting: great on training data, weak on test data",
                "Underfitting: weak on both",
                "Generalizing: similar performance on training and test data",
              ],
            },
          ],
        },
        {
          title: "Practice: spot the data leak",
          summary: "Find information a model should never have had access to.",
          contentType: "exercise",
          estimatedMinutes: 20,
          content: [
            {
              type: "paragraph",
              text: "Data leakage happens when a model gets information during training that it would not have at prediction time, or when test examples influence training. Review three short scenarios and decide, for each, whether leakage occurred and why.",
            },
            {
              type: "list",
              items: [
                "A feature that is only known after the outcome happens",
                "Test examples copied into the training set",
                "Duplicate rows split across training and test data",
              ],
            },
          ],
        },
      ],
    },
    {
      title: "Using Models Responsibly",
      description: "Look beyond a single score to judge whether a model is trustworthy.",
      lessons: [
        {
          title: "Bias in data",
          summary: "How an unrepresentative dataset produces unfair models.",
          contentType: "reading",
          estimatedMinutes: 10,
          content: [
            {
              type: "paragraph",
              text: "Models reflect the data they were trained on. If some groups are missing or underrepresented, the model may work well for some people and poorly for others, even when nobody intended that.",
            },
            {
              type: "callout",
              text: "Ask who is in the data, who is missing, and who is affected by the predictions.",
            },
          ],
        },
        {
          title: "Accuracy and its limits",
          summary: "Why one headline number can hide a weak model.",
          contentType: "reading",
          estimatedMinutes: 10,
          content: [
            {
              type: "paragraph",
              text: "If only 1 in 100 transactions is fraudulent, a model that always predicts not fraud is 99 percent accurate and completely useless. When outcomes are rare, you need to look at which kinds of mistakes the model makes, not only how many.",
            },
          ],
        },
        {
          title: "Project: evaluate a proposed model",
          summary: "Review a model proposal and write a short, critical assessment.",
          contentType: "project",
          estimatedMinutes: 30,
          content: [
            {
              type: "paragraph",
              text: "Imagine a team proposes a model to predict which students need extra support. Write a one-page review covering the data used, how it was tested, possible leakage, who could be harmed by mistakes, and what you would ask before approving it.",
            },
            {
              type: "list",
              items: [
                "Describe the data and what is missing",
                "Explain how the model should be tested",
                "List risks and who bears them",
                "End with questions you would ask the team",
              ],
            },
          ],
        },
      ],
    },
  ],
};
