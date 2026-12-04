import "server-only";
import { AppError } from "@/server/errors";
import { categoryDao, type CategoryDao } from "@/server/dao/category.dao";
import type { PublicUser } from "@/server/dao/user.dao";
import type { CategoryInput, SuggestTopicInput, UpdateTopicInput } from "@/lib/validation/category";
import { slugify } from "@/lib/url";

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

  // ---------------- Admin ----------------

  listForAdmin() {
    return this.categories.listForAdmin();
  }

  /** The slug always comes from the name, so it never needs typing and stays URL-safe. */
  private async checkedData(input: CategoryInput, excludeId?: number) {
    const slug = slugify(input.name);
    if (!slug) throw new AppError("Use some letters or numbers in the name.", 400);
    if (await this.categories.nameOrSlugTaken(input.name, slug, excludeId)) {
      throw new AppError("A category with this name already exists.", 409);
    }
    return { name: input.name, slug, description: input.description ?? null };
  }

  async createCategory(input: CategoryInput) {
    return this.categories.create(await this.checkedData(input));
  }

  async updateCategory(id: number, input: CategoryInput) {
    if (!(await this.categories.findById(id))) throw new AppError("Category not found.", 404);
    return this.categories.update(id, await this.checkedData(input, id));
  }

  /** Refused while any resource (even a pending one) still uses the category. */
  async deleteCategory(id: number) {
    if (!(await this.categories.findById(id))) throw new AppError("Category not found.", 404);
    if ((await this.categories.countResources(id)) > 0) {
      throw new AppError("Move or remove its resources first.", 409);
    }
    await this.categories.delete(id);
  }

  /** An admin adds a topic directly, so it is approved at once. */
  async addTopic(categoryId: number, name: string) {
    if (!(await this.categories.findById(categoryId))) throw new AppError("Category not found.", 404);
    if (await this.categories.topicNameTaken(categoryId, name)) {
      throw new AppError("This category already has a topic with that name.", 409);
    }
    return this.categories.createTopic({ name, categoryId, isApproved: true });
  }

  /** Rename a topic and/or approve a suggestion. Approving twice is harmless. */
  async updateTopic(id: number, input: UpdateTopicInput) {
    const topic = await this.categories.findTopic(id);
    if (!topic) throw new AppError("Topic not found.", 404);
    if (input.name !== undefined && (await this.categories.topicNameTaken(topic.categoryId, input.name, id))) {
      throw new AppError("This category already has a topic with that name.", 409);
    }
    return this.categories.updateTopic(id, input);
  }

  /** Resources that used the topic stay, just without a topic. */
  async deleteTopic(id: number) {
    if (!(await this.categories.findTopic(id))) throw new AppError("Topic not found.", 404);
    await this.categories.deleteTopic(id);
  }
}

export const categoryService = new CategoryService(categoryDao);
