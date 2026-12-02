import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** Resources: who gets each one (open, email, qualified, portal), set for the ported Goodies; clickbait summary dropped. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  DO $$ BEGIN CREATE TYPE "public"."enum_resources_access" AS ENUM('open', 'email', 'qualified', 'portal'); EXCEPTION WHEN duplicate_object THEN null; END $$;
  ALTER TABLE "resources" ADD COLUMN IF NOT EXISTS "access" "enum_resources_access" DEFAULT 'email';
  UPDATE "resources" SET "access" = 'open' WHERE "slug" IN ('med-spa-scoreboard', '3-minute-consult');
  UPDATE "resources" SET "access" = 'qualified' WHERE "slug" IN ('the-ultimate-guide-to-selling-your-med-spa', 'the-ultimate-med-spa-m-a-checklist', 'the-5-biggest-mistakes-med-spa-owners-make-when-selling-their-medical-spa');
  UPDATE "resources" SET "access" = 'portal' WHERE "slug" IN ('med-spa-m-a-blueprint', 'med-spa-business-valuation', 'in-depth-p-l-opportunity-analysis');
  UPDATE "resources" SET "summary" = '' WHERE "slug" = 'youtube-ad-scripts' AND "summary" LIKE 'How to Make Patients Throw Money%';`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "resources" DROP COLUMN IF EXISTS "access";
  DROP TYPE IF EXISTS "public"."enum_resources_access";`)
}
