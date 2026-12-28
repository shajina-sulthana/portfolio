import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0A0A0C] text-[#F5F0E8] flex items-center justify-center p-6">
          <div className="max-w-lg w-full rounded-sm bg-[#121216] hairline-border p-8 space-y-4 text-center">
            <p className="text-[12px] tracking-[0.08em] text-[#D4B47C] uppercase">Application Notice</p>
            <h1 className="font-serif text-3xl font-medium text-[#F5F0E8]">Something went wrong</h1>
            <p className="text-sm text-[#C9C2B6] leading-relaxed">
              The view encountered an unexpected error. Please reload the page to try again.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-2 inline-flex items-center justify-center rounded-sm bg-[#D4B47C] px-6 py-2.5 text-sm font-semibold text-[#0A0A0C] hover:bg-[#E5CCA0] transition-colors cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
