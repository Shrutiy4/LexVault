import { useState, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { UploadCloud, FileText, X } from 'lucide-react';
import { cn } from '../../../shared/lib/utils.js';

const ACCEPTED_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_MB = 10;

// Native HTML5 drag-and-drop — no external dependency needed for a single
// drop zone, keeps the bundle smaller than pulling in react-dropzone.
const DropZone = ({ file, onFileSelect, error }) => {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef(null);

  const validateAndSet = useCallback(
    (selected) => {
      if (!selected) return;
      if (!ACCEPTED_TYPES.includes(selected.type)) {
        onFileSelect(null, 'Only PDF, JPG, PNG, or WEBP files are allowed.');
        return;
      }
      if (selected.size > MAX_SIZE_MB * 1024 * 1024) {
        onFileSelect(null, `File is too large — max ${MAX_SIZE_MB}MB.`);
        return;
      }
      onFileSelect(selected, null);
    },
    [onFileSelect]
  );

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    validateAndSet(e.dataTransfer.files?.[0]);
  };

  return (
    <div>
      <motion.div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        animate={{ borderColor: isDragging ? 'hsl(var(--primary))' : 'hsl(var(--border))' }}
        className={cn(
          'relative flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-8 cursor-pointer transition-colors',
          isDragging ? 'bg-accent' : 'bg-secondary/40 hover:bg-accent'
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,.webp"
          className="hidden"
          onChange={(e) => validateAndSet(e.target.files?.[0])}
        />

        {!file && (
          <>
            <UploadCloud className="h-8 w-8 text-muted-foreground" />
            <p className="text-sm font-medium text-foreground">Drag & drop a file, or click to browse</p>
            <p className="text-xs text-muted-foreground">PDF, JPG, PNG, WEBP — up to {MAX_SIZE_MB}MB</p>
          </>
        )}

        {file && (
          <div className="flex items-center gap-3 w-full max-w-sm">
            <div className="h-10 w-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
              <FileText className="h-5 w-5 text-primary" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-foreground truncate">{file.name}</p>
              <p className="text-xs text-muted-foreground">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
            </div>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onFileSelect(null, null); }}
              className="shrink-0 text-muted-foreground hover:text-destructive"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
      </motion.div>
      {error && <p className="text-sm text-destructive mt-2">{error}</p>}
    </div>
  );
};

export default DropZone;
