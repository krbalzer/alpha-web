import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** Screening web leads: existing leads count as approved; new partner inquiries arrive as web leads. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  DO $$ BEGIN CREATE TYPE "public"."enum_leads_screen" AS ENUM('web', 'approved', 'passed'); EXCEPTION WHEN duplicate_object THEN null; END $$;
  ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "screen" "enum_leads_screen" DEFAULT 'approved';
  ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "screened_by" varchar;
  ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "screened_at" timestamp(3) with time zone;
  ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "pass_mail_at" timestamp(3) with time zone;
  ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "pass_mail_sent_at" timestamp(3) with time zone;
  ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "pass_mail_error" varchar;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "leads" DROP COLUMN IF EXISTS "screen";
  ALTER TABLE "leads" DROP COLUMN IF EXISTS "screened_by";
  ALTER TABLE "leads" DROP COLUMN IF EXISTS "screened_at";
  ALTER TABLE "leads" DROP COLUMN IF EXISTS "pass_mail_at";
  ALTER TABLE "leads" DROP COLUMN IF EXISTS "pass_mail_sent_at";
  ALTER TABLE "leads" DROP COLUMN IF EXISTS "pass_mail_error";
  DROP TYPE IF EXISTS "public"."enum_leads_screen";`)
}
