// Prisma ORM 7 configuration (read by the Prisma CLI: generate, migrate, studio).
// Prisma 7 does not load .env by itself, so dotenv loads it here.
import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Direct (non-pooled) Neon connection: migrations need a direct connection.
    // The running app uses the pooled DATABASE_URL through @prisma/adapter-pg instead.
    url: env("DATABASE_URL_UNPOOLED"),
  },
});
