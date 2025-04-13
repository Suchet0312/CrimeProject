
-- This file contains SQL triggers that can be applied to the database.

-- Trigger to automatically update investigation status to "Under Investigation" when a FIR is filed
CREATE OR REPLACE FUNCTION update_investigation_status()
RETURNS TRIGGER AS $$
BEGIN
  -- Check if there's an associated investigation for this FIR
  UPDATE investigations
  SET status = 'Under Investigation'
  WHERE casenumber = NEW.firnumber;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER fir_status_trigger
AFTER INSERT ON firs
FOR EACH ROW
EXECUTE FUNCTION update_investigation_status();

-- Trigger to automatically log changes to the crime status
CREATE OR REPLACE FUNCTION log_crime_status_change()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.status <> NEW.status THEN
    INSERT INTO crime_status_logs (crime_id, old_status, new_status, changed_at, changed_by)
    VALUES (NEW.caseid, OLD.status, NEW.status, NOW(), current_user);
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Note: This trigger depends on the crime_status_logs table which needs to be created

-- Trigger to automatically update the 'last_updated' timestamp on any table
CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.last_updated = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Note: This trigger can be applied to any table that has a 'last_updated' column

-- Instructions for applying these triggers:
-- 1. Create necessary log tables
-- 2. Execute the trigger function definitions
-- 3. Create the triggers that use these functions
-- Example:
--   CREATE TRIGGER update_timestamp_trigger
--   BEFORE UPDATE ON your_table_name
--   FOR EACH ROW
--   EXECUTE FUNCTION update_timestamp();
