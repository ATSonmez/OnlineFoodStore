
-- -- name: FindProductByID :one
-- SELECT p."id", p."name", p."price", p."quantity", p."description", p."weight",
--     array_agg(i."image_url") AS image_urls
-- FROM "public"."products" p
--     LEFT JOIN "public"."images" i ON p."id" = i."product_id"
-- WHERE p."id" = $1
-- GROUP BY p."id"
-- LIMIT 1;

-- name: GetCartsByUserID :many
SELECT c.id, c.user_id, c.product_id, c.quantity, p.name, p.price, p.description, p.weight, 
       (array_agg(i.image_url ORDER BY i.id ASC))[1] AS image_url  -- Assuming 'i.id' can be used for ordering
FROM carts c
JOIN products p ON c.product_id = p.id
LEFT JOIN images i ON p.id = i.product_id
WHERE c.user_id = $1
GROUP BY c.id, p.id;

-- name: AddProductToCart :exec
WITH upsert AS (
UPDATE public.carts
    SET quantity = quantity + 1  -- or set to a specific quantity
    WHERE user_id = $1 AND product_id = $2
RETURNING *
)
INSERT INTO public.carts
    (user_id, product_id, quantity, inserted_at, updated_at)
SELECT $1, $2, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
WHERE NOT EXISTS (SELECT 1
FROM upsert);

-- name: RemoveProductFromCart :exec
DELETE FROM public.carts
WHERE user_id = $1 AND product_id = $2;

-- name: UpdateCartProductQuantity :exec
UPDATE public.carts
SET quantity = $3
WHERE user_id = $1 AND product_id = $2;

-- name: ClearCart :exec
DELETE FROM public.carts
WHERE user_id = $1;

-- name: GetCartProduct :one
SELECT *
FROM public.carts
WHERE user_id = $1 AND product_id = $2;


-- name: IsInCart :one
SELECT EXISTS
(
    SELECT 1
FROM public.carts
WHERE user_id = $1 AND product_id = $2
);

-- name: IncrementCartProductQuantity :exec
UPDATE public.carts
SET quantity = quantity + 1
WHERE user_id = $1 AND product_id = $2;

-- name: DecrementCartProductQuantity :exec
UPDATE public.carts
SET quantity = GREATEST(quantity - 1, 0)
WHERE user_id = $1 AND product_id = $2;