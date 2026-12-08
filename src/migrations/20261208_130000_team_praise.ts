import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** Team "What people say about them": verbatim lines from others, each tied to a team member or founder for the photo. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE TABLE "team_praise" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL,
  	"member_id" integer,
  	"founder_id" integer,
  	"name" varchar,
  	"role" varchar,
  	"source" varchar
  );
  ALTER TABLE "team_praise" ADD CONSTRAINT "team_praise_member_id_team_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."team"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "team_praise" ADD CONSTRAINT "team_praise_founder_id_founders_id_fk" FOREIGN KEY ("founder_id") REFERENCES "public"."founders"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "team_praise" ADD CONSTRAINT "team_praise_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."team"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "team_praise_order_idx" ON "team_praise" USING btree ("_order");
  CREATE INDEX "team_praise_parent_id_idx" ON "team_praise" USING btree ("_parent_id");
  CREATE INDEX "team_praise_member_idx" ON "team_praise" USING btree ("member_id");
  CREATE INDEX "team_praise_founder_idx" ON "team_praise" USING btree ("founder_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`DROP TABLE IF EXISTS "team_praise" CASCADE;`)
}
