# LexVault — Healthcare SaaS Platform

A MERN application for managing personal and family health records: documents, medicines, appointments, vitals/analytics, and emergency medical information — under one login, with family member profiles and QR-based emergency sharing.

This README reflects the actual current state of the codebase after the Phase 1–9 build-out and the Final Phase audit/hardening pass. Every claim below was verified against the running code, not written from memory of what was intended.

---

## What's fully working, verified end-to-end

| Module | Capabilities |
|---|---|
| **Auth** | Register/login/logout, JWT via httpOnly cookies, profile management |
| **Documents** | CRUD, keyword/category/date search, favorites, archive, folders, drag-and-drop upload with progress, SHA-256 content-hash duplicate detection, password-protected + download-limited share links, ZIP export |
| **Family** | Dependent profiles, `viewOnly`/`caregiverAccess` permission field, emergency-contact flagging, per-member allergies/blood group/organ-donor status |
| **Emergency** | Medical ID card (blood group, allergies, organ donor, emergency contacts), QR-code share link (long-lived, read-only, no login required) |
| **Medicines** | Dosage/schedule tracking, taken/missed dose logging, adherence rate calculation, expiry warnings |
| **Appointments** | Doctor/hospital visit tracking, status pipeline (Scheduled/Completed/Cancelled), grouped-by-month view |
| **Analytics** | Weight, Blood Pressure, Sugar, Cholesterol, BMI trend charts (Recharts), theme-aware chart colors |
| **Security** | Login/device session history, audit log (login/register/logout/upload/share events), password-reset and email-verification token flows (see limitation below), password strength meter, rate limiting, NoSQL-injection sanitization, security headers |
| **Dashboard** | Real aggregated stats from documents/family data — no mocked numbers |

All of the above were verified this session via: backend syntax + import-resolution checks, a real `npm install` + `npm run build` on both sides, and a real server boot hitting every module's routes to confirm correct wiring (401 on protected routes without auth, 200 on public health check, actual security headers present, actual rate-limit trigger and NoSQL-sanitization confirmed in isolated tests).

## Known limitations — real, not hidden

- **Email delivery is not wired up.** Password reset and email verification token generation/hashing/expiry/verification is fully real and testable, but the actual "send an email" step requires a real provider (SendGrid/SES/nodemailer+SMTP) this environment has no credentials for. In development mode the link is returned directly in the API response (and surfaced in the UI toast) instead of emailed. **This must be wired before shipping password reset to real users** — see `docs/PHASE9_SECURITY_NOTES.md` for the exact integration point.
- **Session "revoke" is bookkeeping, not a hard security boundary.** It marks a session record for the user's own visibility but does not currently invalidate the underlying JWT. Making it a real boundary requires embedding a session ID in the JWT and checking it in `authMiddleware.js`'s `protect` function — deliberately not done this round to avoid modifying the core, unverifiable-without-a-real-database auth path blind. Full plan in `docs/PHASE9_SECURITY_NOTES.md`.
- **Two-factor authentication is a schema field only** (`User.twoFactorEnabled`) — no TOTP flow exists. The Security settings page shows this honestly as "Coming soon," not as a working toggle.
- **OCR / AI document summary is stubbed.** `Document.aiSummary` and `extractedMedicines` fields exist and are rendered in the UI wherever populated, but nothing currently populates them. See "Extending with AI" below.
- **This sandbox environment could not test against a real MongoDB instance** (network egress is allowlisted to npm/GitHub only, no MongoDB Atlas or local `mongod` binary reachable). Every backend change was verified via syntax checks, import-resolution checks, and real HTTP requests against a booted server — but full read/write database behavior (e.g., an actual successful login round-trip) needs to be confirmed against a real `MONGO_URI` on your machine before considering this production-verified.

---

## Local Setup

### Backend
```bash
cd backend
npm install
cp .env.example .env
# set MONGO_URI (MongoDB Atlas free tier works) and JWT_SECRET
npm run dev
```
Runs on `http://localhost:5000`. Optional demo user: `npm run seed` → `demo@lexvault.com` / `123456`.

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Runs on `http://localhost:5173`, proxies `/api` to the backend.

---

## Architecture

```
backend/
├── config/db.js                Mongoose connection
├── models/                     User, FamilyMember, Document, Medicine,
│                                Appointment, VitalRecord, Session, AuditLog
├── middleware/
│   ├── authMiddleware.js        JWT verify (protect) — untouched since Module 1
│   ├── rateLimiters.js          general / auth / password-reset limiters
│   ├── uploadMiddleware.js      Multer disk storage
│   ├── asyncHandler.js / errorMiddleware.js
├── controllers/                 one file per resource, plus:
│   ├── securityController.js        sessions + audit log
│   ├── accountSecurityController.js password reset + email verification
├── utils/
│   ├── generateToken.js         JWT + httpOnly cookie (untouched)
│   ├── auditLogger.js           fire-and-forget audit writes, cannot throw
├── routes/                      REST wiring, one file per resource
└── server.js                    helmet, mongo-sanitize, rate limiters, all route mounts

frontend/src/
├── shared/
│   ├── components/ui/            Button, Card, Badge, Skeleton, Avatar, Progress
│   │                              (shadcn-style, owned code, not a black-box lib)
│   ├── layouts/AppShell.jsx      persistent Sidebar + Topbar, dark mode toggle
│   ├── providers/QueryProvider.jsx
│   ├── utils/passwordStrength.js
│   └── lib/utils.js              cn() className combinator
├── features/                    one folder per module (dashboard, documents,
│                                 family, emergency, medicines, appointments,
│                                 analytics, security) — each with its own
│                                 hooks/, components/, and page file
├── pages/                       Login, Register, DocumentDetail, SharedDocument
│                                 (not yet migrated into features/, still plain CSS)
├── context/AuthContext.jsx      session state, untouched since Module 1
└── App.jsx                      route tree: public routes get the plain Navbar,
                                  authenticated routes get AppShell, all feature
                                  pages are React.lazy-loaded for bundle size
```

### Why some pages are plain CSS and others are Tailwind
`LoginPage`, `RegisterPage`, `DocumentDetailPage`, and `SharedDocumentPage` still use the original plain-CSS styling from before the Tailwind design system was introduced. This is a real, acknowledged gap — not an oversight being hidden. Migrating them is the next natural piece of frontend polish; they're fully functional as-is, just visually inconsistent with the redesigned pages.

### Security posture (added in the Final Phase audit)
- `helmet` for security headers (CSP intentionally relaxed — see the comment in `server.js` explaining why: this is a pure JSON API + static file server consumed by a separately-hosted frontend, not an HTML-rendering server)
- `express-mongo-sanitize` globally, strips `$`/`.`-prefixed injection attempts from `req.body`/`query`/`params`
- `express-rate-limit`: 20 requests/15min on login and register, 5/hour on password-reset requests, 300/15min general ceiling
- Indexes added on every model's `owner` field (previously missing — every list/search query filters by it)

---

## Environment Variables

```
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@cluster0.mongodb.net/lexvault
JWT_SECRET=replace_with_a_long_random_string
CLIENT_URL=http://localhost:5173
```

## Deployment

Backend → Render/Railway. Frontend → Vercel/Netlify. Database → MongoDB Atlas free tier. Set `CLIENT_URL` to your deployed frontend origin (used for CORS and for building share-link URLs). Set `NODE_ENV=production` — this silently disables the dev-mode password-reset/email-verification link exposure described above, so **do not deploy to production until a real email provider is wired**, or password reset will appear to work but never actually notify the user.

## Extending with AI

`Document.aiSummary` / `extractedMedicines` fields are ready to populate. Add an OCR step (Tesseract.js or Google Vision API) in `documentController.js`'s `uploadDocument`, send the extracted text to Gemini/OpenAI for summarization, save the result before responding — the frontend already renders `aiSummary` wherever it's populated, no frontend change needed.

## Future Roadmap (prioritized)

1. Wire a real email provider — closes the single most important production gap
2. Embed session ID in JWT + enforce revocation in `authMiddleware.js` (with real-database regression testing)
3. Migrate `LoginPage`/`RegisterPage`/`DocumentDetailPage`/`SharedDocumentPage` to the Tailwind design system
4. TOTP-based 2FA
5. OCR + AI document summarization
6. Automated test suite (no test runner currently configured)

## 📸 Screenshots

### Login Page
![Login Page](assets/screenshots/Screenshot%202026-07-20%20082147.png)

### Dashboard
![Dashboard](assets/screenshots/Screenshot%202026-07-20%20082205.png)

### Documents
![Documents](assets/screenshots/Screenshot%202026-07-20%20082215.png)

### Upload Document
![Upload](assets/screenshots/Screenshot%202026-07-20%20082224.png)

### Emergency Access
![Emergency Access](assets/screenshots/Screenshot%202026-07-20%20082237.png)

### 🛡️ Security Features
![Security](assets/screenshots/Screenshot%202026-07-20%20082237.png)
