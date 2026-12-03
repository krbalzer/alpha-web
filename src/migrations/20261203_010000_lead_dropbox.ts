import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** Leads link to their Dropbox folder (by ID, so stage moves don't break it); lead files record where the site added them. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "dropbox_folder" varchar;
  ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "dropbox_folder_id" varchar;
  ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "dropbox_folder_path" varchar;
  ALTER TABLE "lead_files" ADD COLUMN IF NOT EXISTS "dropbox" varchar;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "leads" DROP COLUMN IF EXISTS "dropbox_folder";
  ALTER TABLE "leads" DROP COLUMN IF EXISTS "dropbox_folder_id";
  ALTER TABLE "leads" DROP COLUMN IF EXISTS "dropbox_folder_path";
  ALTER TABLE "lead_files" DROP COLUMN IF EXISTS "dropbox";`)
}
