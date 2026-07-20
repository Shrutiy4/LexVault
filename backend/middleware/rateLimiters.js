import rateLimit from 'express-rate-limit';

// General ceiling across the whole API — loose enough to never affect normal
// usage, tight enough to blunt basic scraping/abuse.
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests, please try again later.' },
});

// Login/register specifically — brute-force protection. This is the one
// that actually matters for a healthcare app; the general limiter above is
// just baseline hygiene.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many login attempts. Please try again in 15 minutes.' },
});

// Password reset requests — prevents using the reset-request endpoint to
// spam a target's inbox or brute-force-probe which emails are registered.
const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many password reset requests. Please try again later.' },
});

export { generalLimiter, authLimiter, passwordResetLimiter };
