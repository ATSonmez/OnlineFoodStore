-- Seed data for local development. Safe to re-run: clears products+images first.

TRUNCATE TABLE "public"."images" RESTART IDENTITY CASCADE;
TRUNCATE TABLE "public"."products" RESTART IDENTITY CASCADE;

WITH inserted AS (
    INSERT INTO "public"."products"
        ("name", "price", "quantity", "description", "weight", "min", "max")
    VALUES
        ('Organic Bananas',        2.49, 120, 'Sweet, ripe organic bananas. Sold per bunch.',                  0.6, 10, 200),
        ('Organic Avocados',       1.99,  80, 'Hass avocados grown without synthetic pesticides.',             0.2, 10, 150),
        ('Organic Spinach',        3.49,  60, 'Fresh baby spinach leaves, washed and ready to eat.',           0.3, 10, 100),
        ('Organic Whole Milk',     4.99,  40, 'Grass-fed organic whole milk. 1 gallon.',                        3.8, 5,  80),
        ('Organic Brown Eggs',     5.49,  90, 'Pasture-raised brown eggs. One dozen.',                          0.7, 10, 150),
        ('Organic Sourdough',      6.25,  25, 'Hand-crafted organic sourdough loaf, baked daily.',              0.5, 5,  50),
        ('Organic Strawberries',   4.75,  70, 'Sweet organic strawberries. 1 lb clamshell.',                    0.45, 10, 120),
        ('Organic Carrots',        2.29, 100, 'Crunchy organic carrots, perfect for snacking or cooking.',     1.0, 10, 200),
        ('Organic Almond Butter',  9.99,  35, 'Smooth organic almond butter. No added sugar or oils.',          0.45, 5,  60),
        ('Organic Honey',          7.49,  50, 'Raw, unfiltered organic wildflower honey. 12 oz jar.',           0.34, 5,  80)
    RETURNING id, name
)
INSERT INTO "public"."images" ("product_id", "image_url")
SELECT id,
       'https://picsum.photos/seed/' || replace(lower(name), ' ', '-') || '/600/400'
FROM inserted;
