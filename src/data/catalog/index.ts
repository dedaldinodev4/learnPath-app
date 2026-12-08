import { createCatalogIndex, type Catalog } from "@/domain/catalog";
import type { Category } from "@/domain/types";
import { buildCourse } from "./build";

import { dataLiteracy } from "./courses/data-literacy";
import { typescriptEssentials } from "./courses/typescript-essentials";
import { webFoundations } from "./courses/web-foundations";

export const categories: readonly Category[] = [
  { id: "software-development", name: "Software Development" },
  { id: "data-ai", name: "Data & AI" },
  { id: "design", name: "Design" },
  { id: "business", name: "Business" },
  { id: "productivity", name: "Productivity" },
];

const builtCourses = [webFoundations, typescriptEssentials, dataLiteracy].map(
  buildCourse,
);

export const catalog: Catalog = {
  categories,
  courses: builtCourses.map((built) => built.course),
  modules: builtCourses.flatMap((built) => built.modules),
  lessons: builtCourses.flatMap((built) => built.lessons),
  paths: [],
  stages: [],
};

export const catalogIndex = createCatalogIndex(catalog);
