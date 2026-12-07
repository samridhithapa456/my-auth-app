# My Auth App

A full stack authentication app built with **Next.js 16**, **Auth.js**, **Prisma** and **PostgreSQL**. Users sign in with **Google**, **GitHub** or a **passkey**, are saved in a database, and get a role (`USER` or `ADMIN`). Access to pages and API routes is enforced on the server.

This is a work in progress toward a larger project: a secure, multi-user SaaS dashboard with MFA, a REST API and cloud deployment.

## Features

**Authentication**
- Sign in with **Google** and **GitHub** using OAuth 2.0 / OpenID Connect
- **Passkeys (WebAuthn):** signed-in users can add a passkey and later sign in with a fingerprint, face unlock or device PIN (uses the experimental Auth.js Passkey provider)
- **Persistent users:** accounts are stored in PostgreSQL through the Auth.js Prisma adapter
- **Secure sessions** using signed, httpOnly JWT cookies

**Access control**
- **Role-based access control (RBAC)** with `USER` and `ADMIN` roles
- **Protected routes:** `/dashboard` requires login, and `/admin` requires the `ADMIN` role
- **Defense in depth:** roles are checked in the route proxy and again inside the admin page
- **Server-side authorization:** every role change re-checks the caller's role in the database, not just the session cookie
- **Self-demotion protection:** an admin cannot change their own role, so the app always keeps at least one admin

**Admin tools**
- **Admin panel** listing all registered users with their role and join date
- **Role management:** admins can promote or demote other users from a dropdown
- **Audit log:** every role change is recorded (who, whom, old role, new role, when) in the same database transaction as the change
- **Two-factor authentication for admins:** authenticator-app (TOTP) setup with a QR code, one-time backup codes, and a verification step before the admin panel

**REST API and dashboard**
- **Notes:** each user can create, tick off and delete their own notes from the dashboard
- **REST API** at `/api/notes` backed by the same database, so the dashboard and any other client use one backend
- **Per-user data isolation:** every query filters by the caller's id, so nobody can read or change another person's notes, even by guessing an id
- **Personal API keys:** create and revoke keys on the dashboard, then call the API from scripts with `Authorization: Bearer sk_live_...`. Only a SHA-256 hash of each key is stored, and the full key is shown once
- **API documentation** page at `/docs` with ready-to-copy examples
- **Rate limiting** of 60 API requests per minute per user, with a `429` response and `Retry-After` header
- **Input validation** with Zod on every write
- **Security overview:** the dashboard shows your sign-in methods, passkeys, two-factor status (admins) and your last sign-ins, recorded through the Auth.js `signIn` event

**Security hardening**
- Security headers, Zod input validation and rate limiting on sensitive actions
- Secrets kept in environment variables, never committed to Git

**Design**
- Responsive UI with a light and dark theme, built with Tailwind CSS v4 and shared components

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Authentication | Auth.js (NextAuth v5), Google and GitHub OAuth |
| Database | PostgreSQL (Neon) |
| ORM | Prisma 7 with the `pg` driver adapter |
| MFA | TOTP with `otpauth`, QR codes with `qrcode`, AES-256-GCM for secrets at rest |
| Validation | Zod |
| Passkeys | WebAuthn via the Auth.js Passkey provider (experimental) and SimpleWebAuthn |
| Containers | Docker and Docker Compose |
| CI | GitHub Actions (lint and build on every push) |
| Hosting | Vercel |

## How It Works

1. The user clicks **Continue with Google** or **Continue with GitHub** on `/login`, or signs in with a passkey.
2. After the provider approves the login, Auth.js creates (or finds) the user in PostgreSQL through the Prisma adapter. New users get the `USER` role by default.
3. The user's id and role are copied into a signed JWT session cookie.
4. The route proxy checks that cookie on every request to `/dashboard/*` and `/admin/*`. Logged-out users go to `/login`, and non-admins are redirected away from `/admin`.
5. The admin page checks the role again in the database before loading any data.
6. When an admin changes a role, a server action validates the input, confirms the caller is still an admin, blocks changes to their own account, then updates the user and writes the audit entry in one transaction.
7. The API routes under `/api/notes` call `authorizeApi()`. It accepts either a personal API key or the signed-in session, applies the rate limit, returns `401` if nobody is identified, and every query is scoped to that user.

The app never sees or stores user passwords.

## REST API

All routes need authentication and return JSON. Authenticate with a personal API key (`Authorization: Bearer sk_live_...`) or, in the browser, your signed-in session. Errors look like `{ "error": "message" }`.

| Method | Route | Body | Description |
|---|---|---|---|
| `GET` | `/api/notes` | none | List my notes, newest first |
| `POST` | `/api/notes` | `{ "title": "...", "body": "..." }` | Create a note (`title` required, max 120 characters) |
| `GET` | `/api/notes/:id` | none | Get one of my notes |
| `PATCH` | `/api/notes/:id` | any of `title`, `body`, `done` | Update a note |
| `DELETE` | `/api/notes/:id` | none | Delete a note |

Status codes: `200` OK, `201` created, `400` invalid input, `401` not authenticated, `404` not found (including notes that belong to someone else), `429` too many requests (60 per minute per user).

Try it from the browser console while signed in:

```js
fetch('/api/notes').then(r => r.json()).then(console.log)
```

### API keys

Create keys in the **API keys** panel on the dashboard (up to 5 active keys). The full key is shown once, and only its hash is stored. Use it from any program:

```bash
curl http://localhost:3000/api/notes -H "Authorization: Bearer sk_live_your_key"
```

Keys are managed through `/api/keys` (list, create) and `/api/keys/:id` (revoke). Those routes accept a signed-in session only, so an API key can never create or revoke other keys. The full reference is served at `/docs`.

## Project Structure

```
my-auth-app/
├── app/
│   ├── api/auth/[...nextauth]/route.ts   Auth.js route handlers
│   ├── api/notes/route.ts                GET list, POST create
│   ├── api/notes/[id]/route.ts           GET, PATCH, DELETE one note
│   ├── api/keys/route.ts                 List and create API keys (session only)
│   ├── api/keys/[id]/route.ts            Revoke an API key
│   ├── docs/page.tsx                     Public API documentation
│   ├── components/                       Shared UI: app shell, brand, icons, role badge
│   ├── login/page.tsx                    Login page
│   ├── login/passkey-sign-in.tsx         "Sign in with a passkey" button
│   ├── dashboard/page.tsx                Dashboard (account, passkeys, notes)
│   ├── dashboard/notes.tsx               Notes list and form (client component)
│   ├── dashboard/api-keys.tsx            API keys panel (client component)
│   ├── dashboard/security-overview.tsx   Sign-in methods and recent sign-ins
│   ├── dashboard/add-passkey-button.tsx  "Add a passkey" button
│   ├── admin/page.tsx                    Admin-only user list, role dropdowns, audit log
│   ├── admin/actions.ts                  Server action that changes roles
│   ├── admin/mfa/setup/                  QR code and backup codes (first-time setup)
│   ├── admin/mfa/verify/                 Code check before the admin panel
│   ├── admin/mfa/actions.ts              Server actions for MFA setup and verification
│   ├── globals.css                       Design tokens and shared styles
│   ├── layout.tsx
│   └── page.tsx                          Landing page
├── lib/
│   ├── prisma.ts                         Prisma client (singleton)
│   ├── api-auth.ts                       Identifies the caller (API key or session) and rate limits
│   ├── api-keys.ts                       Key generation and hashing
│   ├── admin-guard.ts                    Checks login, admin role and MFA in one place
│   ├── mfa.ts                            TOTP, backup codes and the signed MFA cookie
│   ├── crypto.ts                         AES-256-GCM encryption for MFA secrets
│   └── rate-limit.ts                     Simple in-memory rate limiter
├── prisma/
│   ├── schema.prisma                     Models: User, Account, Session, AuditLog, BackupCode, Authenticator, Note, ApiKey, LoginEvent
│   └── migrations/                       SQL migrations
├── prisma7.config.ts                     Prisma CLI configuration
├── auth.config.ts                        Providers and callbacks (no database access)
├── auth.ts                               Full Auth.js setup with Prisma adapter
├── proxy.ts                              Route protection
├── next-auth.d.ts                        Type additions for role and id
├── Dockerfile                            Multi-stage production image
├── docker-compose.yml                    App, migrations and PostgreSQL
├── .github/workflows/ci.yml              Lint and build on every push
├── .env.example                          Required environment variables
└── package.json
```

`auth.config.ts` is kept separate from `auth.ts` so the route proxy can use the lightweight config without importing the database client.

## Getting Started

### Prerequisites

- Node.js 20.19 or newer
- A PostgreSQL database (a free [Neon](https://neon.com) project works)
- A GitHub account and a Google account to create OAuth credentials

### 1. Clone and install

```bash
git clone https://github.com/samridhithapa456/my-auth-app.git
cd my-auth-app
npm install
```

### 2. Create OAuth credentials

**GitHub:** Settings → Developer settings → OAuth Apps → New OAuth App
- Homepage URL: `http://localhost:3000`
- Authorization callback URL: `http://localhost:3000/api/auth/callback/github`

**Google:** Google Cloud Console → Google Auth Platform → Clients → Create client (Web application)
- Authorized JavaScript origins: `http://localhost:3000`
- Authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
- While the app is in testing mode, add your own email under **Audience → Test users**

### 3. Set environment variables

```bash
cp .env.example .env.local
```

```env
AUTH_SECRET=             # generate with: npx auth secret
AUTH_GITHUB_ID=
AUTH_GITHUB_SECRET=
AUTH_GOOGLE_ID=
AUTH_GOOGLE_SECRET=
DATABASE_URL=            # PostgreSQL connection string
MFA_ENCRYPTION_KEY=      # 32 random bytes, base64. Generate with:
                         # node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

> Never commit `.env` or `.env.local`. Both hold secrets and must stay out of Git.

### 4. Set up the database

```bash
npx prisma migrate deploy --config prisma7.config.ts
npx prisma generate --config prisma7.config.ts
```

This creates the tables from the files in `prisma/migrations` and generates the Prisma client. When you change `schema.prisma` during development, use `npx prisma migrate dev --name your_change --config prisma7.config.ts` to create a new migration.

### 5. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Visiting `/dashboard` while logged out sends you to `/login`.

### 6. Create the first admin

New users start as `USER`. The first admin has to be created by hand. Open the SQL editor of your database (or Prisma Studio), set your user's `role` to `ADMIN`, then sign out and sign in again. After that, admins can change other users' roles from `/admin`:

```sql
update "User" set role = 'ADMIN' where email = 'you@example.com';
```

### 7. Set up two-factor authentication

The first time an admin opens `/admin`, they are sent to `/admin/mfa/setup`. Scan the QR code with an authenticator app (Google Authenticator, Microsoft Authenticator or Authy), enter the 6-digit code, and save the backup codes shown. On later logins, `/admin` asks for a code (or one backup code) before it opens.

If an admin loses both their phone and their backup codes, reset their MFA directly in the database and set it up again:

```sql
update "User" set "totpEnabled" = false, "totpSecret" = null
where email = 'admin@example.com';
```

### 8. Add a passkey (optional)

Sign in with Google or GitHub, then click **Add a passkey** on the dashboard and approve the prompt (Windows Hello, fingerprint, or a phone). After that, the login page's **Sign in with a passkey** button works. Passkeys are tied to the site's domain, so a passkey created on `localhost` will not work on a deployed site, and you register a new one there.

## Run with Docker

Docker runs the app and a local PostgreSQL database together, so nothing else needs to be installed.

1. Copy `.env.docker.example` to `.env.docker` and fill in the OAuth keys, `AUTH_SECRET` and `MFA_ENCRYPTION_KEY`.
2. Stop `npm run dev` if it is running, because both use port 3000.
3. Start everything:

   ```bash
   docker compose up --build
   ```

4. Open [http://localhost:3000](http://localhost:3000). The `migrate` service creates the tables before the app starts.

The image is built in stages (install, build, run) and the final stage runs as a non-root user. The database lives in a Docker volume, so it survives restarts. Remove it with `docker compose down -v`.

## Continuous integration

`.github/workflows/ci.yml` runs on every push and pull request. It installs dependencies, runs the linter, and builds the app (which also type-checks it). The build uses placeholder environment values, so no real secrets are stored in GitHub.

## Deployment (Vercel)

1. Push the repository to GitHub and import it in Vercel (**Add New → Project**, then pick the repository).
2. Create a separate production database (for example a second Neon project) and add these environment variables in **Settings → Environment Variables**:
   - `DATABASE_URL` (production database, ending in `sslmode=verify-full`)
   - `AUTH_SECRET` and `MFA_ENCRYPTION_KEY` (new values, not the ones used locally)
   - `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`
3. Create a second GitHub OAuth App for production, since one app allows only one callback URL:
   - Homepage URL: your live address
   - Callback URL: `https://YOUR-URL/api/auth/callback/github`
4. In Google Cloud, add `https://YOUR-URL` to **Authorized JavaScript origins** and `https://YOUR-URL/api/auth/callback/google` to **Authorized redirect URIs**. Keep the localhost entries.
5. Apply the migrations to the production database from your computer, in a fresh terminal so the value does not leak into later commands:

   ```powershell
   $env:DATABASE_URL = "your-production-connection-string"
   npx prisma migrate deploy --config prisma7.config.ts
   ```

   Do this **before** deploying code that uses a new table.
6. Redeploy. Environment variable changes only apply to new deployments.
7. Sign in once on the live site, promote your account to `ADMIN` in the production database, sign out and in again, then set up two-factor authentication and a passkey for the live address.

## Security Notes

- OAuth secrets, the session secret and the database URL live only in environment variables
- Sessions are stored in signed, httpOnly cookies, so client-side JavaScript cannot read them
- Role checks happen on the server (route proxy, page and server action), not only in the UI
- Role changes re-read the caller's role from the database, so a demoted admin loses access immediately even with an old session cookie
- Submitted values (roles, note fields) are validated on the server before anything is written
- API routes check the caller on every request and scope each query to that user's id
- API keys are random, shown once, stored only as SHA-256 hashes, revocable at any time, and cannot manage other keys
- Authenticator secrets are encrypted at rest (AES-256-GCM), and backup codes are stored only as SHA-256 hashes
- Each backup code works once, and marking it used is a single atomic database update
- The "MFA passed" cookie is HMAC-signed, httpOnly, SameSite=Strict, tied to the user, and expires after 12 hours
- MFA is enforced in the admin page and again in the role-change server action, so calling the action directly does not bypass it
- Code attempts and role changes are rate limited. The limiter keeps its counters in memory, so on a serverless host each instance counts separately. A shared store such as Upstash Redis is the planned upgrade
- Security headers: `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`
- Passkeys are added only by a signed-in user, so each one is tied to an existing account, and only public keys are stored in the database
- The Auth.js Passkey provider is still marked experimental by its maintainers, so treat that part as a demonstration
- The app never handles user passwords

## Roadmap

- [x] **Phase 1:** OAuth login (Google, GitHub), protected dashboard, sign out
- [x] **Phase 2:** PostgreSQL + Prisma, persistent users, role-based access, admin page
  - [x] Admin UI to change user roles, with an audit log
- [x] **Phase 3:** Security hardening
  - [x] Security headers, Zod input validation, rate limiting
  - [x] MFA for admins (authenticator app, encrypted secrets, backup codes)
  - [x] Passkeys (WebAuthn, experimental Auth.js provider)
- [ ] **Phase 4:** REST API backend and a real dashboard
  - [x] Notes REST API and dashboard section
  - [x] Redesigned interface with light and dark themes
  - [x] Deployed on Vercel with a production database
  - [x] Personal API keys for calling the API from scripts
  - [x] Login activity and security overview
  - [ ] Shared rate limiter (Upstash Redis)
- [ ] **Phase 5:** Containers, CI/CD and cloud
  - [x] Dockerfile and Docker Compose setup
  - [x] GitHub Actions workflow (lint and build)
  - [ ] Deployment on AWS

## Author

**Samridhi Thapa**
B.Tech in Computer Science and Engineering
GitHub: [@samridhithapa456](https://github.com/samridhithapa456)