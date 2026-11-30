import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "media" ADD COLUMN "variants_hevc_id" integer;
  ALTER TABLE "media" ADD COLUMN "variants_hevc_small_id" integer;
  ALTER TABLE "media" ADD CONSTRAINT "media_variants_hevc_id_media_id_fk" FOREIGN KEY ("variants_hevc_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "media" ADD CONSTRAINT "media_variants_hevc_small_id_media_id_fk" FOREIGN KEY ("variants_hevc_small_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "media_variants_variants_hevc_idx" ON "media" USING btree ("variants_hevc_id");
  CREATE INDEX "media_variants_variants_hevc_small_idx" ON "media" USING btree ("variants_hevc_small_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "media" DROP CONSTRAINT "media_variants_hevc_id_media_id_fk";
  
  ALTER TABLE "media" DROP CONSTRAINT "media_variants_hevc_small_id_media_id_fk";
  
  DROP INDEX "media_variants_variants_hevc_idx";
  DROP INDEX "media_variants_variants_hevc_small_idx";
  ALTER TABLE "media" DROP COLUMN "variants_hevc_id";
  ALTER TABLE "media" DROP COLUMN "variants_hevc_small_id";`)
}
