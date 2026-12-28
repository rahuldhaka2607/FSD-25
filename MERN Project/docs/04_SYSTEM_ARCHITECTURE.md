# CampusPlus — System Architecture

## High-Level Architecture

CampusPlus follows a clean three-tier MERN architecture separating presentation, REST business logic, and MongoDB document persistence.

```mermaid
flowchart LR
    Browser["React SPA (Vite + Tailwind + TanStack Query)"]
    Proxy["Same-Origin /api Proxy (Vite Dev / Vercel Rewrites)"]
    API["Express.js REST API (Node.js)"]
    Auth["JWT + RBAC + Zod Middleware"]
    Storage["Storage Adapter (Cloudinary / MongoDB GridFS)"]
    DB["MongoDB Atlas (21 Mongoose Collections)"]

    Browser --> Proxy
    Proxy --> API
    API --> Auth
    Auth --> Storage
    Auth --> DB
    Storage --> DB
```

## Frontend Architecture (`MERN Project/client`)

- **Routing & Code Splitting:** Route-based `React.lazy` bundles under `App.jsx` guarded by `ProtectedRoute` and `PublicOnlyRoute`.
- **State Management:**
  - `AuthContext` manages user session hydration via `GET /api/auth/me`, token storage, and demo switching.
  - `ThemeContext` manages `light`, `dark`, and `system` modes with CSS custom properties (`tokens.css`).
  - `ToastContext` surfaces non-blocking status feedback.
  - `@tanstack/react-query` handles caching, background refetching, and mutation invalidation.
- **Design System:** Calm Academic Workspace tokens (`#F5F8F7` light canvas, `#256D60` sage-teal brand, `#111B1D` dark canvas, `Plus Jakarta Sans` + `Inter`, 8px spacing rhythm).

## Backend Architecture (`MERN Project/server`)

- **Express Pipeline (`src/app.js`):**
  1. `helmet` HTTP security headers (with cross-origin resource policy enabled for file previews).
  2. `cors` restricted to configured `ALLOWED_ORIGINS` with `credentials: true`.
  3. `express-rate-limit` protecting `/api` and `/api/auth` endpoints.
  4. `compression`, JSON/URL-encoded body parsers, and `cookie-parser`.
  5. Role-aware route modules under `/api/*`.
  6. Centralized `notFoundHandler` and `errorHandler` converting Mongoose, Multer, and JWT errors into clean JSON responses.
- **Persistent File Storage (`src/services/storageService.js`):**
  - Accepts multipart uploads in memory via `multer` v2 with extension and size checks.
  - Stores files in **Cloudinary** when credentials are configured, or **MongoDB GridFS** (`campusplus_files` bucket) so uploads survive stateless cloud restarts on Render.

## Security & Demo Isolation

- Passwords are hashed using `bcryptjs` with per-user salts (`saltRounds = 10`).
- JWT verification checks `tokenVersion` against the database so logout and password resets immediately invalidate existing tokens.
- Faculty registrations enter `pending` status until approved by an administrator; public self-registration of `admin` accounts is blocked (`403`).
- Seeded demo accounts carry `isDemo: true`; demonstration administrators cannot modify non-demo users or alter institution-wide security preferences.
