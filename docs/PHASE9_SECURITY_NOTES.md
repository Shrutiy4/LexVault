# Phase 9 Security Module — Known Limitations & Completion Notes

This file is the single source of truth for the scope decisions made in the Security Hardening module, referenced from code comments in `models/User.js`, `models/Session.js`, and `controllers/accountSecurityController.js`.

## 1. Email delivery — not implemented, by necessity

Password reset and email verification token generation, hashing, expiry, and verification are **fully implemented and independently testable**. What's missing is actually emailing the link to the user — that requires a real provider (SendGrid, AWS SES, or SMTP via `nodemailer`) with credentials this environment doesn't have and can't verify.

**Current behavior:** In development (`NODE_ENV !== 'production'`), the raw reset/verification link is returned directly in the API response (`devResetUrl` / `devVerifyUrl` fields) so the entire flow is testable end-to-end without an email provider. In production mode, the link is silently generated but not sent anywhere — **this is a real gap that must be closed before shipping password reset to real users.**

**To complete this:**
1. `npm install nodemailer` (or the SDK for your chosen provider)
2. In `controllers/accountSecurityController.js`, replace the "Production deployment note" comments in `requestPasswordReset` and `requestEmailVerification` with an actual send call
3. Add `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS` (or provider API key) to `.env`

## 2. Session revocation — visibility only, not a hard security boundary

The `Session` model and `/api/security/sessions` endpoints give the user visibility into their login history/devices, and a "revoke" button that marks a session `revoked: true`. **This does not currently invalidate the underlying JWT.** The existing httpOnly-cookie JWT verification in `middleware/authMiddleware.js` was deliberately left untouched by this module — modifying the core token-verification path without a real database to integration-test against was judged too risky for this round.

**To make revocation a real security boundary:**
1. Modify `utils/generateToken.js` to embed a `sessionId` (the new `Session` document's `_id`) in the JWT payload
2. Modify `middleware/authMiddleware.js`'s `protect` function to look up that `sessionId` after verifying the JWT signature, and reject the request (401) if the session is `revoked`
3. This requires careful regression testing against a real MongoDB instance (register → login → access protected route → revoke session → confirm subsequent requests with the old cookie now fail) before shipping

## 3. Two-factor authentication — architecture only

`User.twoFactorEnabled` exists as a schema field. No TOTP secret generation, QR code for authenticator apps, or verification-code endpoint exists yet. This was explicitly scoped as "architecture, not a working flow" given the size of a correct TOTP implementation (secret generation, QR provisioning URI, time-window-tolerant code verification, backup codes) relative to the rest of this module.

**To complete this:** add a `twoFactorSecret` field (encrypted at rest), use a library like `otplib` for TOTP generation/verification, and add `/api/security/2fa/setup` + `/api/security/2fa/verify` endpoints.

## 4. What IS fully real and tested in this module

- Session/device logging on every login and register (fire-and-forget, cannot break auth flow)
- Audit log entries for login, register, logout, document upload, share-link generation
- Password reset token generation → hashing → expiry → verification → password update (full flow, minus delivery)
- Email verification token generation → hashing → expiry → verification (full flow, minus delivery)
- Rate limiting on `/api/auth/login`, `/api/auth/register`, `/api/security/password-reset/*`
- NoSQL injection sanitization (`express-mongo-sanitize`) applied globally
- Security headers via `helmet` (CSP intentionally relaxed — see comment in `server.js` for why)
