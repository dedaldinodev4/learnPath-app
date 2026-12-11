import type { CatalogIndex } from "./catalog";
import type { LearnerState } from "./learner";
import type { CourseId } from "./types";

export function isEnrolled(state: LearnerState, courseId: CourseId): boolean {
  return state.enrollments.some((enrollment) => enrollment.courseId === courseId);
}

/**
 * Enrolls the learner in a course and records the activity. Pure: returns a new state.
 * Returns the SAME state object when nothing changes (unknown course, or already
 * enrolled), so callers can cheaply detect a no-op.
 */
export function enrollInCourse(
  state: LearnerState,
  index: CatalogIndex,
  courseId: CourseId,
  now: Date,
): LearnerState {
  if (!index.courseById.has(courseId) || isEnrolled(state, courseId)) return state;

  const occurredAt = now.toISOString();
  return {
    ...state,
    enrollments: [...state.enrollments, { courseId, enrolledAt: occurredAt }],
    activity: [
      ...state.activity,
      // One enrollment per course, so the course ID makes this ID unique and stable.
      { id: `activity-enroll-${courseId}`, type: "enrolled", courseId, occurredAt },
    ],
  };
}
