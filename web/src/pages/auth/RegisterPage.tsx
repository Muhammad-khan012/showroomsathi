import React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { User, Mail, Lock, Phone, Building, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../components/auth/AuthContext';
import { api } from '../../lib/api';
import { toast } from '../../components/ui/Toast';

const RegisterPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { login } = useAuth();
  const [step, setStep] = React.useState(1);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState('');

  const [formData, setFormData] = React.useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    showroomName: '',
    showroomAddress: '',
    showroomPhone: '',
    city: '',
  });

  const prevStep = () => setStep(1);

  const setField = (key: string, value: string) =>
    setFormData((prev) => ({ ...prev, [key]: value }));

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      // Step 1: register the user + create first showroom
      const res = await api.post('/auth/register', {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        showroomName: formData.showroomName || "Owner's Showroom",
        showroomAddress: formData.showroomAddress,
        showroomPhone: formData.showroomPhone,
        city: formData.city,
      });

      const { user, accessToken, refreshToken } = res.data || {};
      if (!accessToken || !user) {
        throw new Error(t('serverError', 'Server error. Please try again.'));
      }

      // Auto-login after registration
      login(accessToken, refreshToken, user);

      toast({
        id: 'register-success',
        title: t('success', 'Success'),
        description: t('createAccount', 'Account created'),
        variant: 'success',
      });

      // Redirect to dashboard
      navigate('/dashboard', { replace: true });
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 409) {
        setError(t('error', 'Email already registered'));
      } else if (status === 400) {
        const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
        setError(msg || t('error', 'Invalid details'));
      } else {
        setError(t('serverError', 'Server error. Please try again.'));
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface p-4">
      <Card className="w-full max-w-md p-8 shadow-lg border-none">
        <div className="flex items-center gap-2 mb-6">
          <button onClick={() => navigate('/login')} className="text-gray-400 hover:text-gray-900">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h1 className="text-2xl font-bold text-[#1E3A8A]">{step === 1 ? t('createAccount', 'Create account') : t('createShowroom', 'Create Showroom')}</h1>
        </div>

        {step === 1 ? (
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('name')}</label>
              <Input icon={<User className="w-4 h-4 text-gray-400" />} placeholder={t('name')} value={formData.name} onChange={(e) => setField('name', e.target.value)} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('email')}</label>
              <Input icon={<Mail className="w-4 h-4 text-gray-400" />} type="email" placeholder="owner@showroomsathi.pk" value={formData.email} onChange={(e) => setField('email', e.target.value)} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('phone')}</label>
              <Input icon={<Phone className="w-4 h-4 text-gray-400" />} placeholder="+92 300 1234567" value={formData.phone} onChange={(e) => setField('phone', e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('password')}</label>
              <Input icon={<Lock className="w-4 h-4 text-gray-400" />} type="password" placeholder="••••••••" value={formData.password} onChange={(e) => setField('password', e.target.value)} required />
              <p className="text-xs text-gray-500 mt-1">Min 6 characters</p>
            </div>
            <Button type="submit" disabled={isLoading} className="w-full btn-primary" isLoading={isLoading}>
              {t('next', 'Next')}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-4">
            <button type="button" onClick={prevStep} className="text-sm text-gray-600 hover:text-gray-900 mb-4 flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg> {t('previous', 'Previous')}
            </button>
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('showroomName')}</label>
              <Input icon={<Building className="w-4 h-4 text-gray-400" />} placeholder="Al-Madina Motors" value={formData.showroomName} onChange={(e) => setField('showroomName', e.target.value)} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('city')}</label>
              <Input placeholder="Peshawar" value={formData.city} onChange={(e) => setField('city', e.target.value)} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('showroomAddress')}</label>
              <Input placeholder="Main University Road" value={formData.showroomAddress} onChange={(e) => setField('showroomAddress', e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('showroomPhone')}</label>
              <Input icon={<Phone className="w-4 h-4 text-gray-400" />} placeholder="091-1234567" value={formData.showroomPhone} onChange={(e) => setField('showroomPhone', e.target.value)} />
            </div>
            <div className="pt-4">
              <Button type="submit" disabled={isLoading} className="w-full btn-primary" isLoading={isLoading}>
                {t('createAccount', 'Create free account')}
              </Button>
            </div>
          </form>
        )}

        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl">
            {error}
          </div>
        )}
      </Card>
    </div>
  );
};

export default RegisterPage;
