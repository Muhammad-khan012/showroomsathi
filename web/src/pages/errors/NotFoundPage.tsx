import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Home } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

const NotFoundPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface p-6">
      <Card className="max-w-md p-12 text-center shadow-lg">
        <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-6">
          <AlertCircle className="w-8 h-8 text-red-600" />
        </div>
        <h1 className="text-4xl font-bold text-[#0F172A] mb-2">404</h1>
        <p className="text-lg text-gray-600 mb-6">{t('404')}</p>
        <p className="text-gray-500 mb-8">The page you are looking for does not exist.</p>
        <Button className="btn-primary" onClick={() => navigate('/')}>
          <Home className="w-4 h-4 mr-2" /> {t('goHome')}
        </Button>
      </Card>
    </div>
  );
};

export default NotFoundPage;