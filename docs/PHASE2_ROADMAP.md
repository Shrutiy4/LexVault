# LexVault → Healthcare SaaS: Phase 2 Upgrade Roadmap

Categorized against the actual audited codebase (Phase 1). Nothing here requires touching working auth, document CRUD, or family CRUD logic — every item below is additive.

---

## ✅ Already exists — reuse as-is, zero changes

| Item | Where |
|---|---|
| JWT auth via httpOnly cookies | `middleware/authMiddleware.js`, `controllers/authController.js` |
| User / FamilyMember / Document models | `models/` |
| Document CRUD + search (keyword/category/date) | `controllers/documentController.js` |
| Upload (Multer, disk storage, 10MB, jpg/png/webp/pdf) | `middleware/uploadMiddleware.js` |
| Share-link generation with expiry | `Document.generateShareLink()` |
| ZIP export | `exportDocumentsAsZip` |
| Axios `/api` baseURL + `withCredentials` + Vite proxy | `api/axios.js`, `vite.config.js` |
| React Query, Tailwind, shadcn-style UI kit, Framer Motion, toast | **shipped in Module 1** |

## 🔧 Needs improvement — extend existing files

| Item | File(s) touched | Type of change |
|---|---|---|
| Document schema | `models/Document.js` | **Additive fields only**: `favorited`, `archived`, `folder`, `contentHash`, `sharePasswordHash`, `downloadLimit`, `downloadCount`, `fileSize` |
| Document routes/controller | `routes/documentRoutes.js`, `controllers/documentController.js` | **New functions added**, existing functions untouched |
| FamilyMember schema | `models/FamilyMember.js` | **Additive fields**: `permissions`, `isEmergencyContact`, `allergies`, `organDonor` |
| Family routes | `routes/familyRoutes.js` | Add missing `PUT /:id` (currently only list/add/delete exist) |
| Upload flow | `uploadMiddleware.js` + `documentController.js` | Add duplicate-detection hash check before save — existing upload logic path unchanged |
| Share links | `generateShareLink`, `getSharedDocument` | Add optional password + download-limit checks — existing token/expiry logic untouched |
| Frontend pages | `pages/DocumentsPage.jsx`, `pages/UploadPage.jsx` | Migrate to Tailwind + new components — logic (API calls) unchanged |

## 🆕 New modules — new models/routes/controllers, fully additive

| Module | New models | Notes |
|---|---|---|
| Medicines | `Medicine` | Dosage schedule, reminders, missed-dose tracking, expiry |
| Appointments | `Appointment` | Calendar, doctors, hospitals, follow-ups |
| Notifications | `Notification` (or client-only toast queue for v1) | Upload progress, reminders |
| Sessions/Audit | `Session`, `AuditLog` | Login history, device management |
| Vitals/Analytics | `VitalRecord` | Weight, BP, sugar, cholesterol, BMI — feeds Recharts |
| Emergency profile | Additive fields on `User` (`allergies`, `bloodGroup` already exists, `organDonorStatus`, `emergencyContacts[]`) | No new model needed — extends User |
| AI service layer | None (service module, not a model) | Same pattern as CareerHub AI's `aiService.js` — rule-based first, LLM-swappable later |

---

## Suggested build order (dependency-aware, fastest path)

1. ~~Design System + Patient Dashboard~~ ✅ shipped
2. **Document Management upgrades** ← building now (Phase 3 below) — highest-traffic module, and Favorites/Archive/Folders feed directly back into the Dashboard already built
3. Emergency Features (Medical ID + QR) — small, self-contained, high resume/demo impact
4. Family Management upgrades (permissions, caregiver mode) — depends on nothing new
5. Medicines + Appointments (new modules) — largest net-new surface area, do after the core UI patterns are proven
6. Analytics (Vitals + Recharts) — needs Medicines/Appointments data to be meaningful
7. Security hardening (sessions, audit log, 2FA architecture) — do last, once the feature surface is stable

---
