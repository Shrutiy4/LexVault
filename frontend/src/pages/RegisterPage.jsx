import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Mail, Phone, Lock, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import AuthLayout from '../shared/layouts/AuthLayout.jsx';
import FormField from '../shared/components/ui/FormField.jsx';
import PasswordStrengthMeter from '../features/security/components/PasswordStrengthMeter.jsx';
import { Button } from '../shared/components/ui/Button.jsx';
import { Alert } from '../shared/components/ui/Alert.jsx';

const RegisterPage = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <h1 className="text-2xl font-semibold text-foreground mb-1.5">Create your account</h1>
      <p className="text-sm text-muted-foreground mb-8">
        Just the basics for now — you can add your blood group and emergency contacts anytime from Emergency ID.
      </p>

      <AnimatePresence>
        {error && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mb-5">
            <Alert variant="destructive">{error}</Alert>
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={submit} className="space-y-4">
        <FormField label="Full name" icon={User} value={form.name} onChange={update('name')} placeholder="Jordan Rivera" autoComplete="name" required />
        <FormField label="Email" type="email" icon={Mail} value={form.email} onChange={update('email')} placeholder="you@example.com" autoComplete="email" required />
        <FormField label="Phone" icon={Phone} helperText="Optional — used for emergency contact display only" value={form.phone} onChange={update('phone')} placeholder="+1 555 000 0000" autoComplete="tel" />
        <div>
          <FormField
            label="Password"
            type="password"
            icon={Lock}
            value={form.password}
            onChange={update('password')}
            placeholder="••••••••"
            autoComplete="new-password"
            minLength={6}
            required
          />
          <PasswordStrengthMeter password={form.password} />
        </div>

        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? 'Creating account…' : 'Create account'}
        </Button>
      </form>

      <div className="flex items-start gap-2 mt-6 text-xs text-muted-foreground bg-secondary/50 rounded-md px-3 py-2.5">
        <Sparkles className="h-3.5 w-3.5 shrink-0 mt-0.5" />
        <span>Every family member you add later shares this one login — no separate accounts needed.</span>
      </div>

      <p className="text-sm text-muted-foreground text-center mt-6">
        Already have an account?{' '}
        <Link to="/login" className="text-primary font-medium hover:underline">
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
};

export default RegisterPage;
