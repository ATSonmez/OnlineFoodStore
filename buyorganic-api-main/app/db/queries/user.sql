-- name: NewUser :one
INSERT INTO "public"."users"
    ("name", "email", "password_hash", "salt")
VALUES
    ($1, $2, $3, $4)
RETURNING *;

-- name: FindUserByEmailAndPassword :one
SELECT "id", "name", "email"
FROM "public"."users"
WHERE "email" = $1 AND "password_hash" = $2;

-- name: FindUserByEmail :one
SELECT "id", "name", "email", "salt", "password_hash", "role"
FROM "public"."users"
WHERE "email" = $1
LIMIT 1;


-- name: FindUserByID :one
SELECT "id", "name", "email", "role", "salt", "password_hash", "role"
FROM "public"."users"
WHERE "id" = $1
LIMIT 1;

-- name: GetUserProfile :one
SELECT "id", "name", "email", "role"
FROM "public"."users"
WHERE "id" = $1
LIMIT 1;

-- name: GetProfileByUserID :one
SELECT *
FROM "public"."profile"
WHERE "user_id" = $1
LIMIT 1;

-- name: UpsertProfile :one
INSERT INTO "public"."profile"
    ("first_name", "last_name", "phone_number", "dob", "user_id", "notification_phone_number")
VALUES
    ($1, $2, $3, $4, $5, $6)
ON CONFLICT
(user_id) DO
UPDATE
SET
    first_name = EXCLUDED.first_name,
    last_name = EXCLUDED.last_name,
    phone_number = EXCLUDED.phone_number,
    dob = EXCLUDED.dob,
    notification_phone_number = EXCLUDED.notification_phone_number
RETURNING *;


-- name: GetEmployeeProfiles :many
SELECT p.*
from users u join profile p on u.id = p.user_id
where u.role = 'employee';