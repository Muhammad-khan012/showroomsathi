import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation } from 'react-router-dom';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { useAuth } from '../../components/auth/AuthContext';

const LoginPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const locationState = location.state as { from?: { pathname: string } } | undefined;
  const from = locationState?.from?.pathname || '/';

  const demoCredentials = [
    { role: 'Owner', email: 'owner@showroomsathi.pk', password: 'password123' },
    { role: 'Manager', email: 'manager@showroomsathi.pk', password: 'password123' },
    { role: 'Salesman', email: 'salesman@showroomsathi.pk', password: 'password123' },
    { role: 'Accountant', email: 'accountant@showroomsathi.pk', password: 'password123' },
  ];

  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : t('invalidCredentials');
      setError(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const fillDemo = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md space-y-4">
        <Card className="p-6">
          <h1 className="text-2xl font-bold text-[#1E3A8A] mb-4">{t('login')}</h1>
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl">
              {error}
            </div>
          )}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">{t('email')}</label>
              <Input placeholder={t('email')} value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">{t('password')}</label>
              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  placeholder={t('password')}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-900 text-xs font-medium"
                >
                  {showPassword ? t('hide') : t('show')}
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between pt-2">
              <Button type="submit" disabled={isLoading} className="w-full btn-primary">
                {isLoading ? t('loading') : t('login')}
              </Button>
            </div>
            <div className="text-center pt-2">
              <a href="/forgot-password" className="text-sm text-[#1E3A8A] hover:underline">
                {t('forgotPassword')}
              </a>
            </div>
          </form>
        </Card>

        {/* Demo Credentials Box */}
        <Card className="p-4 bg-blue-50 border border-blue-200">
          <h3 className="font-semibold text-sm text-[#1E3A8A] mb-2">{t('demoCredentials')} (Click to fill)</h3>
          <div className="grid grid-cols-2 gap-2">
            {demoCredentials.map((c) => (
              <button
                key={c.role}
                type="button"
                onClick={() => fillDemo(c.email, c.password)}
                className="p-2 bg-white border border-blue-100 rounded-lg text-left hover:bg-blue-100/50 transition-colors"
              >
                <p className="text-xs font-bold text-gray-900">{c.role}</p>
                <p className="text-[10px] text-gray-500 truncate">{c.email}</p>
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default LoginPage;
