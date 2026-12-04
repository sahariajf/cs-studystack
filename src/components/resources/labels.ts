import type { Difficulty, ResourceFormat } from "@/generated/prisma/enums";

/** Human labels for the enums, in the order they should appear in filters and forms. */
export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  BEGINNER: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
  EXPERT: "Expert",
};

export const FORMAT_LABEL: Record<ResourceFormat, string> = {
  VIDEO: "Video",
  ARTICLE: "Article",
  BOOK: "Book",
  TOOL: "Tool",
  COURSE_LINK: "Course",
  OTHER: "Other",
};

export const DIFFICULTIES = Object.keys(DIFFICULTY_LABEL) as Difficulty[];
export const FORMATS = Object.keys(FORMAT_LABEL) as ResourceFormat[];
