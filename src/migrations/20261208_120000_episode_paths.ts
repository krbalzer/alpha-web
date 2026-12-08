import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** Episodes: "Start with a path" tags, and the transcript audit's timestamp and backup of the tags it replaced. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE TYPE "public"."enum_episodes_paths" AS ENUM('ownership', 'front-desk', 'partnering', 'marketing');
  CREATE TABLE "episodes_paths" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_episodes_paths",
  	"id" serial PRIMARY KEY NOT NULL
  );
  ALTER TABLE "episodes" ADD COLUMN "retagged_at" timestamp(3) with time zone;
  ALTER TABLE "episodes" ADD COLUMN "tags_before" jsonb;
  ALTER TABLE "episodes_paths" ADD CONSTRAINT "episodes_paths_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."episodes"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "episodes_paths_order_idx" ON "episodes_paths" USING btree ("order");
  CREATE INDEX "episodes_paths_parent_idx" ON "episodes_paths" USING btree ("parent_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  DROP TABLE IF EXISTS "episodes_paths" CASCADE;
  ALTER TABLE "episodes" DROP COLUMN IF EXISTS "retagged_at";
  ALTER TABLE "episodes" DROP COLUMN IF EXISTS "tags_before";
  DROP TYPE IF EXISTS "public"."enum_episodes_paths";`)
}
