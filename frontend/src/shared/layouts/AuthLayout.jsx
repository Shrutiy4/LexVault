import { motion } from 'framer-motion';
import { ShieldCheck, Users, QrCode, Lock } from 'lucide-react';

// Split-screen pattern for Login/Register. The left panel deliberately uses
// real, defensible feature highlights instead of generic marketing claims —
// no "bank-level encryption" or compliance badges that aren't actually true
// for this codebase. Each line below maps to a feature that genuinely exists
// (share-link generation, Family module, Emergency QR).
const HIGHLIGHTS = [
  { icon: Lock, text: 'Private by default — nothing is shared until you generate a link' },
  { icon: Users, text: 'One login for your whole family, with per-member permissions' },
  { icon: QrCode, text: 'Emergency Medical ID, shareable by QR code when it matters' },
];

const AuthLayout = ({ children }) => (
  <div className="min-h-screen flex bg-background">
    {/* Left panel — hidden on small screens, this is presentation not content */}
    <div className="hidden lg:flex lg:w-[45%] xl:w-2/5 relative overflow-hidden bg-gradient-to-br from-primary/95 to-primary flex-col justify-between p-12 text-primary-foreground">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center gap-2 font-semibold text-lg"
      >
        <ShieldCheck className="h-6 w-6" />
        LexVault
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <h2 className="text-3xl font-semibold leading-tight mb-4">
          Your family's health records,<br />organized and always at hand.
        </h2>
        <div className="space-y-4 mt-8">
          {HIGHLIGHTS.map(({ icon: Icon, text }, i) => (
            <motion.div
              key={text}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.2 + i * 0.1 }}
              className="flex items-start gap-3"
            >
              <div className="h-8 w-8 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                <Icon className="h-4 w-4" />
              </div>
              <p className="text-sm text-primary-foreground/90 leading-relaxed pt-1.5">{text}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      <p className="text-xs text-primary-foreground/60">© {new Date().getFullYear()} LexVault</p>

      {/* Subtle decorative shapes — pure CSS, no image assets */}
      <div className="absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-white/5" />
      <div className="absolute top-1/3 -left-16 h-40 w-40 rounded-full bg-white/5" />
    </div>

    {/* Right panel — the actual form */}
    <div className="flex-1 flex items-center justify-center px-6 py-12 sm:px-10">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="w-full max-w-sm"
      >
        {children}
      </motion.div>
    </div>
  </div>
);

export default AuthLayout;
