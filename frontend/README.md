# TrustTrail frontend

The React/Vite frontend is a browser-only prototype. It uses bundled sample project data and an in-memory demo store; refreshing the page resets the demo. No backend, server, database, or real donation transaction is required.

## Install and run

From the repository root:

```powershell
npm install
npm run dev --workspace=frontend
```

Or from this `frontend` folder:

```powershell
npm install
npm run dev
```

Vite prints a local URL (normally `http://localhost:5173`). Stop the development server with `Ctrl+C`.

## Validate

From the repository root:

```powershell
npm run build --workspace=frontend
npm run lint --workspace=frontend
```

## Demo routes

- `/` — Welcome page with separate donor and NGO sign-in paths and an NGO partnership application.
- `/explore` — Browse active projects created by NGO accounts and the sample campaigns; search, filter, and donate.
- `/account` — One donor account page with Sign in and Create account tabs.
- `/projects/1` — Sample project details, donation dialog, milestone trail, and report form.
- `/register` — Redirects to the Create account tab on `/account`. NGOs cannot self-register.
- `/login?account=donor` — Redirects to the Sign in tab on `/account`.
- `/login?account=ngo` — NGO sign-in with the one-time password or current password issued by an administrator.
- `/admin-access` — Explains why administrator sign-in is unavailable in this frontend-only demo.
- `/impact` — Sample donations, updates, refund flow, and receipt export.
- `/#ngo-partner` — Submit an NGO partner application, including an optional in-person verification request.
- `/ngo` — Provisioned NGO dashboard. New NGOs upload registration documents and wait for admin approval before creating projects.
- `/ngo/projects/:id` — Create and manage your projects and milestones, submit evidence, record expenses, and request withdrawals.
- `/admin` — Admin dashboard route, currently unavailable without secure administrator authentication.
- `/styleguide` — Internal component showcase in light and dark themes (not linked from Explore).

NGO applications, donor account status, account provisioning, one-time passwords, verification decisions, projects, and uploaded file names are in-memory demo data and reset on refresh. File contents are not uploaded or stored. Only the MetaMask connector is offered, and wallet connection does not send transactions.

### Sample NGO login

Use `/login?account=ngo` with this preconfigured demo account to explore the NGO dashboard:

- Email: `amina@hopebridge.demo`
- Password: `TrustTrailDemo2026!`

This is public sample data for local UI testing only, not a real or secure account.

**Security limitation:** This is a frontend-only prototype. Client-side role checks are not real access control, and environment variables prefixed with `VITE_` are included in browser code. No administrator password or login is configured in this demo. Do not use it for real NGO records, passwords, files, or fraud prevention. Production access control and secure file handling require a trusted backend.
