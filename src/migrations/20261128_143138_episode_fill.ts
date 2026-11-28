import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "shows" ADD COLUMN "drive_transcripts" varchar;
  ALTER TABLE "shows" ADD COLUMN "drive_guests" varchar;
  ALTER TABLE "episodes" ADD COLUMN "article" jsonb;
  ALTER TABLE "episodes" ADD COLUMN "enriched_at" timestamp(3) with time zone;
  ALTER TABLE "episodes" ADD COLUMN "enrich_note" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "shows" DROP COLUMN "drive_transcripts";
  ALTER TABLE "shows" DROP COLUMN "drive_guests";
  ALTER TABLE "episodes" DROP COLUMN "article";
  ALTER TABLE "episodes" DROP COLUMN "enriched_at";
  ALTER TABLE "episodes" DROP COLUMN "enrich_note";`)
}
