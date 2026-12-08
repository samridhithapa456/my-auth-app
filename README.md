# My Auth App 🔐

A full-stack authentication application built with **Next.js 16, TypeScript, Auth.js, Prisma 7, and PostgreSQL**.

My Auth App provides multiple secure sign-in methods, including **Google OAuth, GitHub OAuth, and Passkey authentication (WebAuthn)**. It also includes role-based access control, a personalized dashboard, admin management, two-factor authentication for administrators, and a database-backed Notes feature with REST API support.

The project focuses on building a secure, scalable, and user-friendly authentication system.

---

**Live demo:** https://my-auth-app-flame.vercel.app

## ✨ Features

### 🔑 Authentication

- **Google Authentication:** Sign in securely using a Google account.
- **GitHub Authentication:** Authenticate using GitHub OAuth.
- **Passkey Authentication:** Register and sign in using device-based passkeys through WebAuthn.
- **Persistent User Accounts:** User profiles and connected OAuth accounts are stored in PostgreSQL.
- **JWT Sessions:** Authentication sessions use signed JWT cookies.
- **Sign Out:** Securely end the current session.

### 🛡️ Authorization & Access Control

- **Role-Based Access Control (RBAC):** Supports `USER` and `ADMIN` roles.
- **Protected Dashboard:** Only authenticated users can access the dashboard.
- **Admin-Only Routes:** Administrative pages are restricted to users with the `ADMIN` role.
- **Server-Side Authorization:** Access permissions are checked on the server.
- **Role Management:** Administrators can manage user roles.
- **Audit Logging:** Administrative role changes are recorded.

### 🔐 Admin Security

- **Two-Factor Authentication (2FA):** TOTP-based authentication for administrators.
- **QR Code Setup:** Configure an authenticator application by scanning a QR code.
- **Backup Codes:** Recovery codes are generated for MFA access.
- **MFA Verification:** Additional verification is required before accessing protected admin functionality.

### 📊 User Dashboard

- Personalized dashboard displaying account information.
- Displays the user's assigned role.
- Shows registered passkey count.
- Allows users to register additional passkeys.
- Notes management with database persistence.
- Sign-out functionality.

### 📝 Notes & REST API

- Create personal notes.
- View saved notes.
- Update note content and completion status.
- Delete notes.
- REST API endpoints backed by PostgreSQL.
- User-specific data access.

### 🎨 User Interface

- Responsive application layout.
- Clean and modern interface.
- Shared UI components.
- Tailwind CSS styling.

---

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 |
| Language | TypeScript |
| UI Library | React 19 |
| Styling | Tailwind CSS v4 |
| Authentication | Auth.js / NextAuth v5 |
| OAuth Providers | Google & GitHub |
| Passkey Authentication | WebAuthn |
| Database | PostgreSQL (Neon) |
| ORM | Prisma 7 |
| Database Adapter | Prisma PostgreSQL Adapter |
| Validation | Zod |
| MFA | TOTP with OTPAuth |
| QR Code | QRCode |
| Package Manager | npm |

---

## ⚙️ How It Works

1. A user opens the login page and chooses Google, GitHub, or Passkey authentication.
2. Auth.js handles the authentication process.
3. After successful authentication, the user account and connected provider information are stored in PostgreSQL using the Prisma Adapter.
4. New users receive the default `USER` role.
5. A signed JWT session is created for the authenticated user.
6. The application checks authentication and authorization before allowing access to protected pages.
7. Administrators can access the admin panel and manage user roles.
8. Admin access requires additional MFA verification.
9. Users can manage their personal notes through the dashboard and REST API.

**Note:** The application does not collect or store users' Google or GitHub passwords.

---

## 📁 Project Structure

```text
my-auth-app/
│
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   └── [...nextauth]/
│   │   │       └── route.ts
│   │   └── notes/
│   │       ├── route.ts
│   │       └── [id]/
│   │           └── route.ts
│   │
│   ├── components/
│   │   ├── app-shell.tsx
│   │   ├── brand.tsx
│   │   ├── icons.tsx
│   │   └── role-badge.tsx
│   │
│   ├── login/
│   │   ├── page.tsx
│   │   └── passkey-sign-in.tsx
│   │
│   ├── dashboard/
│   │   ├── page.tsx
│   │   ├── notes.tsx
│   │   └── add-passkey-button.tsx
│   │
│   ├── admin/
│   │   ├── page.tsx
│   │   ├── actions.ts
│   │   └── mfa/
│   │       ├── setup/
│   │       ├── verify/
│   │       └── actions.ts
│   │
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
│
├── lib/
│   ├── prisma.ts
│   └── ...
│
├── prisma/
│   ├── schema.prisma
│   └── migrations/
│
├── generated/
│   └── prisma/
│
├── auth.ts
├── auth.config.ts
├── proxy.ts
├── prisma7.config.ts
├── next-auth.d.ts
├── package.json
├── package-lock.json
└── README.md
```

---

## 🚀 Getting Started

Follow these steps to run the project locally.

### Prerequisites

Make sure you have installed:

- Node.js 20.19 or newer
- npm
- Git
- PostgreSQL database (Neon is supported)
- Google account for OAuth setup
- GitHub account for OAuth setup

### 1. Clone the Repository

```bash
git clone https://github.com/samridhithapa456/my-auth-app.git
```

Move into the project directory:

```bash
cd my-auth-app
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the root directory.

Add the following variables:

```env
AUTH_SECRET=your_auth_secret

AUTH_GITHUB_ID=your_github_client_id
AUTH_GITHUB_SECRET=your_github_client_secret

AUTH_GOOGLE_ID=your_google_client_id
AUTH_GOOGLE_SECRET=your_google_client_secret

DATABASE_URL=your_postgresql_connection_string
```

Generate an Auth.js secret using:

```bash
npx auth secret
```

Replace the example values with your actual credentials.

**Important:** Never upload `.env`, `.env.local`, OAuth secrets, database passwords, or other private credentials to GitHub.

### 4. Configure GitHub OAuth

1. Open GitHub.
2. Go to Settings → Developer Settings → OAuth Apps.
3. Create a new OAuth application.
4. Set the Homepage URL:

```text
http://localhost:3000
```

5. Set the Authorization Callback URL:

```text
http://localhost:3000/api/auth/callback/github
```

6. Copy the Client ID and Client Secret into `.env.local`.

### 5. Configure Google OAuth

1. Open Google Cloud Console.
2. Create or select a Google Cloud project.
3. Configure the OAuth consent screen.
4. Create an OAuth Client ID for a Web Application.
5. Add this Authorized JavaScript Origin:

```text
http://localhost:3000
```

6. Add this Authorized Redirect URI:

```text
http://localhost:3000/api/auth/callback/google
```

7. Copy the Client ID and Client Secret into `.env.local`.

### 6. Configure the Database

The project uses PostgreSQL with Neon and Prisma.

Add your Neon PostgreSQL connection string to `DATABASE_URL`.

Run the database migrations:

```bash
npx prisma migrate deploy --config prisma7.config.ts
```

Generate the Prisma Client:

```bash
npx prisma generate --config prisma7.config.ts
```

To inspect database records locally, run:

```bash
npx prisma studio --config prisma7.config.ts
```

### 7. Run the Development Server

```bash
npm run dev
```

Open the application:

```text
http://localhost:3000
```

You can now test Google, GitHub, and Passkey authentication.

---

## 🗄️ Database

The application uses **Neon PostgreSQL** for persistent data storage and **Prisma ORM** for database operations.

Important database models include:

| Model | Purpose |
|---|---|
| User | Stores registered user information and roles |
| Account | Stores linked OAuth provider accounts |
| Session | Supports session-related database records |
| Authenticator | Stores registered WebAuthn credentials |
| VerificationToken | Stores verification tokens |
| BackupCode | Stores hashed MFA recovery codes |
| AuditLog | Records administrative role changes |
| Note | Stores user-specific notes |

The project maintains separate local and production database environments.

---

## 🔒 Security Practices

- OAuth-based authentication.
- Signed JWT session cookies.
- Server-side route protection.
- Role-based authorization.
- WebAuthn-based passkey authentication.
- Additional MFA verification for administrators.
- Environment-based secret management.
- Database-backed user and authenticator records.
- User-specific access to notes.

---

## 🛣️ Future Improvements

- Production deployment and environment configuration.
- Additional authentication and account security options.
- Improved authentication activity monitoring.
- More advanced admin dashboard features.
- Expanded API functionality.
- Automated testing and deployment improvements.

---

## 👩‍💻 Author

**Samridhi Thapa**

GitHub: [@samridhithapa456](https://github.com/samridhithapa456)

---

## 📄 License

This project is currently developed for learning and development purposes. A formal open-source license can be added when the project is ready for public distribution.

---

⭐ If you find this project interesting, consider giving the repository a star!
