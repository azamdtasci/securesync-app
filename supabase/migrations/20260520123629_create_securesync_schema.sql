/*
  # SecureSync - Initial Schema

  1. New Tables
    - `devices`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `name` (text, device name)
      - `sensor_type` (text, type of sensor e.g. vibration, motion, contact)
      - `location` (text, physical location of device)
      - `status` (text, active/inactive/maintenance)
      - `battery_level` (integer, 0-100)
      - `last_heartbeat` (timestamptz, last communication)
      - `created_at` (timestamptz)
    - `alerts`
      - `id` (uuid, primary key)
      - `device_id` (uuid, references devices)
      - `user_id` (uuid, references auth.users)
      - `sensor_type` (text, type that triggered alert)
      - `severity` (text, low/medium/high/critical)
      - `message` (text, alert description)
      - `status` (text, active/acknowledged/resolved)
      - `triggered_at` (timestamptz)
      - `acknowledged_at` (timestamptz, nullable)

  2. Security
    - Enable RLS on both tables
    - Users can only CRUD their own devices and alerts
*/

CREATE TABLE IF NOT EXISTS devices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  sensor_type text NOT NULL DEFAULT 'vibration',
  location text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'active',
  battery_level integer NOT NULL DEFAULT 100,
  last_heartbeat timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE devices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own devices"
  ON devices FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own devices"
  ON devices FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own devices"
  ON devices FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own devices"
  ON devices FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id uuid NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  sensor_type text NOT NULL DEFAULT 'vibration',
  severity text NOT NULL DEFAULT 'medium',
  message text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'active',
  triggered_at timestamptz DEFAULT now(),
  acknowledged_at timestamptz
);

ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own alerts"
  ON alerts FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own alerts"
  ON alerts FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own alerts"
  ON alerts FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own alerts"
  ON alerts FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_devices_user_id ON devices(user_id);
CREATE INDEX IF NOT EXISTS idx_alerts_user_id ON alerts(user_id);
CREATE INDEX IF NOT EXISTS idx_alerts_device_id ON alerts(device_id);
CREATE INDEX IF NOT EXISTS idx_alerts_status ON alerts(status);
