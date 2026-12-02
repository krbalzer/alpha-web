import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** Team: the "Off the clock" yearbook card. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "team" ADD COLUMN IF NOT EXISTS "yearbook_photo_id" integer;
  ALTER TABLE "team" ADD COLUMN IF NOT EXISTS "yearbook_quote" varchar;
  ALTER TABLE "team" ADD COLUMN IF NOT EXISTS "yearbook_year" varchar;
  ALTER TABLE "team" ADD COLUMN IF NOT EXISTS "yearbook_hometown" varchar;
  ALTER TABLE "team" ADD COLUMN IF NOT EXISTS "yearbook_coffee" varchar;
  ALTER TABLE "team" ADD COLUMN IF NOT EXISTS "yearbook_animal" varchar;
  ALTER TABLE "team" ADD COLUMN IF NOT EXISTS "yearbook_hobbies" varchar;
  DO $$ BEGIN ALTER TABLE "team" ADD CONSTRAINT "team_yearbook_photo_id_media_id_fk" FOREIGN KEY ("yearbook_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN null; END $$;
  CREATE INDEX IF NOT EXISTS "team_yearbook_yearbook_photo_idx" ON "team" USING btree ("yearbook_photo_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  DROP INDEX IF EXISTS "team_yearbook_yearbook_photo_idx";
  ALTER TABLE "team" DROP CONSTRAINT IF EXISTS "team_yearbook_photo_id_media_id_fk";
  ALTER TABLE "team" DROP COLUMN IF EXISTS "yearbook_photo_id";
  ALTER TABLE "team" DROP COLUMN IF EXISTS "yearbook_quote";
  ALTER TABLE "team" DROP COLUMN IF EXISTS "yearbook_year";
  ALTER TABLE "team" DROP COLUMN IF EXISTS "yearbook_hometown";
  ALTER TABLE "team" DROP COLUMN IF EXISTS "yearbook_coffee";
  ALTER TABLE "team" DROP COLUMN IF EXISTS "yearbook_animal";
  ALTER TABLE "team" DROP COLUMN IF EXISTS "yearbook_hobbies";`)
}
