import { z } from 'zod';

// Five independent checks, each contributing one point — used for both the
// live strength meter on Register and could be reused server-side later if
// stricter password policy enforcement is added (currently client-only UX,
// does not change what the backend accepts).
const checks = [
  { label: 'At least 8 characters', test: (v) => v.length >= 8 },
  { label: 'One uppercase letter', test: (v) => /[A-Z]/.test(v) },
  { label: 'One lowercase letter', test: (v) => /[a-z]/.test(v) },
  { label: 'One number', test: (v) => /[0-9]/.test(v) },
  { label: 'One special character', test: (v) => /[^A-Za-z0-9]/.test(v) },
];

export const passwordSchema = z.string().min(6, 'Password must be at least 6 characters');

export const scorePassword = (value) => {
  const results = checks.map((c) => ({ ...c, passed: c.test(value || '') }));
  const score = results.filter((r) => r.passed).length;
  return { score, max: checks.length, results };
};

export const strengthLabel = (score, max) => {
  const ratio = score / max;
  if (ratio >= 0.8) return { label: 'Strong', color: 'success' };
  if (ratio >= 0.5) return { label: 'Medium', color: 'warning' };
  return { label: 'Weak', color: 'destructive' };
};
