-- Replace the Supabase Auth policies, because login is handled by Clerk.
-- WARNING: these policies let anyone with the anon key read and change all rows.
-- The app filters by user_id, but the database does not enforce it.
-- Restrict these policies before using real data.

-- Drop old policies on devices
DROP POLICY IF EXISTS "Users can view own devices" ON devices;
DROP POLICY IF EXISTS "Users can insert own devices" ON devices;
DROP POLICY IF EXISTS "Users can update own devices" ON devices;
DROP POLICY IF EXISTS "Users can delete own devices" ON devices;

-- Drop old policies on alerts
DROP POLICY IF EXISTS "Users can view own alerts" ON alerts;
DROP POLICY IF EXISTS "Users can insert own alerts" ON alerts;
DROP POLICY IF EXISTS "Users can update own alerts" ON alerts;
DROP POLICY IF EXISTS "Users can delete own alerts" ON alerts;

-- New policies for devices
CREATE POLICY "Allow anon select on devices"
  ON devices FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow anon insert on devices"
  ON devices FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Allow anon update on devices"
  ON devices FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow anon delete on devices"
  ON devices FOR DELETE
  TO anon, authenticated
  USING (true);

-- New policies for alerts
CREATE POLICY "Allow anon select on alerts"
  ON alerts FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow anon insert on alerts"
  ON alerts FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Allow anon update on alerts"
  ON alerts FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow anon delete on alerts"
  ON alerts FOR DELETE
  TO anon, authenticated
  USING (true);
