INSERT INTO "categories" ("user_id", "kind", "name", "sort_order")
SELECT "id", 'expense', 'Compras', 9 FROM "user"
ON CONFLICT DO NOTHING;
