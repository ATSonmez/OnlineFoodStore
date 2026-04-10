
-- name: NewAddress :one
INSERT INTO "public"."addresses"
    (user_id, street, city, state, zip_code, country, nickname)
VALUES
    ($1, $2, $3, $4, $5, $6, $7)
RETURNING *;

-- name: UpdateAddress :exec
UPDATE "public"."addresses"
SET street = $2, city = $3, state = $4, zip_code = $5, country = $6, updated_at = CURRENT_TIMESTAMP, nickname = $7
WHERE id = $1
RETURNING *;

-- name: GetAddressByID :one
DELETE FROM "public"."addresses"
WHERE id = $1
RETURNING *;

-- name: GetAddressesByUserID :many
SELECT *
FROM "public"."addresses"
WHERE user_id = $1;

-- name: DeleteAddressByID :exec
DELETE FROM "public"."addresses"
WHERE id = $1;


-- name: GetDefaultAddressByUserID :one
SELECT *
FROM "public"."addresses"
WHERE user_id = $1 AND is_default = TRUE;

-- name: SetAllDefaultAddressesToFalse :exec
UPDATE "public"."addresses"
SET is_default = FALSE
WHERE user_id = $1;

-- name: SetDefaultAddress :exec
UPDATE "public"."addresses"
SET is_default = TRUE
WHERE user_id = $1 and id = $2;

