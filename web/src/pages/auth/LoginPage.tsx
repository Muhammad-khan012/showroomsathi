import React, { startTransition } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation } from 'react-router-dom';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Eye, EyeOff, Mail, Lock, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../components/auth/AuthContext';
import { api } from '../../lib/api';
import { toast } from '../../components/ui/Toast';

const LoginPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const locationState = location.state as { from?: { pathname: string } } | undefined;
  const from = locationState?.from?.pathname || '/dashboard';

  const isUrdu = document.documentElement.lang === 'ur' || document.documentElement.dir === 'rtl';

  const demoCredentials = [
    { role: t('demoOwner', 'Owner'), email: 'owner@showroomsathi.pk', password: 'Showroom@2026!' },
    { role: t('demoManager', 'Manager'), email: 'manager@showroomsathi.pk', password: 'Showroom@2026!' },
    { role: t('demoSalesman', 'Salesman'), email: 'salesman@showroomsathi.pk', password: 'Showroom@2026!' },
    { role: t('demoAccountant', 'Accountant'), email: 'accountant@showroomsathi.pk', password: 'Showroom@2026!' },
  ];

  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState('');

  const toggleLang = () => {
    const i18nInstance = (window as unknown as Record<string, unknown>).__i18n;
    if (i18nInstance && typeof i18nInstance === 'object') {
      (i18nInstance as { changeLanguage?: (lang: string) => void }).changeLanguage?.(isUrdu ? 'en' : 'ur');
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email || !password) {
      setError(t('invalidCredentials', 'Invalid email or password'));
      return;
    }
    setIsLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      const { user, accessToken, refreshToken } = res.data || {};
      if (!accessToken || !user) {
        throw new Error(t('serverError', 'Server error. Please try again.'));
      }
      login(accessToken, refreshToken, user);
      toast({
        id: 'login-success',
        title: t('success', 'Success'),
        description: t('welcome', 'Welcome back'),
        variant: 'success',
      });
      startTransition(() => {
        navigate(from, { replace: true });
      });
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 401) {
        setError(t('invalidCredentials', 'Invalid email or password'));
      } else {
        const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
        setError(msg || t('serverError', 'Server error. Please try again.'));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const fillDemo = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-text" dir={isUrdu ? 'rtl' : 'ltr'} lang={isUrdu ? 'ur' : 'en'}>
      {/* Desktop split: brand panel + form */}
      <div className="hidden md:flex min-h-screen">
        <div className="flex-1 bg-[#1E3A8A] p-10 text-white flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-8">
              <svg className="w-8 h-8 text-[#F59E0B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 19a2 2 0 012-2h7a2 2 0 012 2v3a2 2 0 01-2 2H5a2 2 0 01-2-2v-3zM5 19a2 2 0 012-2h7a2 2 0 012 2v3a2 2 0 01-2 2H5a2 2 0 01-2-2v-3z" />
              </svg>
              <span className="font-bold text-2xl tracking-tight">ShowroomSathi</span>
            </div>
            <h2 className="text-3xl font-bold mb-4 leading-tight">{t('welcome', 'Welcome to ShowroomSathi')}</h2>
            <p className="text-blue-100 text-lg mb-8 max-w-xs leading-relaxed">
              {t('heroSubtitle', 'Manage cars, customers, installments and profit from one simple app, in English and Urdu.')}
            </p>
            <div className="space-y-3 text-sm text-blue-100">
              {[t('inventoryDesc', 'Track every car, photo, price and status in one place.'),
               t('leadsDesc', 'Follow up with buyers and never lose a customer.'),
               t('offlineDesc', 'Keep working without internet and sync later.')].map((benefit, i) => (
                <div key={i} className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#F59E0B]" />
                  <span>{benefit}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="border-t border-blue-500/30 pt-6">
            <button onClick={toggleLang} className="text-sm text-[#F59E0B] hover:text-white underline hover:decoration-white">
              {isUrdu ? 'EN' : 'اردو'}
            </button>
          </div>
        </div>
        <div className="w-96 bg-white flex items-center justify-center p-8">
          <img src="/src/assets/illustrations/hero-login.svg" alt="" className="w-full max-w-md h-auto" />
        </div>
      </div>

      {/* Mobile + desktop form card */}
      <div className="flex-1 flex items-center justify-center p-4 md:px-10">
        <Card className="w-full max-w-md shadow-2xl border-none overflow-hidden">
          <div className="p-8 md:p-10">
            <div className="flex items-center gap-3 mb-2">
              <svg className="w-7 h-7 text-[#F59E0B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 19a2 2 0 012-2h7a2 2 0 012 2v3a2 2 0 01-2 2H5a2 2 0 01-2-2v-3zM5 19a2 2 0 012-2h7a2 2 0 012 2v3a2 2 0 01-2 2H5a2 2 0 01-2-2v-3z" />
              </svg>
              <span className="font-bold text-xl tracking-tight text-[#1E3A8A]">ShowroomSathi</span>
            </div>
            <h1 className="text-2xl font-bold text-[#0F172A] mb-1">{t('signIn', 'Sign in')}</h1>
            <p className="text-gray-500 mb-8">{t('loginRequired', 'Login required')}</p>

            {error && (
              <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl">
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('email')}</label>
                <Input
                  icon={<Mail className="w-4 h-4 text-gray-400" />}
                  type="email"
                  placeholder={t('email')}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('password')}</label>
                <div className="relative">
                  <Input
                    icon={<Lock className="w-4 h-4 text-gray-400" />}
                    type={showPassword ? 'text' : 'password'}
                    placeholder={t('password')}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-900"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm text-[#0F172A]">
                  <input type="checkbox" className="rounded border-gray-300 text-[#1E3A8A] focus:ring-[#1E3A8A]" />
                  {t('rememberMe', 'Remember me')}
                </label>
                <a href="/forgot-password" className="text-sm text-[#1E3A8A] hover:underline">
                  {t('forgotPassword', 'Forgot password?')}
                </a>
              </div>
              <Button type="submit" disabled={isLoading} className="w-full btn-primary" isLoading={isLoading}>
                {isLoading ? t('loading', 'Loading...') : t('signIn', 'Sign in')}
              </Button>
            </form>

            <div className="mt-8 pt-6 border-t border-gray-100">
              <h3 className="font-semibold text-sm text-[#1E3A8A] mb-4 text-center">{t('demoCredentials', 'Demo credentials')}</h3>
              <div className="grid grid-cols-2 gap-3">
                {demoCredentials.map((c) => (
                  <button
                    key={c.role}
                    type="button"
                    onClick={() => fillDemo(c.email, c.password)}
                    className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-left hover:bg-blue-100 transition-colors group"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-[#1E3A8A]">{c.role}</span>
                    </div>
                    <p className="text-[10px] text-gray-500 truncate">{c.email}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 text-center text-sm text-gray-500">
              Don't have an account?{' '}
              <a href="/register" className="text-[#1E3A8A] font-medium hover:underline">
                {t('createAccount', 'Create free account')}
              </a>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default LoginPage;
