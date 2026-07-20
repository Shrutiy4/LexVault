import { FileStack, Users, CalendarClock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useDashboardData } from './hooks/useDashboardData.js';
import GreetingHeader from './components/GreetingHeader.jsx';
import StatCard from './components/StatCard.jsx';
import HealthScoreCard from './components/HealthScoreCard.jsx';
import StorageUsageCard from './components/StorageUsageCard.jsx';
import RecentUploads from './components/RecentUploads.jsx';
import FamilyOverview from './components/FamilyOverview.jsx';
import QuickActions from './components/QuickActions.jsx';
import ActivityTimeline from './components/ActivityTimeline.jsx';
import NeedsAttentionCard from './components/NeedsAttentionCard.jsx';
import { Alert } from '../../shared/components/ui/Alert.jsx';

const DashboardPage = () => {
  const { user } = useAuth();
  const {
    documents, family, recentUploads, upcomingAppointments, attentionItems,
    healthScore, storageUsedMB, storageLimitMB, isLoading, isError,
  } = useDashboardData();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <GreetingHeader name={user?.name} />

      {isError && <Alert variant="destructive">Couldn't load some of your data. Try refreshing the page.</Alert>}

      {/* "What needs my attention" comes first — this is the question a
          dashboard should answer before anything else, per the redesign brief. */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <NeedsAttentionCard items={attentionItems} isLoading={isLoading} />
        </div>
        <QuickActions />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={FileStack} label="Total Documents" value={isLoading ? '—' : documents.length} delay={0} />
        <StatCard icon={Users} label="Family Members" value={isLoading ? '—' : family.length} delay={0.05} accent="success" />
        <StatCard icon={CalendarClock} label="Upcoming Appointments" value={isLoading ? '—' : upcomingAppointments.length} delay={0.1} accent="warning" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <RecentUploads documents={recentUploads} isLoading={isLoading} />
        </div>
        <div className="space-y-4">
          <HealthScoreCard score={healthScore} />
          <StorageUsageCard usedMB={storageUsedMB} limitMB={storageLimitMB} />
          <FamilyOverview members={family} isLoading={isLoading} />
        </div>
      </div>

      <ActivityTimeline documents={documents} isLoading={isLoading} />
    </div>
  );
};

export default DashboardPage;
