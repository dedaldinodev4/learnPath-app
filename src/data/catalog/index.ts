import { createCatalogIndex, type Catalog } from "@/domain/catalog";
import type { Category } from "@/domain/types";
import { buildCourse, buildPath } from "./build";
import { dataLiteracy } from "./courses/data-literacy";
import { machineLearningConcepts } from "./courses/machine-learning-concepts";
import { productiveLearningHabits } from "./courses/productive-learning-habits";
import { projectPlanningEssentials } from "./courses/project-planning-essentials";
import { typescriptEssentials } from "./courses/typescript-essentials";
import { visualDesignBasics } from "./courses/visual-design-basics";
import { webFoundations } from "./courses/web-foundations";
import { pathSpecs } from "./paths";

export const categories: readonly Category[] = [
  { id: "software-development", name: "Software Development" },
  { id: "data-ai", name: "Data & AI" },
  { id: "design", name: "Design" },
  { id: "business", name: "Business" },
  { id: "productivity", name: "Productivity" },
];

const builtCourses = [
  webFoundations,
  typescriptEssentials,
  dataLiteracy,
  machineLearningConcepts,
  visualDesignBasics,
  projectPlanningEssentials,
  productiveLearningHabits,
].map(buildCourse);

const courses = builtCourses.map((built) => built.course);
const builtPaths = pathSpecs.map((spec) => buildPath(spec, courses));

export const catalog: Catalog = {
  categories,
  courses,
  modules: builtCourses.flatMap((built) => built.modules),
  lessons: builtCourses.flatMap((built) => built.lessons),
  paths: builtPaths.map((built) => built.path),
  stages: builtPaths.flatMap((built) => built.stages),
};

export const catalogIndex = createCatalogIndex(catalog);
