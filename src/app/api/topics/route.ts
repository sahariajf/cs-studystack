import type { NextRequest } from "next/server";
import { ok } from "@/lib/api-response";
import { suggestTopicSchema } from "@/lib/validation/category";
import { authorizeApi } from "@/server/auth/session";
import { handleRouteError } from "@/server/handle-error";
import { categoryService } from "@/server/services/category.service";

/** POST /api/topics  body: { name, categoryId } — suggest a topic; an admin approves it (logged in). */
export async function POST(req: NextRequest) {
  const { user, response } = await authorizeApi();
  if (!user) return response;
  try {
    const input = suggestTopicSchema.parse(await req.json());
    return ok(await categoryService.suggestTopic(input, user), 201);
  } catch (error) {
    return handleRouteError(error);
  }
}
