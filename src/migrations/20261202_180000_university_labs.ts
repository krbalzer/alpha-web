import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** University: Front desk and Wellness Loops; the Labs SOP fields on training events; the Ops role. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TYPE "public"."enum_users_roles" ADD VALUE IF NOT EXISTS 'ops';
  DO $$ BEGIN CREATE TYPE "public"."enum_training_events_audience" AS ENUM('all', 'injectors', 'estheticians', 'managers', 'frontdesk'); EXCEPTION WHEN duplicate_object THEN null; END $$;
  ALTER TABLE "university" ADD COLUMN IF NOT EXISTS "members_front_desk" numeric;
  ALTER TABLE "university" ADD COLUMN IF NOT EXISTS "members_wellness" numeric;
  ALTER TABLE "training_events" ADD COLUMN IF NOT EXISTS "instructor" varchar;
  ALTER TABLE "training_events" ADD COLUMN IF NOT EXISTS "audience" "enum_training_events_audience" DEFAULT 'all';
  ALTER TABLE "training_events" ADD COLUMN IF NOT EXISTS "registration" varchar;
  ALTER TABLE "training_events" ADD COLUMN IF NOT EXISTS "approved_by" varchar;
  ALTER TABLE "training_events" ADD COLUMN IF NOT EXISTS "recap_attendance" numeric;
  ALTER TABLE "training_events" ADD COLUMN IF NOT EXISTS "recap_folder" varchar;
  ALTER TABLE "training_events" ADD COLUMN IF NOT EXISTS "recap_quote" varchar;
  ALTER TABLE "training_events" ADD COLUMN IF NOT EXISTS "recap_name" varchar;
  ALTER TABLE "training_events" ADD COLUMN IF NOT EXISTS "recap_role" varchar;
  ALTER TABLE "training_events" ADD COLUMN IF NOT EXISTS "recap_practice" varchar;
  ALTER TABLE "training_events" ADD COLUMN IF NOT EXISTS "recap_consent" boolean DEFAULT false;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "university" DROP COLUMN IF EXISTS "members_front_desk";
  ALTER TABLE "university" DROP COLUMN IF EXISTS "members_wellness";
  ALTER TABLE "training_events" DROP COLUMN IF EXISTS "instructor";
  ALTER TABLE "training_events" DROP COLUMN IF EXISTS "audience";
  ALTER TABLE "training_events" DROP COLUMN IF EXISTS "registration";
  ALTER TABLE "training_events" DROP COLUMN IF EXISTS "approved_by";
  ALTER TABLE "training_events" DROP COLUMN IF EXISTS "recap_attendance";
  ALTER TABLE "training_events" DROP COLUMN IF EXISTS "recap_folder";
  ALTER TABLE "training_events" DROP COLUMN IF EXISTS "recap_quote";
  ALTER TABLE "training_events" DROP COLUMN IF EXISTS "recap_name";
  ALTER TABLE "training_events" DROP COLUMN IF EXISTS "recap_role";
  ALTER TABLE "training_events" DROP COLUMN IF EXISTS "recap_practice";
  ALTER TABLE "training_events" DROP COLUMN IF EXISTS "recap_consent";
  DROP TYPE IF EXISTS "public"."enum_training_events_audience";`)
}
