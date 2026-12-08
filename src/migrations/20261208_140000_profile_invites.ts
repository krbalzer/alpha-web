import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** Profile invites: a personal link a new team member uses to fill in their own (hidden) team profile. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE TYPE "public"."enum_profile_invites_status" AS ENUM('new', 'sent', 'opened', 'submitted', 'live');
  CREATE TABLE "profile_invites" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"title" varchar,
  	"department_id" integer,
  	"team_id" integer,
  	"token" varchar,
  	"slack_user" varchar,
  	"status" "enum_profile_invites_status" DEFAULT 'new',
  	"sent_at" timestamp(3) with time zone,
  	"opened_at" timestamp(3) with time zone,
  	"submitted_at" timestamp(3) with time zone,
  	"nudged_at" timestamp(3) with time zone,
  	"nudges" numeric DEFAULT 0,
  	"what" varchar,
  	"before" varchar,
  	"ask_for" varchar,
  	"class_of" varchar,
  	"yb_quote" varchar,
  	"hometown" varchar,
  	"coffee" varchar,
  	"animal" varchar,
  	"hobbies" varchar,
  	"yb_photo_id" integer,
  	"photo_id" integer,
  	"bio_draft" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "profile_invites_id" integer;
  ALTER TABLE "profile_invites" ADD CONSTRAINT "profile_invites_department_id_departments_id_fk" FOREIGN KEY ("department_id") REFERENCES "public"."departments"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "profile_invites" ADD CONSTRAINT "profile_invites_team_id_team_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."team"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "profile_invites" ADD CONSTRAINT "profile_invites_yb_photo_id_media_id_fk" FOREIGN KEY ("yb_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "profile_invites" ADD CONSTRAINT "profile_invites_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE UNIQUE INDEX "profile_invites_token_idx" ON "profile_invites" USING btree ("token");
  CREATE INDEX "profile_invites_department_idx" ON "profile_invites" USING btree ("department_id");
  CREATE INDEX "profile_invites_team_idx" ON "profile_invites" USING btree ("team_id");
  CREATE INDEX "profile_invites_yb_photo_idx" ON "profile_invites" USING btree ("yb_photo_id");
  CREATE INDEX "profile_invites_photo_idx" ON "profile_invites" USING btree ("photo_id");
  CREATE INDEX "profile_invites_updated_at_idx" ON "profile_invites" USING btree ("updated_at");
  CREATE INDEX "profile_invites_created_at_idx" ON "profile_invites" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_profile_invites_fk" FOREIGN KEY ("profile_invites_id") REFERENCES "public"."profile_invites"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_profile_invites_id_idx" ON "payload_locked_documents_rels" USING btree ("profile_invites_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_profile_invites_fk";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_profile_invites_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "profile_invites_id";
  DROP TABLE IF EXISTS "profile_invites" CASCADE;
  DROP TYPE IF EXISTS "public"."enum_profile_invites_status";`)
}
