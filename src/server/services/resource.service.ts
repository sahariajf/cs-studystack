import "server-only";
import { AppError } from "@/server/errors";
import { resourceDao, type ResourceDao } from "@/server/dao/resource.dao";
import { categoryDao, type CategoryDao } from "@/server/dao/category.dao";
import type { PublicUser } from "@/server/dao/user.dao";
import type { CreateResourceInput, ListResourcesQuery } from "@/lib/validation/resource";
import type {
  MySubmission,
  ResourceCardData,
  ResourceDetail,
  ResourcePage,
  SearchSuggestions,
} from "@/types/resource";
import { uuidParamSchema } from "@/lib/validation/review";
import { normalizeUrl } from "@/lib/url";

export const RESOURCES_PAGE_SIZE = 12;

/** Rules for the public resource library (listing and sharing links). */
export class ResourceService {
  constructor(
    private readonly resources: ResourceDao,
    private readonly categories: CategoryDao,
  ) {}

  /** Only APPROVED resources are ever listed to the public. */
  async listApproved(query: ListResourcesQuery): Promise<ResourcePage> {
    const { items, total } = await this.resources.listApproved({
      q: query.q || undefined,
      categorySlug: query.category,
      topicId: query.topic,
      difficulty: query.difficulty,
      format: query.format,
      sort: query.sort,
      page: query.page,
      pageSize: RESOURCES_PAGE_SIZE,
    });
    return {
      items,
      total,
      page: query.page,
      pageCount: Math.max(1, Math.ceil(total / RESOURCES_PAGE_SIZE)),
    };
  }

  latest(n: number): Promise<ResourceCardData[]> {
    return this.resources.latestApproved(n);
  }

  /** Best rated first; resources without any rating are left out. */
  topRated(n: number): Promise<ResourceCardData[]> {
    return this.resources.topRatedApproved(n);
  }

  /** Up to 6 resources and 3 categories whose name contains the text. Under 2 letters gives nothing. */
  async suggest(q: string): Promise<SearchSuggestions> {
    if (q.length < 2) return { resources: [], categories: [] };
    const needle = q.toLowerCase();
    const [resources, categories] = await Promise.all([
      this.resources.suggestApproved(q, 6),
      this.categories.listWithApprovedCounts(),
    ]);
    return {
      resources,
      categories: categories
        .filter((c) => c.name.toLowerCase().includes(needle))
        .slice(0, 3)
        .map(({ name, slug, resourceCount }) => ({ name, slug, resourceCount })),
    };
  }

  /**
   * One resource for the details page. Everyone sees APPROVED ones; the submitter and admins
   * also see their non-approved ones. Anyone else gets 404, so hidden links cannot be probed.
   */
  async getDetail(id: string, viewer: PublicUser | null): Promise<ResourceDetail> {
    if (!uuidParamSchema.safeParse(id).success) throw new AppError("Resource not found.", 404);
    const resource = await this.resources.findDetail(id);
    if (!resource) throw new AppError("Resource not found.", 404);
    const canSee =
      resource.status === "APPROVED" ||
      viewer?.role === "ADMIN" ||
      (viewer !== null && resource.submitter?.id === viewer.id);
    if (!canSee) throw new AppError("Resource not found.", 404);
    return { ...resource, ratingDistribution: await this.resources.ratingDistribution(id) };
  }

  /** My submissions in every status (dashboard "My submissions" tab). */
  listMine(userId: string): Promise<MySubmission[]> {
    return this.resources.listBySubmitter(userId);
  }

  /** True when a PENDING or APPROVED resource already has this link (after normalising both). */
  async isDuplicateUrl(url: string) {
    const normalized = normalizeUrl(url);
    if (!normalized) return false;
    const origin = new URL(normalized).origin;
    const candidates = await this.resources.findActiveUrlsByOrigin(origin);
    return candidates.some((r) => normalizeUrl(r.url) === normalized);
  }

  /** A student shares a link. It waits as PENDING until an admin checks it. */
  async create(input: CreateResourceInput, user: PublicUser): Promise<ResourceCardData> {
    const url = normalizeUrl(input.url);
    if (!url) throw new AppError("Enter a full link that starts with http:// or https://.", 400);

    const category = await this.categories.findById(input.categoryId);
    if (!category) throw new AppError("Choose a category from the list.", 400);

    if (input.topicId) {
      const topic = await this.categories.findTopic(input.topicId);
      if (!topic || topic.categoryId !== category.id || !topic.isApproved) {
        throw new AppError("Choose a topic that belongs to this category.", 400);
      }
    }

    if (await this.isDuplicateUrl(url)) throw new AppError("This link has already been shared.", 409);

    return this.resources.create({
      title: input.title,
      url,
      summary: input.summary ?? null,
      difficulty: input.difficulty,
      format: input.format,
      categoryId: category.id,
      topicId: input.topicId ?? null,
      submitterId: user.id,
    });
  }
}

export const resourceService = new ResourceService(resourceDao, categoryDao);
