import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// The texts that were there before are the English ones. The INSERT lines, added by hand, move them to the new tables
// before their old columns go. Going down brings the English texts back and loses the translations.
export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."_locales" AS ENUM('en', 'ku', 'ar');
  CREATE TYPE "public"."enum_messages_language" AS ENUM('en', 'ku', 'ar');
  CREATE TABLE "projects_locales" (
  	"title" varchar NOT NULL,
  	"client" varchar,
  	"location" varchar,
  	"summary" varchar NOT NULL,
  	"content" jsonb,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "articles_locales" (
  	"title" varchar NOT NULL,
  	"summary" varchar,
  	"content" jsonb,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "faq_locales" (
  	"question" varchar NOT NULL,
  	"answer" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "media_locales" (
  	"alt" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "messages" ADD COLUMN "language" "enum_messages_language";
  ALTER TABLE "projects_locales" ADD CONSTRAINT "projects_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "articles_locales" ADD CONSTRAINT "articles_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "faq_locales" ADD CONSTRAINT "faq_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "media_locales" ADD CONSTRAINT "media_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  CREATE UNIQUE INDEX "projects_locales_locale_parent_id_unique" ON "projects_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "projects_locales_parent_id_idx" ON "projects_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "articles_locales_locale_parent_id_unique" ON "articles_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "articles_locales_parent_id_idx" ON "articles_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "faq_locales_locale_parent_id_unique" ON "faq_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "faq_locales_parent_id_idx" ON "faq_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "media_locales_locale_parent_id_unique" ON "media_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "media_locales_parent_id_idx" ON "media_locales" USING btree ("_parent_id");
  INSERT INTO "projects_locales" ("title", "client", "location", "summary", "content", "seo_title", "seo_description", "_locale", "_parent_id") SELECT "title", "client", "location", "summary", "content", "seo_title", "seo_description", 'en', "id" FROM "projects";
  INSERT INTO "articles_locales" ("title", "summary", "content", "seo_title", "seo_description", "_locale", "_parent_id") SELECT "title", "summary", "content", "seo_title", "seo_description", 'en', "id" FROM "articles";
  INSERT INTO "faq_locales" ("question", "answer", "_locale", "_parent_id") SELECT "question", "answer", 'en', "id" FROM "faq";
  INSERT INTO "media_locales" ("alt", "_locale", "_parent_id") SELECT "alt", 'en', "id" FROM "media";
  ALTER TABLE "projects" DROP COLUMN "title";
  ALTER TABLE "projects" DROP COLUMN "client";
  ALTER TABLE "projects" DROP COLUMN "location";
  ALTER TABLE "projects" DROP COLUMN "summary";
  ALTER TABLE "projects" DROP COLUMN "content";
  ALTER TABLE "projects" DROP COLUMN "seo_title";
  ALTER TABLE "projects" DROP COLUMN "seo_description";
  ALTER TABLE "articles" DROP COLUMN "title";
  ALTER TABLE "articles" DROP COLUMN "summary";
  ALTER TABLE "articles" DROP COLUMN "content";
  ALTER TABLE "articles" DROP COLUMN "seo_title";
  ALTER TABLE "articles" DROP COLUMN "seo_description";
  ALTER TABLE "faq" DROP COLUMN "question";
  ALTER TABLE "faq" DROP COLUMN "answer";
  ALTER TABLE "media" DROP COLUMN "alt";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "projects" ADD COLUMN "title" varchar;
  ALTER TABLE "projects" ADD COLUMN "client" varchar;
  ALTER TABLE "projects" ADD COLUMN "location" varchar;
  ALTER TABLE "projects" ADD COLUMN "summary" varchar;
  ALTER TABLE "projects" ADD COLUMN "content" jsonb;
  ALTER TABLE "projects" ADD COLUMN "seo_title" varchar;
  ALTER TABLE "projects" ADD COLUMN "seo_description" varchar;
  ALTER TABLE "articles" ADD COLUMN "title" varchar;
  ALTER TABLE "articles" ADD COLUMN "summary" varchar;
  ALTER TABLE "articles" ADD COLUMN "content" jsonb;
  ALTER TABLE "articles" ADD COLUMN "seo_title" varchar;
  ALTER TABLE "articles" ADD COLUMN "seo_description" varchar;
  ALTER TABLE "faq" ADD COLUMN "question" varchar;
  ALTER TABLE "faq" ADD COLUMN "answer" varchar;
  ALTER TABLE "media" ADD COLUMN "alt" varchar;
  UPDATE "projects" SET "title" = l."title", "client" = l."client", "location" = l."location", "summary" = l."summary", "content" = l."content", "seo_title" = l."seo_title", "seo_description" = l."seo_description" FROM "projects_locales" l WHERE l."_parent_id" = "projects"."id" AND l."_locale" = 'en';
  ALTER TABLE "projects" ALTER COLUMN "title" SET NOT NULL;
  ALTER TABLE "projects" ALTER COLUMN "summary" SET NOT NULL;
  UPDATE "articles" SET "title" = l."title", "summary" = l."summary", "content" = l."content", "seo_title" = l."seo_title", "seo_description" = l."seo_description" FROM "articles_locales" l WHERE l."_parent_id" = "articles"."id" AND l."_locale" = 'en';
  ALTER TABLE "articles" ALTER COLUMN "title" SET NOT NULL;
  UPDATE "faq" SET "question" = l."question", "answer" = l."answer" FROM "faq_locales" l WHERE l."_parent_id" = "faq"."id" AND l."_locale" = 'en';
  ALTER TABLE "faq" ALTER COLUMN "question" SET NOT NULL;
  ALTER TABLE "faq" ALTER COLUMN "answer" SET NOT NULL;
  UPDATE "media" SET "alt" = l."alt" FROM "media_locales" l WHERE l."_parent_id" = "media"."id" AND l."_locale" = 'en';
  ALTER TABLE "media" ALTER COLUMN "alt" SET NOT NULL;
  DROP TABLE "projects_locales" CASCADE;
  DROP TABLE "articles_locales" CASCADE;
  DROP TABLE "faq_locales" CASCADE;
  DROP TABLE "media_locales" CASCADE;
  ALTER TABLE "messages" DROP COLUMN "language";
  DROP TYPE "public"."_locales";
  DROP TYPE "public"."enum_messages_language";`)
}
