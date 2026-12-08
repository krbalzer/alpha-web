import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** Profile invites: the department head's answers about the person (woven into their bio). */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "profile_invites" ADD COLUMN IF NOT EXISTS "lead_name" varchar;
    ALTER TABLE "profile_invites" ADD COLUMN IF NOT EXISTS "lead_slack" varchar;
    ALTER TABLE "profile_invites" ADD COLUMN IF NOT EXISTS "lead_token" varchar;
    ALTER TABLE "profile_invites" ADD COLUMN IF NOT EXISTS "lead_sent_at" timestamp(3) with time zone;
    ALTER TABLE "profile_invites" ADD COLUMN IF NOT EXISTS "lead_at" timestamp(3) with time zone;
    ALTER TABLE "profile_invites" ADD COLUMN IF NOT EXISTS "lead_unseen" varchar;
    ALTER TABLE "profile_invites" ADD COLUMN IF NOT EXISTS "lead_best" varchar;
    ALTER TABLE "profile_invites" ADD COLUMN IF NOT EXISTS "lead_moment" varchar;
    CREATE UNIQUE INDEX IF NOT EXISTS "profile_invites_lead_token_idx" ON "profile_invites" USING btree ("lead_token");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP INDEX IF EXISTS "profile_invites_lead_token_idx";
    ALTER TABLE "profile_invites" DROP COLUMN IF EXISTS "lead_name", DROP COLUMN IF EXISTS "lead_slack", DROP COLUMN IF EXISTS "lead_token",
      DROP COLUMN IF EXISTS "lead_sent_at", DROP COLUMN IF EXISTS "lead_at", DROP COLUMN IF EXISTS "lead_unseen", DROP COLUMN IF EXISTS "lead_best", DROP COLUMN IF EXISTS "lead_moment";
  `)
}
