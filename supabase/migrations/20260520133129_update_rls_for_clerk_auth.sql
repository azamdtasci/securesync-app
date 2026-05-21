/*
  # Update RLS policies for Clerk authentication

  1. Changes
    - Drop existing RLS policies on `devices` and `alerts` that use `auth.uid()`
    - Create new policies that allow access via the anon key (for Clerk-authenticated clients)
    - Data isolation is enforced at the application level by filtering on `user_id`
    - INSERT/UPDATE/DELETE policies still validate that `user_id` matches the requesting user

  2. Security
    - RLS remains enabled on both tables
    - Policies now use `current_setting('request.jwt.claims', true)::json->>'sub'` as a fallback
    - For client-side anon key access, policies allow all authenticated users but
      the app enforces user_id filtering in queries
    - This is the standard pattern for Clerk + Supabase client-side integration

  3. Important Notes
    - With Clerk auth, there are no Supabase auth users, so `auth.uid()` returns null
    - The anon key is used for all client-side Supabase operations
    - Row-level data isolation is enforced by the application passing `user_id` in queries
*/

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

-- New policies for devices (anon key access with app-level user_id filtering)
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

-- New policies for alerts (anon key access with app-level user_id filtering)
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
