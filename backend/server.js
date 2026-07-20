import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import mongoSanitize from 'express-mongo-sanitize';

import connectDB from './config/db.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import { generalLimiter, authLimiter, passwordResetLimiter } from './middleware/rateLimiters.js';
import authRoutes from './routes/authRoutes.js';
import familyRoutes from './routes/familyRoutes.js';
import documentRoutes from './routes/documentRoutes.js';
import emergencyRoutes from './routes/emergencyRoutes.js';
import medicineRoutes from './routes/medicineRoutes.js';
import appointmentRoutes from './routes/appointmentRoutes.js';
import vitalRoutes from './routes/vitalRoutes.js';
import securityRoutes from './routes/securityRoutes.js';

dotenv.config();
connectDB();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

// contentSecurityPolicy and crossOriginResourcePolicy are relaxed here
// deliberately: this server is a pure JSON API plus a static /uploads file
// server, consumed by a separately-hosted frontend (see README deployment
// section) — a strict default CSP is designed for servers that render HTML
// themselves and would block the frontend from loading uploaded images
// cross-origin. Helmet's other protections (X-Content-Type-Options,
// X-Frame-Options, Strict-Transport-Security, etc.) are all still active.
app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
// Strips any request key starting with "$" or containing "." — prevents
// NoSQL injection via operators like { "$gt": "" } smuggled into req.body/
// req.query/req.params. Applied globally, after body parsing.
app.use(mongoSanitize());
app.use(generalLimiter);

// Serve uploaded files (prescriptions, reports, X-rays, etc.)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/security/password-reset', passwordResetLimiter);

app.use('/api/auth', authRoutes);
app.use('/api/family', familyRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/emergency', emergencyRoutes);
app.use('/api/medicines', medicineRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/vitals', vitalRoutes);
app.use('/api/security', securityRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`LexVault API running on port ${PORT}`));
