import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Single shared React Query client. staleTime is intentionally generous
// (30s) — this is a personal health-records app, not a live ticker; we'd
// rather avoid refetch storms than shave a few seconds of staleness.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const QueryProvider = ({ children }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

export default QueryProvider;
