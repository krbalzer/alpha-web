import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** Team hero metrics can be counted live from the site ("Count from" + "since"). */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE TYPE "public"."enum_team_metrics_count" AS ENUM('releases', 'rebrands', 'partners', 'msm', 'issues');
  ALTER TABLE "team_metrics" ADD COLUMN "count" "enum_team_metrics_count";
  ALTER TABLE "team_metrics" ADD COLUMN "since" timestamp(3) with time zone;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "team_metrics" DROP COLUMN IF EXISTS "count";
  ALTER TABLE "team_metrics" DROP COLUMN IF EXISTS "since";
  DROP TYPE IF EXISTS "public"."enum_team_metrics_count";`)
}
