# LearnPath — Project Brief

## Product definition
**LearnPath** is a frontend-only personal learning platform (EdTech) for discovering courses, following learning paths, studying lessons, taking notes, and tracking progress.

- Scope: frontend-only portfolio MVP
- Visual direction: premium Dark SaaS
- Complexity: advanced
- Initial UI language: English
- Data: deterministic local mock data
- Persistence: versioned browser `localStorage`
- Core promise: **Make learning progress visible, structured, and actionable.**

Personas (hypotheses): independent learners, career switchers, and busy professionals.

## Goals
1. Build a coherent multi-page learning application.
2. Search, filter, sort, and inspect courses.
3. Enroll in demo courses with modules and lessons.
4. Study lessons, mark completion, and save personal notes.
5. Track learning activity, course/path progress, and weekly goals.
6. Persist learner state safely in the browser.
7. Demonstrate strong architecture, accessibility, responsive design, and testing.

## Out of scope
No backend, database, real authentication, multi-user support, cloud sync, payments, certificates, real video streaming, instructor/admin tools, chat, social feed, AI tutor, or external LMS integration. These are future ideas only; do not implement them without an explicit scope change.

## Routes and features

| Route | Purpose |
|---|---|
| `/dashboard` | Greeting, derived metrics, weekly activity, continue-learning card, active paths, recent activity, first-use state |
| `/explore` | Course catalog, search, category/difficulty/duration filters, sorting, result count, clear filters, empty state |
| `/courses/[courseSlug]` | Course overview, outcomes, prerequisites, fictional instructor, curriculum, enrollment, progress, start/continue |
| `/my-learning` | Enrolled courses, progress, active/completed views, last activity, continue action, empty state |
| `/paths` | Learning path catalog |
| `/paths/[pathSlug]` | Ordered stages/courses, estimated duration, level, derived progress, next step |
| `/learn/[courseSlug]/[lessonId]` | Lesson content, curriculum navigation, previous/next, completion, progress, personal notes |
| `/progress` | Weekly target, activity history, lessons completed, course breakdown, accessible charts |
| `/notes` | Search, edit, delete, and open source lesson for personal notes |
| `/settings` | Demo display name, weekly goal, confirmed local-data reset |

Root `/` should redirect to `/dashboard` or render a deliberate entry screen; choose and document one behavior.

### Core journeys
**Discover:** Explore → search/filter → course details → enroll → start lesson.  
**Study:** Dashboard → continue lesson → add note → complete lesson → next lesson.  
**Review:** Progress → inspect goal/activity → optionally adjust weekly target.  
**Persist:** Refresh → learner state restored → reset demo data with confirmation.

## Design direction: Dark SaaS
Premium, calm, focused, strong hierarchy, restrained accent, subtle borders, clear charts, consistent spacing. Avoid excessive gradients, glassmorphism, neon, pill overload, cluttered cards, decorative charts, and generic dashboard-template styling.

Starting tokens (centralize and refine):
- Background `#0B0F14`
- Main surface `#111821`
- Elevated surface `#17212B`
- Subtle surface `#1D2935`
- Primary text `#F3F6FA`
- Secondary text `#A5B1BE`
- Muted text `#748293`
- Border `#263342`
- Accent `#8B7CFF`; hover `#A095FF`
- Success `#39C98A`; warning `#F2B766`; danger `#F07178`

Use existing fonts if configured; otherwise Geist or Inter. Use a consistent 4px spacing scale, moderate 8–14px radii, subtle 150–220ms transitions, and respect `prefers-reduced-motion`.

Responsive checks: 360, 390, 768, 1024, 1440px. No horizontal overflow. Use semantic landmarks, logical heading order, keyboard-accessible controls, visible focus, sufficient contrast, form labels, and text summaries for charts. Never rely on color alone.

## Technology and architecture
Audit the repository before changing dependencies. Preserve installed versions and conventions.

Preferred options, only when justified:
- Next.js App Router, React, TypeScript strict
- Existing Tailwind CSS
- shadcn/ui or Radix primitives
- Lucide React
- Zod
- Zustand only for genuinely shared state
- Recharts or existing chart library
- Vitest, Testing Library, Playwright where appropriate

Server Components by default; Client Components only for interaction, browser APIs, and client state. Keep domain logic independent of UI. Search/filter/sort/progress/next-lesson calculations should be pure functions where practical. Do not access `window`, `document`, or `localStorage` during server rendering.

### State and persistence
- Static catalog/curriculum: typed deterministic mock data.
- Learner state: focused client-side state layer.
- Persistence: versioned `localStorage` adapter.
- Derived metrics: selectors/pure functions, not duplicated persisted values.

Persist only preferences, enrollments, lesson completion, last visited lesson, weekly goal, personal notes, and necessary activity history. Do not persist the static catalog.

Make initialization hydration-safe. Validate stored JSON; handle missing, malformed, outdated, or unavailable storage safely. Provide explicit migration/reset behavior and stable initial markup.

## Domain model
Use stable IDs and explicit types. Adapt naming to existing conventions.

- **Course:** id, slug, title, description, shortDescription, categoryId, difficulty, estimatedMinutes, coverImage, instructor, learningOutcomes, prerequisites, moduleIds, publishedAt, featured.
- **Module:** id, courseId, title, description, order, lessonIds.
- **Lesson:** id, courseId, moduleId, title, summary, contentType, estimatedMinutes, order, content/contentBlocks.
- **LearningPath:** id, slug, title, description, level, estimatedMinutes, stageIds.
- **LearningPathStage:** id, pathId, title, description, courseIds, order.
- **Enrollment:** courseId, enrolledAt.
- **LessonProgress:** lessonId, completedAt, lastVisitedAt.
- **LessonNote:** id, courseId, lessonId, content, createdAt, updatedAt.
- **LearnerPreferences:** displayName, weeklyGoalMinutes.
- **LearningActivity:** id, type, courseId, optional lessonId, occurredAt, optional durationMinutes.

Derive course/path progress from completed lessons and curriculum relationships. Avoid duplicated percentages.

## Demo content
Provide at least 6 courses, 3 learning paths, multiple modules per course, and enough lessons to exercise navigation. Suggested categories: Software Development, Data & AI, Design, Business, Productivity. Use fictional instructors and clearly demo-only content. Use stable local assets or designed fallbacks, never random image URLs. Validate all IDs and relationships. Include a useful seeded learner state and a clean/reset state. Do not fabricate real institutions, certifications, employers, or testimonials.

## Testing strategy
Unit tests: search/filter/sort, progress calculations, next incomplete lesson, path progress, weekly goal/date boundaries, persistence parsing/migration, notes CRUD, mock-data integrity.

Component/integration: filters and empty state, enrollment, lesson completion, notes editor, dashboard continue-learning.

E2E: discover/enroll; start lesson/save note/complete; verify progress; verify Dashboard/My Learning; refresh and restore state; reset safely.

Never claim checks passed without actual command output.

## Definition of done
- Acceptance criteria met; relevant loading/empty/error/success states handled.
- Responsive and keyboard behavior checked.
- Typecheck, lint, and relevant tests pass or blockers are reported.
- No unrelated rewrites or dead controls.
- Exact verification commands and manual checks supplied.

Portfolio delivery: README with setup, features, architecture, trade-offs, limitations, and verification; real screenshots; deployment only after local verification. Lighthouse goals (not claims): Performance 90+, Accessibility 95+, Best Practices 95+, SEO 90+ where relevant.

## Phased roadmap
### Phase 0 — Repository audit
Inspect file tree, package scripts, dependencies, framework config, aliases, styling, and tests. Report risks and minimal recommendations. Do not replace config or build features.

### Phase 1 — Design system and shell
Dark tokens, typography, app shell, sidebar, header, responsive navigation, reusable buttons/cards/badges/inputs/progress/skeletons/empty states, accessibility.

### Phase 2 — Domain and demo data
Entities, deterministic courses/modules/lessons/paths, relationship integrity, pure selectors and progress calculations, unit tests.

### Phase 3 — Dashboard and discovery
Derived dashboard, catalog, search/filters/sort/empty states, course details, enrollment, My Learning.

### Phase 4 — Paths and lesson player
Path listing/details, curriculum navigation, lesson player, previous/next, completion, last visited, derived progress.

### Phase 5 — Notes, progress, persistence
Versioned localStorage adapter, hydration-safe initialization, notes CRUD/search, progress, weekly goals, malformed/outdated storage handling, confirmed reset, tests.

### Phase 6 — Quality and portfolio delivery
Unit/integration/E2E tests, responsive/accessibility audit, lint/typecheck/tests/build, README, architecture notes, real screenshots, deployment preparation.

## First task
Start with Phase 0 only. Ask for project tree (excluding `node_modules`, `.next`, build output), `package.json`, `tsconfig.json`, `next.config.*`, Tailwind/PostCSS config, and test config. If no repository exists, provide minimal setup commands and wait for the generated structure. Do not generate the whole application in one response.
