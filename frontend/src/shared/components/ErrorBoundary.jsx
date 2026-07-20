import { Component } from 'react';
import { AlertOctagon } from 'lucide-react';
import { Button } from './ui/Button.jsx';

// Class component is required here — React's error boundary API
// (getDerivedStateFromError/componentDidCatch) has no hook equivalent yet.
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    // In a real deployment this is the hook point for an error-reporting
    // service (Sentry, etc.) — intentionally not wired to one here since
    // this environment has no such service configured.
    this.setState({ error, info });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
          <AlertOctagon className="h-12 w-12 text-destructive mb-4" />
          <h1 className="text-2xl font-semibold text-foreground mb-2">Something went wrong</h1>
          <p className="text-sm text-muted-foreground mb-6">
            An unexpected error occurred. Try reloading the page.
          </p>
          <Button onClick={() => window.location.reload()}>Reload</Button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
