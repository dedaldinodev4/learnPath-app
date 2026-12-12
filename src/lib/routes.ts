/** One place for URLs that several components build, so they cannot drift apart. */
export const routes = {
  course: (courseSlug: string) => `/courses/${courseSlug}`,
  lesson: (courseSlug: string, lessonId: string) => `/learn/${courseSlug}/${lessonId}`,
};
