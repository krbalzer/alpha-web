import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** Resources: the old site's Goodies, ported (category, card label, link, value, order, featured). */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  DO $$ BEGIN CREATE TYPE "public"."enum_resources_category" AS ENUM('M&A', 'Marketing', 'Growth', 'Operations'); EXCEPTION WHEN duplicate_object THEN null; END $$;
  ALTER TABLE "resources" ADD COLUMN IF NOT EXISTS "category" "enum_resources_category";
  ALTER TABLE "resources" ADD COLUMN IF NOT EXISTS "kind" varchar;
  ALTER TABLE "resources" ADD COLUMN IF NOT EXISTS "link" varchar;
  ALTER TABLE "resources" ADD COLUMN IF NOT EXISTS "value" varchar;
  ALTER TABLE "resources" ADD COLUMN IF NOT EXISTS "order" numeric;
  ALTER TABLE "resources" ADD COLUMN IF NOT EXISTS "featured" boolean DEFAULT false;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "resources" DROP COLUMN IF EXISTS "category";
  ALTER TABLE "resources" DROP COLUMN IF EXISTS "kind";
  ALTER TABLE "resources" DROP COLUMN IF EXISTS "link";
  ALTER TABLE "resources" DROP COLUMN IF EXISTS "value";
  ALTER TABLE "resources" DROP COLUMN IF EXISTS "order";
  ALTER TABLE "resources" DROP COLUMN IF EXISTS "featured";
  DROP TYPE IF EXISTS "public"."enum_resources_category";`)
}
