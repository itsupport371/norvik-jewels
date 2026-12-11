-- [11 Dec 2026] Client: "jo bhi products name mein pendant set hein waha
-- sirf pendant chahiye" — any product whose NAME contains the words
-- "Pendant Set" should just say "Pendant" instead. This is about the `name`
-- column specifically; the `category` column was already handled in
-- 0011_remove_pendant_set_category.sql — this is the follow-up for names.

-- 1) Check first — see exactly which products this will touch before
--    changing anything.
select id, name, category from products where name ilike '%pendant set%';

-- 2) Rename them. "Infinity Lattice Pendant Set" -> "Infinity Lattice
--    Pendant", and so on for any other match. Also harmlessly collapses a
--    plural like "... Pendant Sets" -> "... Pendants" if one exists, since
--    the fixed text "Pendant Set" is still replaced and the trailing "s"
--    (if any) is left in place.
update products
set name = regexp_replace(name, 'Pendant Set', 'Pendant', 'gi')
where name ilike '%pendant set%';

-- 3) Re-run the check from step 1 — should return 0 rows now.
select id, name, category from products where name ilike '%pendant set%';
