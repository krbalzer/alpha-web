import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** Team: an optional 2:3 portrait for the profile hero. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "team" ADD COLUMN IF NOT EXISTS "portrait_id" integer;
  DO $$ BEGIN ALTER TABLE "team" ADD CONSTRAINT "team_portrait_id_media_id_fk" FOREIGN KEY ("portrait_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN null; END $$;
  CREATE INDEX IF NOT EXISTS "team_portrait_idx" ON "team" USING btree ("portrait_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  DROP INDEX IF EXISTS "team_portrait_idx";
  ALTER TABLE "team" DROP CONSTRAINT IF EXISTS "team_portrait_id_media_id_fk";
  ALTER TABLE "team" DROP COLUMN IF EXISTS "portrait_id";`)
}
