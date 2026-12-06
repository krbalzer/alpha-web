import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** Site review before launch: reviewers (private links) and the notes they leave on the site. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE TYPE "public"."enum_review_notes_kind" AS ENUM('wording', 'fact', 'missing', 'remove', 'design', 'general', 'approve');
  CREATE TYPE "public"."enum_review_notes_device" AS ENUM('desktop', 'phone');
  CREATE TYPE "public"."enum_review_notes_status" AS ENUM('new', 'accepted', 'conflict', 'done', 'declined');
  CREATE TABLE "reviewers" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"department_id" integer,
  	"pages" varchar,
  	"everything" boolean DEFAULT false,
  	"active" boolean DEFAULT true,
  	"token" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  CREATE TABLE "review_notes" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"reviewer_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"kind" "enum_review_notes_kind" DEFAULT 'wording' NOT NULL,
  	"device" "enum_review_notes_device" DEFAULT 'desktop',
  	"quote" varchar,
  	"note" varchar,
  	"suggestion" varchar,
  	"selector" varchar,
  	"status" "enum_review_notes_status" DEFAULT 'new' NOT NULL,
  	"response" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "reviewers_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "review_notes_id" integer;
  ALTER TABLE "reviewers" ADD CONSTRAINT "reviewers_department_id_departments_id_fk" FOREIGN KEY ("department_id") REFERENCES "public"."departments"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "review_notes" ADD CONSTRAINT "review_notes_reviewer_id_reviewers_id_fk" FOREIGN KEY ("reviewer_id") REFERENCES "public"."reviewers"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "reviewers_department_idx" ON "reviewers" USING btree ("department_id");
  CREATE UNIQUE INDEX "reviewers_token_idx" ON "reviewers" USING btree ("token");
  CREATE INDEX "reviewers_updated_at_idx" ON "reviewers" USING btree ("updated_at");
  CREATE INDEX "reviewers_created_at_idx" ON "reviewers" USING btree ("created_at");
  CREATE INDEX "review_notes_reviewer_idx" ON "review_notes" USING btree ("reviewer_id");
  CREATE INDEX "review_notes_path_idx" ON "review_notes" USING btree ("path");
  CREATE INDEX "review_notes_updated_at_idx" ON "review_notes" USING btree ("updated_at");
  CREATE INDEX "review_notes_created_at_idx" ON "review_notes" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_reviewers_fk" FOREIGN KEY ("reviewers_id") REFERENCES "public"."reviewers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_review_notes_fk" FOREIGN KEY ("review_notes_id") REFERENCES "public"."review_notes"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_reviewers_id_idx" ON "payload_locked_documents_rels" USING btree ("reviewers_id");
  CREATE INDEX "payload_locked_documents_rels_review_notes_id_idx" ON "payload_locked_documents_rels" USING btree ("review_notes_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_reviewers_fk";
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_review_notes_fk";
  DROP INDEX "payload_locked_documents_rels_reviewers_id_idx";
  DROP INDEX "payload_locked_documents_rels_review_notes_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "reviewers_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "review_notes_id";
  DROP TABLE "review_notes" CASCADE;
  DROP TABLE "reviewers" CASCADE;
  DROP TYPE "public"."enum_review_notes_kind";
  DROP TYPE "public"."enum_review_notes_device";
  DROP TYPE "public"."enum_review_notes_status";`)
}
