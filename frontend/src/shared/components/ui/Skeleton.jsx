import { cn } from '../../lib/utils.js';

// Loading placeholder — used for skeleton screens on the dashboard while
// React Query fetches document/family/dashboard data.
function Skeleton({ className, ...props }) {
  return <div className={cn('animate-pulse rounded-md bg-muted', className)} {...props} />;
}

export { Skeleton };
