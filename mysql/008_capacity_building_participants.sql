-- Capacity Building Training stores a male/female participant split.
-- Other activities leave these columns null. Excel export does not include them yet.
ALTER TABLE monthly_entries
  ADD COLUMN total_males INT NULL DEFAULT NULL AFTER total_capacity,
  ADD COLUMN total_females INT NULL DEFAULT NULL AFTER total_males;
