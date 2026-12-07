import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** Founder "On the record": a dated list of credentials, stages and press. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE TABLE "founders_record" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"year" varchar,
  	"kind" varchar,
  	"title" varchar NOT NULL,
  	"org" varchar
  );
  ALTER TABLE "founders_record" ADD CONSTRAINT "founders_record_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."founders"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "founders_record_order_idx" ON "founders_record" USING btree ("_order");
  CREATE INDEX "founders_record_parent_id_idx" ON "founders_record" USING btree ("_parent_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`DROP TABLE IF EXISTS "founders_record" CASCADE;`)
}
