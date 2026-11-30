import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Mail, ArrowLeft } from 'lucide-react';

const ForgotPasswordPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [email, setEmail] = React.useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('ss_reset_email', email);
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-md p-8 shadow-lg">
        <div className="flex items-center gap-2 mb-6">
          <button onClick={() => navigate('/login')} className="text-gray-400 hover:text-gray-900">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h1 className="text-2xl font-bold text-[#1E3A8A]">{t('forgotPassword')}</h1>
        </div>
        <p className="text-gray-600 mb-8">{t('forgotPasswordDesc')}</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">{t('email')}</label>
            <Input icon={<Mail className="w-4 h-4 text-gray-400" />} type="email" placeholder="owner@showroomsathi.pk" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <Button type="submit" className="btn-primary w-full">{t('sendResetLink')}</Button>
        </form>
      </Card>
    </div>
  );
};

export default ForgotPasswordPage;