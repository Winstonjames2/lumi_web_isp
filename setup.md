# Lumi Compass: Windows setup and run guide

This guide takes a fresh Windows PC from an extracted copy of this repository to a running Lumi Compass website with its Supabase database, sample data, and assessment logins.

## What you need

- Windows 10 or Windows 11, an internet connection, and permission to install software. Node.js installation may trigger a Windows administrator prompt.
- A Supabase account and a new Supabase project. The database and sign-in system are hosted there.
- PowerShell. It is included with supported versions of Windows.

The project requires **Node.js 22 or later**, as specified in `package.json`. npm is installed together with Node.js.

## Quick start with the Windows launcher

The launcher automatically detects the core project directory and runs regardless of what directory your terminal is currently in or where the repository is located on your PC.

You can run it either via PowerShell or Command Prompt (`cmd`):

### Option A: Via PowerShell
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\setup-and-run.ps1
```
*(You can also execute this command from any folder by passing the full path to `setup-and-run.ps1`)*

### Option B: Via Command Prompt (cmd)
```cmd
setup-and-run.cmd
```
*(Or double-click `setup-and-run.cmd` directly in Windows File Explorer)*

The launcher performs the following steps:

1. Dynamically discovers and navigates to the core project directory.
2. Checks Node.js and confirms that its major version is 22 or newer.
3. If Node.js is missing or too old, installs Node.js 22 LTS (via `winget` or direct SHA-256 verified installer).
4. Ensures dependencies in `node_modules` are ready (runs `npm ci`).
5. Checks `.env` configuration (prompts to create one from `.env.example` if missing).
6. Checks if port 3001 is already in use, and starts the development server at <http://localhost:3001>.

Keep the terminal window open while using the website. Press `Ctrl+C` in that window to stop the server.

To install only the Node packages without starting the app, use:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\setup-and-run.ps1 -InstallOnly
```

To force a clean re-installation of dependencies:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\setup-and-run.ps1 -ForceInstall
```

## 1. Set up Supabase

The application needs a Supabase project before sign-in, catalogue data, customer data, or the admin area can work.

1. Sign in to [Supabase](https://supabase.com/dashboard) and create a new project.
2. Wait until the project is ready, then open **SQL Editor** in that project.
3. Open [supabase/lumi-setup.sql](supabase/lumi-setup.sql) locally, copy its full contents into SQL Editor, and run it once. This installs the current schema, functions, row-level security rules, and policies.
4. Open [supabase/seed.sql](supabase/seed.sql), copy its full contents into SQL Editor, and run it next. This adds the catalogue, articles, sample requests, demo customer, and demo administrator.
5. Open **Authentication → Providers → Email** and ensure Email sign-in is enabled. For straightforward assessment testing, turn off **Confirm email** so newly registered users can sign in immediately.
6. Open **Authentication → URL Configuration**. Set the Site URL to `http://localhost:3001` and add `http://localhost:3001/api/auth/callback` as a redirect URL. These values must be changed to the deployed HTTPS URL when hosting the app.

For a fresh project, run only `lumi-setup.sql` and then `seed.sql`; the setup file already contains the current schema changes.

## 2. Create the local environment file

The launcher asks for the two Supabase values when `.env` does not exist. You can also create it yourself:

```powershell
Copy-Item .env.example .env
notepad .env
```

In the Supabase Dashboard, open **Project Settings → API** and copy the Project URL and the **publishable** key. Fill in `.env` as follows:

```dotenv
LUMI_SITE_URL=http://localhost:3001
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

Do not put a Supabase `service_role` key in this project. The app uses the publishable key together with Supabase Auth sessions and database row-level security.

`.env` is local machine configuration. Do not commit a real project URL or key to a public repository.

## 3. Check or install Node.js manually

If Node.js is already installed, open PowerShell and run:

```powershell
node --version
npm --version
```

`node --version` must report `v22` or a later major version. If it reports Node 20 or earlier, use `setup-and-run.ps1` to upgrade it, or install the current Node.js 22 LTS release from [nodejs.org](https://nodejs.org/).

After installing Node.js manually, close and reopen PowerShell so Windows refreshes its `PATH` setting.

## 4. Install and run manually

If you prefer not to use the launcher, run these commands from the project root:

```powershell
npm ci
npm run dev
```

Open <http://localhost:3001>. The default English login page is <http://localhost:3001/en/login>; the Myanmar-language version is <http://localhost:3001/mm/login>.

## Assessment login accounts

`seed.sql` creates the following accounts for assessment and demonstration. They are deliberately included here because this is an academic submission. Do not reuse these passwords in a public deployment.

| Role | Email | Password | Expected destination |
| --- | --- | --- | --- |
| Administrator | `admin@lumicompass.com` | `admin123@` | Admin workspace at `/en/admin` |
| Customer | `winston@twinbrothers.com` | `Kyawhtet123@` | Customer portal at `/en/portal` |

The seeded customer has an approved logistics trial, a pending fleet request, and a support-ticket thread. This makes both the customer portal and administrator approval screens useful immediately after seeding.

## Verify the installation

With the development server running:

1. Visit <http://localhost:3001/en> and confirm that product, Insight, and Manual content loads.
2. Sign in as the customer and open **My ERP services** to view the logistics trial and support ticket.
3. Sign out, then sign in as the administrator and open **Administration**. You should see customers, products, subscription requests, content, and support tools.
4. In a separate private browser window, use the customer login while remaining signed in as admin in the first window to test an approval workflow.

Before submitting or deploying, run these checks from the project root:

```powershell
npm run typecheck
npm run lint
npm run build
```

To test the production server after a successful build:

```powershell
npm run start
```

`npm run start` also uses port 3001.

## Common problems

### `node` or `npm` is not recognized

Close and reopen PowerShell, then run `node --version` again. If it still fails, use the launcher; it detects a missing or unsupported Node.js installation and installs Node 22 LTS.

### The launcher creates `.env` and stops

This means no Supabase Project URL or publishable key was entered. Edit the newly created `.env` file with the values from **Project Settings → API**, save it, then rerun the launcher.

### The page loads but shows no products, or login fails

Check all of the following:

- Both `NEXT_PUBLIC_SUPABASE_*` values in `.env` are present and belong to the same project.
- `lumi-setup.sql` ran successfully before `seed.sql` in Supabase SQL Editor.
- Email sign-in is enabled in Supabase Authentication.
- Email confirmation is disabled for immediate test registration, or the account has confirmed its email.

Restart `npm run dev` after changing `.env`.

### Port 3001 is already in use

Stop the other development server with `Ctrl+C`, or find the process in PowerShell:

```powershell
Get-NetTCPConnection -LocalPort 3001 -ErrorAction SilentlyContinue | Select-Object OwningProcess
```

Stop only the process you identify as the old development server, then run `npm run dev` again.

### The Windows script cannot install Node.js

Run PowerShell normally and accept the Windows administrator prompt. If the PC blocks software installation, install Node.js 22 LTS through the official Node.js website, reopen PowerShell, and run the launcher again. The script needs internet access only when it must install Node.js or download packages.

## Deployment note

For a hosted copy, set `LUMI_SITE_URL` to the public HTTPS origin, update Supabase Site URL and redirect URLs to that origin, and use different administrator credentials. Keep the Supabase publishable key in the deployment platform's environment-variable settings rather than committing `.env`.
