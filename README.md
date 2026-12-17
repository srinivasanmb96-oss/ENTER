# MY DAILY RECORD
Manual petrol, km and work records. No GPS or tracking.

## Run locally
`python3 -m http.server 8000`, then open http://localhost:8000. Without Supabase, data stays in this browser.

## Supabase
1. Create a project at supabase.com.
2. SQL Editor: paste and run `supabase-schema.sql` once.
3. Authentication: enable Email. Set Site URL to your Render address.
4. Copy the Project URL and anon (publishable) key. Never use the service_role key.
5. In the app, tap Account to create an account or sign in. Records made before sign-in move into that account.

## GitHub
Create an empty repository, then in this folder:
`git init && git add . && git commit -m "first" && git branch -M main && git remote add origin YOUR_REPO_URL && git push -u origin main`

## Render
New > Static Site > choose the repo. Build command: `sh build.sh`. Publish directory: `.`
Environment variables: `SUPABASE_URL`, `SUPABASE_ANON_KEY`.

## Install (PWA)
Android Chrome: menu > Install app. iPhone Safari: Share > Add to Home Screen.
Open once online first so files are cached for offline use.

## Data safety
Clearing browser data erases unsynced records, so sign in or export regularly.
If one record was edited on two devices, both versions are kept.
PDF export cannot draw Tamil or other non-Latin text; use Print > Save as PDF.
