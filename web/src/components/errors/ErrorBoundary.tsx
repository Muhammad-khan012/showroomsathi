import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

// Fallback UI lives in a functional component so it can use hooks.
const ErrorFallback: React.FC<{ error: Error | null; onRetry: () => void }> = ({
  error,
  onRetry,
}) => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface p-6">
      <Card className="max-w-md p-12 text-center shadow-lg">
        <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-6">
          <AlertCircle className="w-8 h-8 text-red-600" />
        </div>
        <h1 className="text-2xl font-bold text-[#0F172A] mb-2">{t('error', 'Something went wrong')}</h1>
        <p className="text-gray-600 mb-6">{error?.message || t('error', 'Something went wrong')}</p>
        <Button className="btn-primary mr-2" onClick={onRetry}>
          <RefreshCw className="w-4 h-4 mr-2" /> {t('reload', 'Reload')}
        </Button>
        <Button variant="outline" onClick={() => navigate('/')}>
          {t('goHome', 'Go Home')}
        </Button>
      </Card>
    </div>
  );
};

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    const { fallback } = this.props;
    const { hasError, error } = this.state;

    if (hasError) {
      return fallback ?? <ErrorFallback error={error} onRetry={this.handleRetry} />;
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
