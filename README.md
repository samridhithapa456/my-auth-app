# My Auth App

A full stack authentication starter built with **Next.js 16** and **Auth.js**. Users sign in with their **Google** or **GitHub** account and land on a protected dashboard. Anyone who is not logged in is redirected to the login page.

This is Phase 1 of a larger project: a secure, multi-user SaaS dashboard with a database, role-based access, MFA and cloud deployment.

## Features

- Sign in with **Google** and **GitHub** using OAuth 2.0 / OpenID Connect
- **Protected routes**: `/dashboard` is blocked for logged-out users and redirects to `/login`
- **Secure sessions** handled by Auth.js with signed, httpOnly cookies
- **Sign out** that clears the session and returns to the login page
- Secrets kept in environment variables, never committed to Git
- Clean, responsive UI built with Tailwind CSS

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Authentication | Auth.js (NextAuth v5) |
| Providers | Google OAuth, GitHub OAuth |

## How It Works

1. The user clicks **Continue with Google** or **Continue with GitHub** on `/login`.
2. A server action starts the OAuth flow, and the provider asks the user to approve access.
3. The provider redirects back to `/api/auth/callback/<provider>`, and Auth.js creates a signed session cookie.
4. Middleware checks the session on every request to `/dashboard/*`. No session means a redirect to `/login`.
5. The dashboard reads the session on the server and shows the user's name and email.

The app never sees or stores the user's password.

## Project Structure

```
my-auth-app/
├── app/
│   ├── api/auth/[...nextauth]/route.ts   Auth.js route handlers
│   ├── login/page.tsx                    Login page
│   ├── dashboard/page.tsx                Protected dashboard
│   ├── layout.tsx
│   └── page.tsx
├── auth.ts                               Auth.js configuration (providers, callbacks)
├── middleware.ts                         Route protection
├── .env.example                          Required environment variables
└── package.json
```

## Getting Started

### Prerequisites

- Node.js 20 or newer
- A GitHub account and a Google account (to create OAuth credentials)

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

Copy the example file and fill in your values:

```bash
cp .env.example .env.local
```

```env
AUTH_SECRET=             # generate with: npx auth secret
AUTH_GITHUB_ID=
AUTH_GITHUB_SECRET=
AUTH_GOOGLE_ID=
AUTH_GOOGLE_SECRET=
```

> Never commit `.env.local`. It is already listed in `.gitignore`.

### 4. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Visiting `/dashboard` while logged out sends you to `/login`.

## Security Notes

- OAuth secrets and the session secret live only in `.env.local`
- Sessions are stored in signed, httpOnly cookies, so client-side JavaScript cannot read them
- Protected pages are checked on the server, not only hidden in the UI
- The app never handles user passwords

## Roadmap

- [x] **Phase 1:** OAuth login (Google, GitHub), protected dashboard, sign out
- [ ] **Phase 2:** PostgreSQL + Prisma, persistent users, role-based access (Admin / User)
- [ ] **Phase 3:** Email login, MFA (authenticator app), passkeys (WebAuthn)
- [ ] **Phase 4:** REST API backend (NestJS or FastAPI) and a real dashboard
- [ ] **Phase 5:** Docker, CI/CD with GitHub Actions, deployment on AWS

## Author

**Samridhi Thapa**
B.Tech in Computer Science and Engineering
GitHub: [@samridhithapa456](https://github.com/samridhithapa456)