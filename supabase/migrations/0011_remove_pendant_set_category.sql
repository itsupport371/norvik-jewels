-- [11 Dec 2026] Client: "humko pendant set category nahi rakhni hein should
-- be pendant only not pendant set" — "Pendant Set" was one of a handful of
-- placeholder categories added pending real catalogue data (see 0001's own
-- comment). Client has now decided against keeping it as a separate
-- category at all, not just renaming it. Anything under it should just be
-- "Pendants", the existing category.

-- 1) Re-categorize any existing products FIRST, before the constraint below
--    would reject them (there's a good chance this updates 0 rows — the
--    only "Pendant Set" product so far was a local placeholder in
--    lib/mock-products.ts, not a real published row in this table — but
--    this covers it either way if one was added from the admin panel).
update products
set category = 'Pendants'
where category = 'Pendant Set';

-- 2) Drop and recreate the category check constraint without 'Pendant Set'
--    in the allowed list, so it can't be chosen again (the admin product
--    form's own category dropdown no longer offers it either).
--    "products_category_check" is Postgres's default auto-generated name
--    for an inline check constraint on the "category" column (tablename_
--    columnname_check) — if this errors with "constraint does not exist",
--    run: select conname from pg_constraint where conrelid = 'products'::regclass;
--    to find its actual name and use that instead.
alter table products drop constraint products_category_check;
alter table products add constraint products_category_check
  check (category in (
    'Rings', 'Earrings', 'Pendants', 'Nose Pin',
    'Baby Earrings', 'Tanmaniya', 'Bracelet'
  ));
