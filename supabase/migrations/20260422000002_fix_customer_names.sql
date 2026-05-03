-- Backfill customer name from instagram_username for existing anonymous records
UPDATE customers
SET name = instagram_username
WHERE (name IS NULL OR name = '')
  AND instagram_username IS NOT NULL;
