import React from 'react';

/* Catches render-time errors in its subtree and shows `fallback` instead of
   letting the whole app crash to a white screen. `onError` lets callers log.
   Note: React error boundaries catch JS render errors, not native crashes. */
export class ErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback: React.ReactNode; onError?: (e: unknown) => void },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    this.props.onError?.(error);
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}
