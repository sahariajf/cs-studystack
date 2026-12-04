-- Users now give a plain display name instead of a unique username.
-- Rename (not drop + add) so existing accounts keep their value.
DROP INDEX "users_username_key";
ALTER TABLE "users" RENAME COLUMN "username" TO "name";
ALTER TABLE "users" ALTER COLUMN "name" TYPE VARCHAR(80);
