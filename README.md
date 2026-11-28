# Lumi Commerce academic frontend

This folder contains the Next.js application and the Supabase PostgreSQL setup for the academic submission. The public pages reuse the Lumi Commerce layouts, styles, images, language switcher and navigation. The customer and admin workspaces have their own tabs and use the same Supabase project.

## Connect Supabase

1. Create a fresh assessment project in the [Supabase Dashboard](https://supabase.com/dashboard). Run [lumi-setup.sql](supabase/lumi-setup.sql) once in **SQL Editor** to install the base schema and sample records. Save the four generated customer passwords from the final result privately. Then run the [support and company profiles migration](supabase/migrations/202611250009_support_conversations_and_company_profiles.sql), the [plan change approval migration](supabase/migrations/202611260010_subscription_plan_change_requests.sql), and the [request billing periods migration](supabase/migrations/202611270011_billing_cycles_in_subscription_requests.sql) in that order.
2. In the project **Connect** dialog or **Settings → API Keys**, copy the project URL and its **publishable** key. Copy .env.example to .env.local and set the two Supabase variables. This is sufficient for the Next.js server to use the Supabase Data API with the signed-in user's permissions.
3. In **Authentication → Sign In / Providers → Email**, turn off **Confirm email** and save. This lets new registrations sign in immediately with their email and password. To use password recovery, set **Site URL** under **Authentication → URL Configuration** to http://localhost:3001, allow http://localhost:3001/api/auth/callback**, and configure email delivery. Use the deployed origin and callback URL for a hosted app.
4. Install Node.js 22+ and npm. From this folder:

~~~powershell
npm ci
npm run dev
~~~

Open http://localhost:3001. The original routes include /en/features, /en/blog, /en/manual, /en/about, /en/contact and their /mm translations. Set LUMI_SITE_URL to the same URL used in the browser, without an ending path. Rebuild after changing public environment variables for a hosted app.

## Create the first administrator

Register at /en/register using an account you control. Then run this in the Supabase SQL Editor after replacing the email. The Auth signup trigger creates the profile. If the update returns no row, check the email in Authentication → Users.

~~~sql
update public.profiles
set role = 'admin'
where lower(email) = lower('your-admin-email@example.com')
returning id, email, role;
~~~

Sign out and sign in again to open /en/admin. Use a separate customer login in a private window to test the request/approval workflow. The public signup form always creates a customer profile.

The admin header displays the profile's name. If the account was created with only an email, open the `profiles` table in Supabase Table Editor and set the `name` field for that administrator.

For an existing academic account created while **Confirm email** was on, copy its User UID from **Authentication → Users** and run this in SQL Editor after replacing the placeholder. The account keeps its password and profile.

~~~sql
update auth.users
set email_confirmed_at = now()
where id = 'PASTE_USER_UID_HERE'::uuid
  and email is not null
  and email_confirmed_at is null;
~~~

## Check an existing database

Products use `product_translations`. Manuals and Insights have their own tables and share `content_translations`. For an existing Lumi project, apply pending migrations in order through [request billing periods](supabase/migrations/202611270011_billing_cycles_in_subscription_requests.sql). Apply the [optional end-date backfill](supabase/backfill-subscription-end-dates.sql) separately to give subscriptions with missing dates random valid end dates in 2027. The backfill preserves existing end dates and skips subscriptions that start in 2028 or later.

To inspect an existing project's columns, run this read-only query in its SQL Editor:

~~~sql
select table_name, column_name, data_type, is_nullable
from information_schema.columns
where table_schema = 'public'
order by table_name, ordinal_position;
~~~

A [schema-only dump](https://supabase.com/docs/reference/cli/supabase-db-dump) provides the function bodies, constraints and policies needed for a full comparison. Use the existing project's schema as the baseline for changes to that project.

For a normalised assessment database where you want to add the fictional records separately, run [seed.sql](supabase/seed.sql) after the migrations. The base setup already includes these records.

## Enter Insights and product data

- Use **Administration → Insights** for business content and **Administration → Manuals** for product documentation. Enter a unique URL slug and the English and Burmese content. Each manual requires an ERP product. Published content appears in the corresponding public collection.
- In an Insight, enter a direct HTTPS photo URL in **Cover image URL**. To add a heading in either type of content, start its line with `## ` and separate it from the next paragraph with a blank line.
- In **ERP products**, open the product editor to enter its details, translations and subscription plans. Set the full monthly or annual price in MMK for each plan. In **ERP instances**, add a workspace record before approving requests. An administrator can enter an ERP server URL when the address is available.
- The demo customer list includes an approved logistics trial, a paid warehouse subscription, a paused fleet subscription, and an office account with active finance access and a pending HR trial request. The database calculates service dates when approving a request. Trials run for 60 days. Paid terms use the plan's monthly or annual cycle, and the end date is the last eligible day.
- For a small set of Insights, copy the titles, slugs, excerpts and bodies you want into the new admin editor. Review the content and translations before publishing. Use only material you can include in the submission.

## What connects to Supabase

| Area | Implementation |
| --- | --- |
| Website sessions | Supabase Auth with cookie-backed Next.js route handlers. |
| Public pages | Active products and plans, their translations, and published Manuals and Insights from the Supabase Data API. |
| Customer records | Company profiles, requests, subscriptions, support conversations and activity. Row-level security and database functions enforce ownership. |
| Admin operations | Curated catalogue and content, customer status, request approvals, instance assignments and support replies. Admin access uses a role in the profiles table. |
| ERP assignments | Customers open **Manage instance** for the Overview, Settings, and Subscription tabs. They can set their own display name and manage subscription status. An active assignment shows the server link when an administrator has entered it. |
| Plan changes | Customers select a plan under **Manage instance → Subscription** and submit it at checkout. Admins review it in **Subscription requests**. Approval updates the existing subscription and preserves its remaining term. |

The app uses the publishable key with customer sessions and database policies. There is no separate API server to install. The one-file Supabase setup and optional seed stay inside the frontend source folder.

## Build and submit

~~~powershell
npm run build
npm run typecheck
npm run start
~~~

Submit this folder with package-lock.json, .env.example, the one-file Supabase setup and this README. Exclude .env.local, other private environment files, node_modules, Git metadata and Next.js output. The older combined Django archive describes the earlier implementation. For the final report, name the submitted architecture as **Next.js with Supabase Auth and PostgreSQL** and explain the change from the interim implementation plan.

The browser smoke test in tests/browser_smoke.py targets a fresh sandbox with the base setup and follow-up migrations applied. Install Playwright for Python, run the app, and supply the sandbox administrator email/password using LUMI_SMOKE_ADMIN_EMAIL and LUMI_SMOKE_ADMIN_PASSWORD. For the automated signup step, the sandbox must allow sign-in immediately after registration. The test creates synthetic customer, insight and manual records.

## AI help for Supabase

The official [Supabase MCP server](https://supabase.com/docs/guides/ai-tools/mcp?client=codex) can help Codex inspect tables, review row-level security and diagnose migration errors. Connect it to the assessment project, limit its scope to that project and start in read-only mode. The [Supabase AI tools guide](https://supabase.com/docs/guides/ai-tools) also lists its official plugin and agent skills. The one-file setup runs directly in SQL Editor without an AI connector.
#   l u m i _ w e b _ i s p  
 