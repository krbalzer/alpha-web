import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** Team: "Where they fit" line, the person's own sentence on their stage. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`ALTER TABLE "team" ADD COLUMN IF NOT EXISTS "fit_line" varchar;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`ALTER TABLE "team" DROP COLUMN IF EXISTS "fit_line";`)
}
