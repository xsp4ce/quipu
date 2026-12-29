INSERT INTO "categories" ("user_id", "kind", "name", "sort_order")
SELECT "id", 'expense', 'Salud', 10 FROM "user"
ON CONFLICT DO NOTHING;
