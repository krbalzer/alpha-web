import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** Founders: "In action" carousel (photo + caption), same shape as brands_inside. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE TABLE IF NOT EXISTS "founders_action" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer NOT NULL,
  	"caption" varchar
  );
  ALTER TABLE "founders_action" ADD CONSTRAINT "founders_action_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "founders_action" ADD CONSTRAINT "founders_action_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."founders"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX IF NOT EXISTS "founders_action_order_idx" ON "founders_action" USING btree ("_order");
  CREATE INDEX IF NOT EXISTS "founders_action_parent_id_idx" ON "founders_action" USING btree ("_parent_id");
  CREATE INDEX IF NOT EXISTS "founders_action_image_idx" ON "founders_action" USING btree ("image_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`DROP TABLE IF EXISTS "founders_action" CASCADE;`)
}
