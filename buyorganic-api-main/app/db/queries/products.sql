-- name: NewProduct :one
INSERT INTO "public"."products"
    ("name", "price", "quantity", "description", "weight", "min", "max")
VALUES
    ($1, $2, $3, $4, $5, $6, $7)
RETURNING *;


-- name: AddImageToProduct :exec
INSERT INTO "public"."images"
    ("product_id", "image_url")
VALUES
    ($1, $2);

-- name: FindProductByID :one
SELECT p."id", p."name", p."price", p."quantity", p."description", p."weight", p."model3d",
    array_agg(i."image_url") AS image_urls
FROM "public"."products" p
    LEFT JOIN "public"."images" i ON p."id" = i."product_id"
WHERE p."id" = $1
GROUP BY p."id"
LIMIT 1;



-- name: DeleteProductByID :exec
DELETE FROM "public"."products"
WHERE "id" = $1;

-- name: UpdateProductByID :exec
UPDATE "public"."products"
SET "name" = $2, "price" = $3, "quantity" = $4, "description" = $5, "weight" = $6
WHERE "id" = $1
RETURNING *;


-- -- This script only contains the table creation statements and does not fully represent the table in the database. It's still missing: indices, triggers. Do not use it as a backup.

-- -- Table Definition
-- CREATE TABLE "public"."products" (
--     "name" text,
--     "price" numeric,
--     "quantity" int4,
--     "description" text,
--     "inserted_at" timestamp DEFAULT CURRENT_TIMESTAMP,
--     "updated_at" timestamp DEFAULT CURRENT_TIMESTAMP,
--     "weight" float8,
--     "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
--     "min" int4 NOT NULL DEFAULT 10,
--     "max" int4 NOT NULL DEFAULT 10,
--     PRIMARY KEY ("id")
-- );

-- name: GetProductsPaginated :many
SELECT p."id", p."name", p."price", p."quantity", p."description", p."weight",
    array_agg(i."image_url") AS image_urls
FROM "public"."products" p
    LEFT JOIN "public"."images" i ON p."id" = i."product_id"
GROUP BY p."id"
ORDER BY p."id"
LIMIT $1 OFFSET
$2;


-- name: GetManagementProductsPaginated :many
SELECT p.*, array_agg(i."image_url") AS image_urls
FROM "public"."products" p
    LEFT JOIN "public"."images" i ON p."id" = i."product_id"
GROUP BY p."id"
ORDER BY p."id"
LIMIT $1 OFFSET
$2;


-- name: IncrementProductQuantity :exec
UPDATE "public"."products"
SET "quantity" = "quantity" + $2
WHERE "id" = $1
RETURNING *;

-- name: DecrementProductQuantity :exec
UPDATE "public"."products"
SET "quantity" = "quantity" - $2
WHERE "id" = $1
RETURNING *;

-- name: AddModel3DToProduct :exec
UPDATE "public"."products"
SET "model3d" = $2
WHERE "id" = $1
RETURNING *;


-- name: GetLowStockProducts :many
SELECT *
FROM "public"."products"
WHERE "quantity" < "min";

