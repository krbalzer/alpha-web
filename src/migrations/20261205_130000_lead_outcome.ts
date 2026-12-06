import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** Lead journey: notes and concerns along the way, the outcome, where it ended, the guide's debrief, optional exit questions. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE TYPE "public"."enum_leads_outcome" AS ENUM('active', 'hold', 'withdrew', 'passed', 'closed');
  CREATE TYPE "public"."enum_leads_ended_by" AS ENUM('them', 'us', 'both');
  ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "journey_notes" varchar;
  ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "signals" jsonb;
  ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "outcome" "enum_leads_outcome" DEFAULT 'active';
  ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "ended_stage" varchar;
  ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "ended_by" "enum_leads_ended_by";
  ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "outcome_reason" varchar;
  ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "would_change" varchar;
  ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "could_better" boolean DEFAULT false;
  ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "ask_feedback" boolean DEFAULT false;
  ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "exit" jsonb;
  ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "exit_mail_at" timestamp(3) with time zone;
  ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "exit_at" timestamp(3) with time zone;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "leads" DROP COLUMN IF EXISTS "journey_notes";
  ALTER TABLE "leads" DROP COLUMN IF EXISTS "signals";
  ALTER TABLE "leads" DROP COLUMN IF EXISTS "outcome";
  ALTER TABLE "leads" DROP COLUMN IF EXISTS "ended_stage";
  ALTER TABLE "leads" DROP COLUMN IF EXISTS "ended_by";
  ALTER TABLE "leads" DROP COLUMN IF EXISTS "outcome_reason";
  ALTER TABLE "leads" DROP COLUMN IF EXISTS "would_change";
  ALTER TABLE "leads" DROP COLUMN IF EXISTS "could_better";
  ALTER TABLE "leads" DROP COLUMN IF EXISTS "ask_feedback";
  ALTER TABLE "leads" DROP COLUMN IF EXISTS "exit";
  ALTER TABLE "leads" DROP COLUMN IF EXISTS "exit_mail_at";
  ALTER TABLE "leads" DROP COLUMN IF EXISTS "exit_at";
  DROP TYPE IF EXISTS "public"."enum_leads_outcome";
  DROP TYPE IF EXISTS "public"."enum_leads_ended_by";`)
}
