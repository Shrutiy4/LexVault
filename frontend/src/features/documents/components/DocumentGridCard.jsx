import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileText, Star, Archive, ArchiveRestore, Trash2, MoreVertical } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { Card } from '../../../shared/components/ui/Card.jsx';
import { Badge } from '../../../shared/components/ui/Badge.jsx';
import { cn } from '../../../shared/lib/utils.js';

const DocumentGridCard = ({ doc, onToggleFavorite, onToggleArchive, onDelete }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const close = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  return (
    <motion.div layout initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }}>
      <Card className="relative group hover:shadow-soft-lg transition-shadow">
        <Link to={`/documents/${doc._id}`} className="block p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="h-9 w-9 rounded-md bg-accent flex items-center justify-center">
              <FileText className="h-4 w-4 text-accent-foreground" />
            </div>
            <button
              type="button"
              onClick={(e) => { e.preventDefault(); onToggleFavorite(doc._id); }}
              className="text-muted-foreground hover:text-warning transition-colors"
            >
              <Star className={cn('h-4 w-4', doc.favorited && 'fill-warning text-warning')} />
            </button>
          </div>
          <p className="text-sm font-medium text-foreground truncate">{doc.title}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{new Date(doc.documentDate).toLocaleDateString()}</p>
          <div className="flex items-center gap-1.5 mt-2 flex-wrap">
            <Badge variant="secondary">{doc.category}</Badge>
            {doc.folder && <Badge variant="outline">{doc.folder}</Badge>}
          </div>
        </Link>

        <div className="absolute top-3 right-3" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-foreground transition-opacity h-6 w-6 flex items-center justify-center rounded hover:bg-accent"
          >
            <MoreVertical className="h-3.5 w-3.5" />
          </button>
          {menuOpen && (
            <div className="absolute right-0 mt-1 w-40 rounded-md border border-border bg-card shadow-soft-lg py-1 z-10 animate-fade-in">
              <button
                onClick={() => { onToggleArchive(doc._id); setMenuOpen(false); }}
                className="flex items-center gap-2 w-full px-3 py-1.5 text-sm text-foreground hover:bg-accent text-left"
              >
                {doc.archived ? <ArchiveRestore className="h-3.5 w-3.5" /> : <Archive className="h-3.5 w-3.5" />}
                {doc.archived ? 'Restore' : 'Archive'}
              </button>
              <button
                onClick={() => { onDelete(doc._id); setMenuOpen(false); }}
                className="flex items-center gap-2 w-full px-3 py-1.5 text-sm text-destructive hover:bg-destructive/10 text-left"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  );
};

export default DocumentGridCard;
