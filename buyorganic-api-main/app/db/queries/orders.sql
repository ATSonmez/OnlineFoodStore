-- name: NewOrder :one
INSERT INTO "public"."orders"
    (user_id, total_price, tax, subtotal, delivery_fee, address_id)
VALUES
    ($1, $2, $3, $4, $5, $6)
RETURNING *;

-- name: InsertIntoOrdersItems :exec
INSERT INTO order_items
    (order_id, product_id, quantity, price_at_time_of_order)
VALUES
    ($1, $2, $3, $4);


-- name: GetOrderByID :one
SELECT
    o.id,
    o.total_price,
    o.tax,
    o.subtotal,
    o.inserted_at,
    o.updated_at,
    o.user_id,
    o.status,
    o.delivery_fee,
    json_agg(json_build_object(
        'item_id', oi.id,
        'product_id', oi.product_id,
        'quantity', oi.quantity,
        'price_at_time_of_order', oi.price_at_time_of_order,
        'product_name', p.name,
        'product_price', p.price,
        'product_description', p.description,
        'product_weight', p.weight,
        'product_image', (SELECT i.image_url FROM public.images i WHERE i.product_id = p.id ORDER BY i.inserted_at LIMIT 1)
    )) AS items
FROM public.orders o
LEFT JOIN public.order_items
oi ON o.id = oi.order_id
LEFT JOIN public.products p ON oi.product_id = p.id
WHERE o.id = $1
GROUP BY o.id;

-- name: CancelOrderByID :one
UPDATE public.orders
SET status = 'cancelled'
WHERE id = $1
RETURNING *;

-- name: GetOrderItemsByOrderID :many
SELECT
    oi.id,
    oi.product_id,
    oi.quantity,
    oi.price_at_time_of_order,
    p.name,
    p.price,
    p.description,
    p.weight,
    (SELECT i.image_url
    FROM public.images i
    WHERE i.product_id = p.id
    ORDER BY i.inserted_at LIMIT 1) AS image
FROM public.order_items oi
    LEFT JOIN public.products p ON oi.product_id = p.id
WHERE oi.order_id = $1;

-- name: GetOrdersByUserID :many
SELECT
    o.id,
    to_char(o.inserted_at, 'YYYY-MM-DD"T"HH24:MI:SS') as date,
    o.total_price as total,
    o.status,
    array_agg(p.name) as items
FROM public.orders o
    JOIN public.order_items oi ON o.id = oi.order_id
    JOIN public.products p ON oi.product_id = p.id
WHERE o.user_id = $1
-- Replace with the actual customer UUID or identifier
GROUP BY o.id, o.inserted_at, o.total_price, o.status
ORDER BY o.inserted_at DESC;