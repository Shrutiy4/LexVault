import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Search, FileX, Download } from 'lucide-react';
import { useDocuments, useFolders, useToggleFavorite, useToggleArchive, useDeleteDocument } from './hooks/useDocuments.js';
import DocumentGridCard from './components/DocumentGridCard.jsx';
import { Button } from '../../shared/components/ui/Button.jsx';
import { Skeleton } from '../../shared/components/ui/Skeleton.jsx';
import SectionHeader from '../../shared/components/ui/SectionHeader.jsx';
import EmptyState from '../../shared/components/ui/EmptyState.jsx';
import { cn } from '../../shared/lib/utils.js';

const CATEGORIES = [
  'Prescription', 'Blood Report', 'X-Ray', 'Discharge Summary',
  'Vaccination Certificate', 'Insurance Document', 'Other',
];

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'favorited', label: 'Favorites' },
  { key: 'archived', label: 'Archived' },
];

const inputClass =
  'rounded-md border border-input bg-background px-3 py-2 text-sm ' +
  'focus:outline-none focus:ring-2 focus:ring-ring transition-colors';

const DocumentsPage = () => {
  const [tab, setTab] = useState('all');
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('');
  const [folder, setFolder] = useState('');
  const [sort, setSort] = useState('dateDesc');

  const filters = {
    ...(keyword && { keyword }),
    ...(category && { category }),
    ...(folder && { folder }),
    ...(sort && { sort }),
    ...(tab === 'favorited' && { favorited: 'true' }),
    ...(tab === 'archived' && { archived: 'true' }),
  };

  const { data: documents = [], isLoading } = useDocuments(filters);
  const { data: folders = [] } = useFolders();
  const toggleFavorite = useToggleFavorite();
  const toggleArchive = useToggleArchive();
  const deleteDocument = useDeleteDocument();

  const handleDelete = (id) => {
    if (confirm('Delete this document permanently?')) deleteDocument.mutate(id);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <SectionHeader
        title="Documents"
        description="Every record you've uploaded, searchable and organized by category."
        action={
          <Button variant="outline" onClick={() => window.open('/api/documents/export/zip', '_blank')}>
            <Download className="h-4 w-4" /> Export ZIP
          </Button>
        }
        className="mb-6"
      />

      <div className="flex gap-1 border-b border-border mb-5">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              'px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors',
              tab === t.key ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <input
            className={cn(inputClass, 'pl-8 w-56')}
            placeholder="Search title, doctor, disease…"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </div>
        <select className={inputClass} value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select className={inputClass} value={folder} onChange={(e) => setFolder(e.target.value)}>
          <option value="">All folders</option>
          {folders.map((f) => <option key={f.name} value={f.name}>{f.name} ({f.count})</option>)}
        </select>
        <select className={inputClass} value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="dateDesc">Newest report date</option>
          <option value="dateAsc">Oldest report date</option>
          <option value="titleAsc">Title A–Z</option>
          <option value="recentlyAdded">Recently uploaded</option>
        </select>
      </div>

      {isLoading && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
      )}

      {!isLoading && documents.length === 0 && (
        keyword || category || folder || tab !== 'all' ? (
          <EmptyState
            icon={FileX}
            title="No documents match your filters"
            explainer="Try a different search term, or clear the category and folder filters to see everything."
          />
        ) : (
          <EmptyState
            icon={FileX}
            title="No documents yet"
            explainer="Upload a prescription, report, or record and it'll show up here — searchable by doctor, disease, or date, so you never have to dig through folders again."
            actionLabel="Upload a document"
            actionTo="/upload"
          />
        )
      )}

      {!isLoading && documents.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          <AnimatePresence>
            {documents.map((doc) => (
              <DocumentGridCard
                key={doc._id}
                doc={doc}
                onToggleFavorite={(id) => toggleFavorite.mutate(id)}
                onToggleArchive={(id) => toggleArchive.mutate(id)}
                onDelete={handleDelete}
              />
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

export default DocumentsPage;
