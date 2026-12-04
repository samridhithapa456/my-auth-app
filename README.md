# My Auth App

A full stack authentication app built with **Next.js 16**, **Auth.js**, **Prisma** and **PostgreSQL**. Users sign in with **Google** or **GitHub**, are saved in a database, and get a role (`USER` or `ADMIN`). Access to pages is enforced on the server based on that role.

This is an early phase of a larger project: a secure, multi-user SaaS dashboard with MFA, a REST API and cloud deployment.

## Features

- Sign in with **Google** and **GitHub** using OAuth 2.0 / OpenID Connect
- **Persistent users**: accounts are stored in PostgreSQL through the Auth.js Prisma adapter
- **Role-based access control (RBAC)** with `USER` and `ADMIN` roles
- **Protected routes**: `/dashboard` requires login, and `/admin` requires the `ADMIN` role
- **Defense in depth**: roles are checked in the route proxy and again inside the admin page
- **Admin panel** that lists all registered users with their role and join date
- **Role management**: admins can promote or demote other users from a dropdown
- **Server-side authorization**: every role change re-checks the caller's role in the database, not just the session cookie
- **Self-demotion protection**: an admin cannot change their own role, so the app always keeps at least one admin
- **Audit log**: every role change is recorded (who, whom, old role, new role, when) in the same database transaction as the change
- **Secure sessions** using signed, httpOnly JWT cookies
- Secrets kept in environment variables, never committed to Git

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Authentication | Auth.js (NextAuth v5), Google and GitHub OAuth |
| Database | PostgreSQL (Neon) |
| ORM | Prisma 7 with the `pg` driver adapter |

## How It Works

1. The user clicks **Continue with Google** or **Continue with GitHub** on `/login`.
2. After the provider approves the login, Auth.js creates (or finds) the user in PostgreSQL through the Prisma adapter. New users get the `USER` role by default.
3. The user's id and role are copied into a signed JWT session cookie.
4. The route proxy checks that cookie on every request to `/dashboard/*` and `/admin/*`. Logged-out users go to `/login`, and non-admins are redirected away from `/admin`.
5. The admin page checks the role again in the database before loading any data.
6. When an admin changes a role, a server action validates the input, confirms the caller is still an admin, blocks changes to their own account, then updates the user and writes the audit entry in one transaction.

The app never sees or stores user passwords.

## Project Structure

```
my-auth-app/
├── app/
│   ├── api/auth/[...nextauth]/route.ts   Auth.js route handlers
│   ├── login/page.tsx                    Login page
│   ├── dashboard/page.tsx                Dashboard (shows name, email, role)
│   ├── admin/page.tsx                    Admin-only user list, role dropdowns, audit log
│   ├── admin/actions.ts                  Server action that changes roles
│   ├── layout.tsx
│   └── page.tsx
├── lib/prisma.ts                         Prisma client (singleton)
├── prisma/schema.prisma                  Database schema (User, Account, Session, AuditLog, Role)
├── prisma.config.ts                      Prisma CLI configuration
├── auth.config.ts                        Providers and callbacks (no database access)
├── auth.ts                               Full Auth.js setup with Prisma adapter
├── proxy.ts                              Route protection
├── next-auth.d.ts                        Type additions for role and id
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
```

> Never commit `.env.local`. It is listed in `.gitignore`.

### 4. Set up the database

```bash
npx prisma migrate dev --name init
```

This creates the tables and generates the Prisma client.

### 5. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Visiting `/dashboard` while logged out sends you to `/login`.

### 6. Create the first admin

New users start as `USER`. The first admin has to be created by hand. Open Prisma Studio, set your user's `role` to `ADMIN`, then sign out and sign in again. After that, admins can change other users' roles from `/admin`:

```bash
npx prisma studio
```

## Security Notes

- OAuth secrets, the session secret and the database URL live only in `.env.local`
- Sessions are stored in signed, httpOnly cookies, so client-side JavaScript cannot read them
- Role checks happen on the server (route proxy, page and server action), not only in the UI
- Role changes re-read the caller's role from the database, so a demoted admin loses access immediately even with an old session cookie
- Submitted role values are validated on the server before anything is written
- The app never handles user passwords

## Roadmap

- [x] **Phase 1:** OAuth login (Google, GitHub), protected dashboard, sign out
- [x] **Phase 2:** PostgreSQL + Prisma, persistent users, role-based access, admin page
  - [x] Admin UI to change user roles, with an audit log
- [ ] **Phase 3:** Rate limiting, security headers, MFA (authenticator app), passkeys (WebAuthn)
- [ ] **Phase 4:** REST API backend and a real dashboard
- [ ] **Phase 5:** Docker, CI/CD with GitHub Actions, deployment on AWS

## Author

**Samridhi Thapa**
B.Tech in Computer Science and Engineering
GitHub: [@samridhithapa456](https://github.com/samridhithapa456)