import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** News chapters (stories that unfold: tuck-in, rebrand, launch event) and the Rebrand and Event categories. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TYPE "public"."enum_articles_category" ADD VALUE IF NOT EXISTS 'Rebrand';
  ALTER TYPE "public"."enum_articles_category" ADD VALUE IF NOT EXISTS 'Event';
  CREATE TABLE "articles_chapters" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"date" timestamp(3) with time zone NOT NULL,
  	"heading" varchar NOT NULL,
  	"body" varchar
  );
  ALTER TABLE "articles_rels" ADD COLUMN IF NOT EXISTS "media_id" integer;
  ALTER TABLE "articles_chapters" ADD CONSTRAINT "articles_chapters_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "articles_rels" ADD CONSTRAINT "articles_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "articles_chapters_order_idx" ON "articles_chapters" USING btree ("_order");
  CREATE INDEX "articles_chapters_parent_id_idx" ON "articles_chapters" USING btree ("_parent_id");
  CREATE INDEX "articles_rels_media_id_idx" ON "articles_rels" USING btree ("media_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "articles_rels" DROP CONSTRAINT IF EXISTS "articles_rels_media_fk";
  DROP INDEX IF EXISTS "articles_rels_media_id_idx";
  ALTER TABLE "articles_rels" DROP COLUMN IF EXISTS "media_id";
  DROP TABLE IF EXISTS "articles_chapters" CASCADE;`)
  // enum values stay (Postgres cannot drop enum values)
}
