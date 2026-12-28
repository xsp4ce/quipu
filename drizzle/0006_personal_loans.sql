CREATE TYPE "public"."loan_direction" AS ENUM('lent', 'borrowed');--> statement-breakpoint
CREATE TABLE "personal_loans" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"direction" "loan_direction" NOT NULL,
	"person" text NOT NULL,
	"currency" "currency" NOT NULL,
	"initial_cents" bigint DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "personal_loans_initial_check" CHECK ("personal_loans"."initial_cents" >= 0)
);
--> statement-breakpoint
ALTER TABLE "transactions" ADD COLUMN "personal_loan_id" uuid;--> statement-breakpoint
ALTER TABLE "personal_loans" ADD CONSTRAINT "personal_loans_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "personal_loans_person_unique" ON "personal_loans" USING btree ("user_id","direction","currency",lower("person"));--> statement-breakpoint
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_personal_loan_id_personal_loans_id_fk" FOREIGN KEY ("personal_loan_id") REFERENCES "public"."personal_loans"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "transactions_personal_loan_id_index" ON "transactions" USING btree ("personal_loan_id");--> statement-breakpoint
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_personal_loan_check" CHECK ("transactions"."personal_loan_id" is null or "transactions"."type" in ('expense', 'income'));--> statement-breakpoint
INSERT INTO "categories" ("user_id", "kind", "name", "sort_order")
SELECT u."id", c."kind"::"category_kind", c."name", c."sort_order"
FROM "user" u
CROSS JOIN (VALUES ('expense', 'Préstamo a personas', 8), ('income', 'Préstamo recibido', 5)) AS c("kind", "name", "sort_order")
ON CONFLICT DO NOTHING;
