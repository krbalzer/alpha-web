import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** News: stories in our voice with the official release attached, verbatim quotes with people, The Standard (monthly issue), subscribers. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TYPE "public"."enum_articles_category" ADD VALUE IF NOT EXISTS 'New partner';
  ALTER TYPE "public"."enum_articles_category" ADD VALUE IF NOT EXISTS 'Opening';
  ALTER TYPE "public"."enum_articles_category" ADD VALUE IF NOT EXISTS 'People';
  ALTER TYPE "public"."enum_articles_category" ADD VALUE IF NOT EXISTS 'University';
  ALTER TABLE "articles" ADD COLUMN IF NOT EXISTS "headline" varchar;
  ALTER TABLE "articles" ADD COLUMN IF NOT EXISTS "standfirst" varchar;
  ALTER TABLE "articles" ADD COLUMN IF NOT EXISTS "story" jsonb;
  ALTER TABLE "articles" ADD COLUMN IF NOT EXISTS "is_release" boolean DEFAULT true;
  ALTER TABLE "articles" ADD COLUMN IF NOT EXISTS "release_url" varchar;
  CREATE TABLE "articles_quotes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL,
  	"member_id" integer,
  	"founder_id" integer,
  	"name" varchar,
  	"role" varchar
  );
  CREATE TABLE "issues" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"number" numeric NOT NULL,
  	"month" timestamp(3) with time zone NOT NULL,
  	"title" varchar NOT NULL,
  	"note" varchar,
  	"sent_at" timestamp(3) with time zone,
  	"live" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  CREATE TABLE "issues_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"articles_id" integer
  );
  CREATE TABLE "subscribers" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"email" varchar NOT NULL,
  	"source" varchar,
  	"unsubscribed" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "issues_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "subscribers_id" integer;
  ALTER TABLE "articles_quotes" ADD CONSTRAINT "articles_quotes_member_id_team_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."team"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "articles_quotes" ADD CONSTRAINT "articles_quotes_founder_id_founders_id_fk" FOREIGN KEY ("founder_id") REFERENCES "public"."founders"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "articles_quotes" ADD CONSTRAINT "articles_quotes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "issues_rels" ADD CONSTRAINT "issues_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."issues"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "issues_rels" ADD CONSTRAINT "issues_rels_articles_fk" FOREIGN KEY ("articles_id") REFERENCES "public"."articles"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "articles_quotes_order_idx" ON "articles_quotes" USING btree ("_order");
  CREATE INDEX "articles_quotes_parent_id_idx" ON "articles_quotes" USING btree ("_parent_id");
  CREATE INDEX "articles_quotes_member_idx" ON "articles_quotes" USING btree ("member_id");
  CREATE INDEX "articles_quotes_founder_idx" ON "articles_quotes" USING btree ("founder_id");
  CREATE UNIQUE INDEX "issues_number_idx" ON "issues" USING btree ("number");
  CREATE INDEX "issues_updated_at_idx" ON "issues" USING btree ("updated_at");
  CREATE INDEX "issues_created_at_idx" ON "issues" USING btree ("created_at");
  CREATE INDEX "issues_rels_order_idx" ON "issues_rels" USING btree ("order");
  CREATE INDEX "issues_rels_parent_idx" ON "issues_rels" USING btree ("parent_id");
  CREATE INDEX "issues_rels_path_idx" ON "issues_rels" USING btree ("path");
  CREATE INDEX "issues_rels_articles_id_idx" ON "issues_rels" USING btree ("articles_id");
  CREATE UNIQUE INDEX "subscribers_email_idx" ON "subscribers" USING btree ("email");
  CREATE INDEX "subscribers_updated_at_idx" ON "subscribers" USING btree ("updated_at");
  CREATE INDEX "subscribers_created_at_idx" ON "subscribers" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_issues_fk" FOREIGN KEY ("issues_id") REFERENCES "public"."issues"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_subscribers_fk" FOREIGN KEY ("subscribers_id") REFERENCES "public"."subscribers"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_issues_id_idx" ON "payload_locked_documents_rels" USING btree ("issues_id");
  CREATE INDEX "payload_locked_documents_rels_subscribers_id_idx" ON "payload_locked_documents_rels" USING btree ("subscribers_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_issues_fk";
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_subscribers_fk";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_issues_id_idx";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_subscribers_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "issues_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "subscribers_id";
  DROP TABLE IF EXISTS "issues_rels" CASCADE;
  DROP TABLE IF EXISTS "issues" CASCADE;
  DROP TABLE IF EXISTS "subscribers" CASCADE;
  DROP TABLE IF EXISTS "articles_quotes" CASCADE;
  ALTER TABLE "articles" DROP COLUMN IF EXISTS "headline";
  ALTER TABLE "articles" DROP COLUMN IF EXISTS "standfirst";
  ALTER TABLE "articles" DROP COLUMN IF EXISTS "story";
  ALTER TABLE "articles" DROP COLUMN IF EXISTS "is_release";
  ALTER TABLE "articles" DROP COLUMN IF EXISTS "release_url";`)
  // enum values added to enum_articles_category stay (Postgres cannot drop enum values)
}
