-- This script only contains the table creation statements and does not fully represent the table in the database. It's still missing: indices, triggers. Do not use it as a backup.

-- Table Definition
CREATE TABLE "public"."carts"
(
    "quantity" int4 NOT NULL DEFAULT 1,
    "inserted_at" timestamp DEFAULT CURRENT_TIMESTAMP,
    "updated_at" timestamp DEFAULT CURRENT_TIMESTAMP,
    "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
    "user_id" uuid,
    "product_id" uuid,
    PRIMARY KEY ("id")
);

-- This script only contains the table creation statements and does not fully represent the table in the database. It's still missing: indices, triggers. Do not use it as a backup.

-- Table Definition
CREATE TABLE "public"."images"
(
    "image_url" text,
    "inserted_at" timestamp DEFAULT CURRENT_TIMESTAMP,
    "updated_at" timestamp DEFAULT CURRENT_TIMESTAMP,
    "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
    "product_id" uuid
);

-- This script only contains the table creation statements and does not fully represent the table in the database. It's still missing: indices, triggers. Do not use it as a backup.

-- Table Definition
CREATE TABLE "public"."order_items"
(
    "quantity" int4 NOT NULL,
    "price_at_time_of_order" numeric NOT NULL,
    "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
    "order_id" uuid,
    "product_id" uuid,
    PRIMARY KEY ("id")
);

-- This script only contains the table creation statements and does not fully represent the table in the database. It's still missing: indices, triggers. Do not use it as a backup.

-- Table Definition
CREATE TABLE "public"."orders"
(
    "total_price" numeric,
    "inserted_at" timestamp DEFAULT CURRENT_TIMESTAMP,
    "updated_at" timestamp DEFAULT CURRENT_TIMESTAMP,
    "tax" float8 NOT NULL,
    "subtotal" float8 NOT NULL,
    "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
    "user_id" uuid,
    PRIMARY KEY ("id")
);

-- This script only contains the table creation statements and does not fully represent the table in the database. It's still missing: indices, triggers. Do not use it as a backup.

-- Table Definition
CREATE TABLE "public"."products"
(
    "name" text,
    "price" numeric,
    "quantity" int4,
    "description" text,
    "inserted_at" timestamp DEFAULT CURRENT_TIMESTAMP,
    "updated_at" timestamp DEFAULT CURRENT_TIMESTAMP,
    "weight" float8,
    "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
    PRIMARY KEY ("id")
);

-- This script only contains the table creation statements and does not fully represent the table in the database. It's still missing: indices, triggers. Do not use it as a backup.

DROP TYPE IF EXISTS "public"."user_role";
CREATE TYPE "public"."user_role" AS ENUM
('customer', 'employee', 'admin');

-- Table Definition
CREATE TABLE "public"."users"
(
    "name" text,
    "email" text,
    "password_hash" text,
    "inserted_at" timestamp DEFAULT CURRENT_TIMESTAMP,
    "updated_at" timestamp DEFAULT CURRENT_TIMESTAMP,
    "salt" text NOT NULL,
    "role" "public"."user_role" DEFAULT 'customer'
    ::user_role,
    "id" uuid NOT NULL DEFAULT uuid_generate_v4
    (),
    PRIMARY KEY
    ("id")
);

    CREATE TABLE "public"."addresses"
    (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "user_id" uuid NOT NULL,
        "street" text NOT NULL,
        "city" text NOT NULL,
        "state" text NOT NULL,
        "zip_code" text NOT NULL,
        "country" text NOT NULL,
        "nickname" text NOT NULL,
        "inserted_at" timestamp DEFAULT CURRENT_TIMESTAMP,
        "updated_at" timestamp DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY ("id"),
        FOREIGN KEY ("user_id") REFERENCES "public"."users" ("id") ON DELETE CASCADE
    );

    alter table addresses add is_default bool default false not null;


    alter table products add min int not null default 10;
    alter table products add max int not null default 10;

    DO $$
    BEGIN
        IF NOT EXISTS (SELECT 1
        FROM pg_type
        WHERE typname = 'order_status_type') THEN
        CREATE TYPE order_status_type AS ENUM
        ('pending', 'completed', 'cancelled', 'processing');
    END
    IF;
END$$;


    ALTER TABLE public.orders
ADD COLUMN status order_status_type DEFAULT 'pending';

    alter table orders add delivery_fee float not null default 0.00;

    alter table products add model3d text;

    -- This script only contains the table creation statements and does not fully represent the table in the database. It's still missing: indices, triggers. Do not use it as a backup.

    -- Table Definition
    CREATE TABLE "public"."profile"
    (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "first_name" text NOT NULL,
        "last_name" text NOT NULL,
        "phone_number" text,
        "dob" date,
        "user_id" uuid NOT NULL,
        CONSTRAINT "fk_user" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id")
    );

    alter table profile add notification_phone_number text;

    -- write a query to alter cart item a product from carts if a product is deleted from products table

    -- Drop the existing foreign key constraint if it exists
    ALTER TABLE carts DROP CONSTRAINT IF EXISTS products_fk;

    -- Add the foreign key constraint with ON DELETE CASCADE
    ALTER TABLE carts ADD CONSTRAINT products_fk FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE;

    ALTER TABLE profile ALTER COLUMN notification_phone_number DROP NOT NULL;



    alter table orders add address_id uuid;

    alter table orders add CONSTRAINT "fk_address_id" FOREIGN key(address_id) REFERENCES addresses(id) on delete CASCADE;