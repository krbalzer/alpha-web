import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Profile invites, second pass: the first migration had already run when Slack sending was added, so its later
 * columns (slack_user, sent_at, nudges) and the 'new' status never reached the database. Invites nobody has sent
 * (status 'sent' was the old default) become 'new'.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "profile_invites" ADD COLUMN IF NOT EXISTS "slack_user" varchar;
  ALTER TABLE "profile_invites" ADD COLUMN IF NOT EXISTS "sent_at" timestamp(3) with time zone;
  ALTER TABLE "profile_invites" ADD COLUMN IF NOT EXISTS "nudges" numeric DEFAULT 0;
  ALTER TYPE "public"."enum_profile_invites_status" RENAME TO "enum_profile_invites_status_old";
  CREATE TYPE "public"."enum_profile_invites_status" AS ENUM('new', 'sent', 'opened', 'submitted', 'live');
  ALTER TABLE "profile_invites" ALTER COLUMN "status" DROP DEFAULT;
  ALTER TABLE "profile_invites" ALTER COLUMN "status" SET DATA TYPE "public"."enum_profile_invites_status" USING "status"::text::"public"."enum_profile_invites_status";
  ALTER TABLE "profile_invites" ALTER COLUMN "status" SET DEFAULT 'new';
  DROP TYPE "public"."enum_profile_invites_status_old";
  UPDATE "profile_invites" SET "status" = 'new' WHERE "status" = 'sent' AND "sent_at" IS NULL;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "profile_invites" DROP COLUMN IF EXISTS "slack_user";
  ALTER TABLE "profile_invites" DROP COLUMN IF EXISTS "sent_at";
  ALTER TABLE "profile_invites" DROP COLUMN IF EXISTS "nudges";`)
}
