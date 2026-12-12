import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** Founders: On the record rows can link out (article, book, event page). */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`ALTER TABLE "founders_record" ADD COLUMN IF NOT EXISTS "url" varchar;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`ALTER TABLE "founders_record" DROP COLUMN IF EXISTS "url";`)
}
