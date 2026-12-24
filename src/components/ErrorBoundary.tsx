import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected application error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      let friendlyDetail = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed && parsed.error) {
          friendlyDetail = `Sync Error (${parsed.operationType} on ${parsed.path || 'record'}): ${parsed.error}`;
        }
      } catch {
        // non-JSON message
      }

      return (
        <div className="min-h-screen bg-[#FAF9F7] dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-8 space-y-4">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-3 w-3 rounded-sm bg-[#E8341A]" aria-hidden="true" />
              <h1 className="text-xl font-bold tracking-tight">Study Workspace Needs Attention</h1>
            </div>
            <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">{friendlyDetail}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#E8341A] rounded-lg hover:bg-[#C42812] transition-colors cursor-pointer"
            >
              Reload AlleStudia
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
