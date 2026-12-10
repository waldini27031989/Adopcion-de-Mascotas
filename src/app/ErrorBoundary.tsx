import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button } from '../components/Button';
import { ErrorState } from '../components/ErrorState';
import { DomainError } from '../domain/errors';
import { es } from '../i18n/es';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

/**
 * Catches failures while rendering a screen. Damaged stored data (RNF-034) gets its own message;
 * anything else a generic one. "Retry" renders again, which helps if another tab fixed the data.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Unhandled render error', error, info.componentStack);
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    const corrupt = error instanceof DomainError && error.code === 'corrupt_data';
    return (
      <ErrorState
        title={corrupt ? es.startup.corruptTitle : es.startup.unexpectedTitle}
        text={corrupt ? es.startup.corruptText : es.startup.unexpectedText}
        action={<Button onClick={() => this.setState({ error: null })}>{es.startup.retry}</Button>}
      />
    );
  }
}
