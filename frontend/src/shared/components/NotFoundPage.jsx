import { Link } from 'react-router-dom';
import { FileQuestion } from 'lucide-react';
import { Button } from './ui/Button.jsx';

const NotFoundPage = () => (
  <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
    <FileQuestion className="h-12 w-12 text-muted-foreground mb-4" />
    <h1 className="text-2xl font-semibold text-foreground mb-2">Page not found</h1>
    <p className="text-sm text-muted-foreground mb-6">The page you're looking for doesn't exist or may have moved.</p>
    <Link to="/dashboard"><Button>Back to Dashboard</Button></Link>
  </div>
);

export default NotFoundPage;
