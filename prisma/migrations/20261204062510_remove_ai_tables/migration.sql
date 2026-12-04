/*
  Warnings:

  - You are about to drop the `ai_usage` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `roadmaps` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `video_notes` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "ai_usage" DROP CONSTRAINT "ai_usage_user_id_fkey";

-- DropForeignKey
ALTER TABLE "video_notes" DROP CONSTRAINT "video_notes_user_id_fkey";

-- DropTable
DROP TABLE "ai_usage";

-- DropTable
DROP TABLE "roadmaps";

-- DropTable
DROP TABLE "video_notes";
