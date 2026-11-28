import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error('Dewdrop ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      const isDe =
        typeof document !== 'undefined' &&
        document.documentElement.lang.toLowerCase().startsWith('de');
      return (
        <div className="min-h-screen bg-m3-surface text-m3-on-surface flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-3xl bg-m3-surface-card border border-m3-outline-variant p-6 text-center space-y-4 shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-m3-error-container text-m3-on-error-container flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" aria-hidden="true" />
            </div>
            <h1 className="font-display text-xl font-bold">
              {isDe ? 'Etwas ist schiefgelaufen' : 'Something went wrong'}
            </h1>
            <p className="text-sm text-m3-on-surface-variant leading-relaxed">
              {isDe
                ? 'Ein unerwarteter Fehler ist aufgetreten. Deine lokal gespeicherten Daten bleiben erhalten.'
                : 'An unexpected error occurred. Your locally saved progress is safe.'}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="m3-interactive inline-flex items-center gap-2 min-h-[44px] px-5 rounded-full bg-m3-primary text-m3-on-primary text-sm font-semibold"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>{isDe ? 'Dewdrop neu laden' : 'Reload Dewdrop'}</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
