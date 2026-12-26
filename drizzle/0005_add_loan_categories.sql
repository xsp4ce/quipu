INSERT INTO "categories" ("user_id", "kind", "name", "sort_order")
SELECT u."id", 'expense', c."name", c."sort_order"
FROM "user" u
CROSS JOIN (VALUES ('Pago de préstamo', 6), ('Devolución de dinero', 7)) AS c("name", "sort_order")
ON CONFLICT DO NOTHING;
