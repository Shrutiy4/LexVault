import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FileText, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../shared/components/ui/Card.jsx';
import { Badge } from '../../../shared/components/ui/Badge.jsx';
import { Skeleton } from '../../../shared/components/ui/Skeleton.jsx';
import EmptyState from '../../../shared/components/ui/EmptyState.jsx';

const RecentUploads = ({ documents, isLoading }) => (
  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.25 }}>
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Recent Uploads</CardTitle>
        <Link to="/documents" className="text-xs text-primary font-medium hover:underline">View all</Link>
      </CardHeader>
      <CardContent className="space-y-1">
        {isLoading && Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-14 w-full mb-2" />
        ))}

        {!isLoading && documents.length === 0 && (
          <EmptyState
            icon={FileText}
            title="No documents yet"
            explainer="Once you upload a prescription, report, or record, it'll show up here so you can find it in seconds — no more digging through folders or texting your doctor for a copy."
            actionLabel="Upload your first document"
            actionTo="/upload"
          />
        )}

        {!isLoading && documents.map((doc) => (
          <Link
            key={doc._id}
            to={`/documents/${doc._id}`}
            className="flex items-center justify-between rounded-md px-3 py-2.5 -mx-3 hover:bg-accent transition-colors group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-9 w-9 rounded-md bg-accent flex items-center justify-center shrink-0">
                <FileText className="h-4 w-4 text-accent-foreground" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{doc.title}</p>
                <p className="text-xs text-muted-foreground">{new Date(doc.documentDate).toLocaleDateString()}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Badge variant="secondary" className="hidden sm:inline-flex">{doc.category}</Badge>
              <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
            </div>
          </Link>
        ))}
      </CardContent>
    </Card>
  </motion.div>
);

export default RecentUploads;
