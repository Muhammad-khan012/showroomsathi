import { useTranslation } from 'react-i18next';
import { useNavigate, useRouteError } from 'react-router-dom';
import { AlertCircle, RefreshCw, Home } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

export const ErrorPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const error = useRouteError();

  const handleReload = () => {
    window.location.reload();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface p-6">
      <Card className="max-w-md p-12 text-center shadow-lg">
        <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-6">
          <AlertCircle className="w-8 h-8 text-red-600" />
        </div>
        <h1 className="text-2xl font-bold text-[#0F172A] mb-2">{t('error', 'Something went wrong')}</h1>
        <p className="text-gray-600 mb-6">
          {error instanceof Error ? error.message : t('error', 'Something went wrong')}
        </p>
        <Button className="btn-primary mr-2" onClick={handleReload}>
          <RefreshCw className="w-4 h-4 mr-2" /> {t('reload', 'Reload')}
        </Button>
        <Button variant="outline" onClick={() => navigate('/')}>
          <Home className="w-4 h-4 mr-2" /> {t('goHome', 'Go Home')}
        </Button>
      </Card>
    </div>
  );
};

export default ErrorPage;
