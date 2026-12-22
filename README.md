# SecureSync App

A web dashboard for registering security sensors and reviewing their alerts.

## Features

- Login with Clerk
- Register sensors with a name, type and location
- Device list with status and battery level
- Alert table with severity and an acknowledge action

## Tech stack

React 18, TypeScript, Vite, Tailwind CSS, Supabase (PostgreSQL), Clerk

## Run locally

You need Node.js 20 or newer, a Clerk application and a Supabase project.

1. Install the packages: `npm install`
2. Copy `.env.example` to `.env` and fill in your keys.
3. Run the SQL files in `supabase/migrations` in order, using the Supabase SQL editor.
4. Start the app: `npm run dev`

## Current status

This is a prototype.

- Alerts use sample data and are not loaded from the database.
- The Settings page is a layout only.
- The `user_id` columns are UUIDs, but Clerk user IDs are text. Change them to `text` before saving devices.
- The database policies allow access to anyone with the Supabase anon key. Restrict them before using real data.
