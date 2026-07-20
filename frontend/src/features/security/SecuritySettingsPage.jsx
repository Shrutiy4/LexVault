import { useState } from 'react';
import { Monitor, Trash2, Mail, KeyRound, ShieldOff, ScrollText } from 'lucide-react';
import { useSessions, useAuditLog, useRevokeSession, useRequestEmailVerification, useChangePassword } from './hooks/useSecurity.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import PasswordStrengthMeter from './components/PasswordStrengthMeter.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../../shared/components/ui/Card.jsx';
import { Button } from '../../shared/components/ui/Button.jsx';
import { Badge } from '../../shared/components/ui/Badge.jsx';
import { Skeleton } from '../../shared/components/ui/Skeleton.jsx';
import SectionHeader from '../../shared/components/ui/SectionHeader.jsx';

const inputClass =
  'w-full rounded-md border border-input bg-background px-3 py-2 text-sm ' +
  'focus:outline-none focus:ring-2 focus:ring-ring transition-colors';

const SecuritySettingsPage = () => {
  const { user } = useAuth();
  const { data: sessions = [], isLoading: sessionsLoading } = useSessions();
  const { data: auditLog = [], isLoading: auditLoading } = useAuditLog();
  const revokeSession = useRevokeSession();
  const requestVerification = useRequestEmailVerification();
  const changePassword = useChangePassword();

  const [newPassword, setNewPassword] = useState('');

  const submitPasswordChange = (e) => {
    e.preventDefault();
    changePassword.mutate(newPassword, { onSuccess: () => setNewPassword('') });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <SectionHeader
        title="Security & Sessions"
        description="Password, email verification, login history, and account activity."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2"><KeyRound className="h-4 w-4" /> Change Password</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={submitPasswordChange}>
              <input
                type="password"
                className={inputClass}
                placeholder="New password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={6}
                required
              />
              <PasswordStrengthMeter password={newPassword} />
              <Button type="submit" size="sm" className="mt-3" disabled={changePassword.isPending}>
                {changePassword.isPending ? 'Updating…' : 'Update Password'}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2"><Mail className="h-4 w-4" /> Email Verification</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-3">
              {user?.isEmailVerified ? 'Your email is verified.' : 'Your email is not verified yet.'}
            </p>
            {!user?.isEmailVerified && (
              <Button size="sm" variant="outline" onClick={() => requestVerification.mutate()} disabled={requestVerification.isPending}>
                {requestVerification.isPending ? 'Sending…' : 'Send Verification Email'}
              </Button>
            )}
            <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <ShieldOff className="h-4 w-4" /> Two-Factor Authentication
              </div>
              <Badge variant="secondary">Coming soon</Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2"><Monitor className="h-4 w-4" /> Active Sessions</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-xs text-muted-foreground mb-3">
            Devices and browsers that have logged into your account. Revoking marks a session for your own
            records — see your account documentation for what revoke currently does and doesn't enforce.
          </p>
          {sessionsLoading && <Skeleton className="h-20 w-full" />}
          {!sessionsLoading && sessions.length === 0 && <p className="text-sm text-muted-foreground">No session history yet.</p>}
          {!sessionsLoading && sessions.map((s) => (
            <div key={s._id} className="flex items-center justify-between py-2.5 border-b border-border last:border-0">
              <div className="min-w-0">
                <p className="text-sm text-foreground truncate">{s.userAgent || 'Unknown device'}</p>
                <p className="text-xs text-muted-foreground">
                  {s.ip || 'Unknown IP'} · {new Date(s.createdAt).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {s.revoked ? (
                  <Badge variant="secondary">Revoked</Badge>
                ) : (
                  <button onClick={() => revokeSession.mutate(s._id)} className="text-muted-foreground hover:text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2"><ScrollText className="h-4 w-4" /> Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {auditLoading && <Skeleton className="h-20 w-full" />}
          {!auditLoading && auditLog.length === 0 && <p className="text-sm text-muted-foreground">No activity recorded yet.</p>}
          {!auditLoading && auditLog.map((entry) => (
            <div key={entry._id} className="flex items-center justify-between py-2 border-b border-border last:border-0 text-sm">
              <span className="text-foreground">{entry.action.replace(/[._]/g, ' ')}</span>
              <span className="text-xs text-muted-foreground">{new Date(entry.createdAt).toLocaleString()}</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};

export default SecuritySettingsPage;
