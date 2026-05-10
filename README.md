# Employee Management System (EMS)

Full-stack application for employee profiles, DSR (daily status reports), holidays, leaves, permissions-based menus, and HR workflows.

| Layer | Stack |
|--------|--------|
| **Backend** | ASP.NET Core 8, Entity Framework Core 8, SQL Server, JWT Bearer auth, Swagger |
| **Frontend** | React 19, Vite 8, React Router 7, Bootstrap 5, Axios |

---

## Repository layout

```
Employee Management System/
├── backend-dotnet/          # ASP.NET Core Web API
│   ├── Controllers/
│   ├── Services/, Models/, Data/, DTOs/
│   ├── Database/
│   │   ├── Scripts/         # Table DDL (numbered scripts + CreateAllTables.sql)
│   │   └── SeedScripts/     # Reference data & optional seed users
│   ├── appsettings.json
│   └── EmployeeManagement.Api.csproj
└── frontend/                # React SPA (Vite)
    └── src/
```

---

## Prerequisites

- **.NET 8 SDK**
- **Node.js** 18+ (or current LTS) and npm
- **SQL Server** (LocalDB, Express, or full instance) reachable from the machine running the API
- **Visual Studio 2022** (optional, for IIS Express) or run the API with `dotnet run`

---

## Database setup

1. Create an empty database (for example `Employees`), or use one you already configured.

2. Create tables using the scripts under `backend-dotnet/Database/Scripts/`:
   - Either run **`CreateAllTables.sql`** in SSMS (it `:r`‑includes the numbered scripts—your tooling must support SQLCMD-style includes), **or** run the numbered scripts in order (`01_user_types.sql`, `02_users.sql`, … through `16_leaves.sql`).

3. Seed reference data (typical order):
   - `SeedScripts/SeedUserTypes.sql`
   - `SeedScripts/SeedPermissions.sql`
   - `SeedScripts/SeedPermissionMapping.sql`
   - Plus any feature-specific seeds (`SeedDsrPermissions.sql`, `SeedHolidayPermissions.sql`, `SeedLeavePermissions.sql`, etc.)
   - Optional admin-style login: `SeedScripts/SeedAdminAuth.sql` (see comments inside for credentials and prerequisites)

4. Point the API at your database (next section).

---

## Backend configuration

Edit **`backend-dotnet/appsettings.json`** (and **`appsettings.Development.json`** if you use Development overrides):

| Setting | Purpose |
|---------|---------|
| `ConnectionStrings:DefaultConnection` | SQL Server connection string (`Server`, `Database`, auth, `Encrypt`, `TrustServerCertificate`, etc.) |
| `Jwt:Key` | Signing key for JWT (use a long random secret; **rotate for production**) |
| `Jwt:Issuer` / `Jwt:Audience` | JWT metadata (optional tightening for production) |

**ORM notes**

- EF maps tables such as `users`, `auths`, `user_types`, etc. Ensure script names match models (for example `auths`, not `auth`).

## Run the API

From `backend-dotnet/`:

```bash
dotnet restore
dotnet run --launch-profile https
```

Swagger is enabled in Development (see `Program.cs`). Typical **Kestrel** URLs from `Properties/launchSettings.json`:

- HTTPS: `https://localhost:7165`
- HTTP: `http://localhost:5194`

If you use **IIS Express** from Visual Studio, ports come from `launchSettings.json` (example HTTPS SSL port **44381** in that file—your machine may differ).

---

## Frontend configuration

### Install and dev server

From `frontend/`:

```bash
npm install
npm run dev
```

Default Vite dev URL: **`http://localhost:5173`** (allowed by backend CORS in `Program.cs`).

### Point the SPA at your API

Axios base URL is set in **`frontend/src/api/api.js`**:

```js
baseURL: 'https://localhost:44381/api'
```

That matches **IIS Express** HTTPS in the checked-in `launchSettings.json`. If you run Kestrel instead, change this to your URL and include `/api`, for example:

- `https://localhost:7165/api`

Rebuild or refresh after changing it.

### Other scripts

| Command | Description |
|---------|-------------|
| `npm run build` | Production build to `frontend/dist` |
| `npm run preview` | Preview production build locally |
| `npm run lint` | ESLint |

---

## Authentication flow (high level)

1. User signs in via **`POST /api/auth/login`** (see `AuthController`).
2. API returns a JWT; the frontend stores it and sends `Authorization: Bearer <token>` on requests (`api.js` interceptor).
3. Routes and menus use permission codes loaded after login (see `PermissionContext`, seed scripts for `system_permissions` / mappings).

---

## Troubleshooting

| Issue | Things to check |
|-------|------------------|
| SQL connection errors | Server name vs `localhost`, TCP/IP enabled, firewall, login mapped to database, correct catalog name |
| CORS errors | Frontend origin must match `Program.cs` (`http://localhost:5173`); API URL in `api.js` must match actual backend |
| 401 after login | JWT key mismatch, clock skew, wrong issuer/audience, or token not attached |
| Blank API calls | `baseURL` missing `/api` or wrong port (IIS Express vs Kestrel) |

---

## Security reminders for production

- Replace placeholder JWT keys and connection secrets with secure configuration (environment variables, Azure Key Vault, User Secrets for local only).
- Do not commit production passwords or keys.
- Prefer HTTPS everywhere and tighten CORS to known origins.

---

## License

Use and license terms are up to the repository owner; add a `LICENSE` file if you distribute this project.
