import "server-only";
import { AppError } from "@/server/errors";
import { categoryDao, type CategoryDao } from "@/server/dao/category.dao";
import type { PublicUser } from "@/server/dao/user.dao";
import type { SuggestTopicInput } from "@/lib/validation/category";

/** Rules for the category / topic taxonomy. */
export class CategoryService {
  constructor(private readonly categories: CategoryDao) {}

  /** All categories with the number of approved resources (home page, filters, submit form). */
  listWithCounts() {
    return this.categories.listWithApprovedCounts();
  }

  /** Approved topics of one category, for the topic dropdowns. */
  async approvedTopicsBySlug(slug: string) {
    const category = await this.categories.findBySlug(slug);
    if (!category) throw new AppError("Category not found.", 404);
    return this.categories.listApprovedTopics(category.id);
  }

  approvedTopics(categoryId: number) {
    return this.categories.listApprovedTopics(categoryId);
  }

  /** A logged-in user suggests a topic. It stays hidden until an admin approves it. */
  async suggestTopic(input: SuggestTopicInput, user: PublicUser) {
    const category = await this.categories.findById(input.categoryId);
    if (!category) throw new AppError("Choose a category from the list.", 400);
    if (await this.categories.topicNameTaken(category.id, input.name)) {
      throw new AppError("This topic already exists or is already waiting for approval.", 409);
    }
    return this.categories.createTopic({
      name: input.name,
      categoryId: category.id,
      isApproved: false,
      suggestedById: user.id,
    });
  }
}

export const categoryService = new CategoryService(categoryDao);
