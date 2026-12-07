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

  const passwordStrength = React.useMemo(() => {
    const p = formData.password || '';
    let score = 0;
    if (p.length >= 8) score += 1;
    if (p.length >= 10 && /[A-Z]/.test(p) && /[0-9]/.test(p)) score += 1;
    if (/[^A-Za-z0-9]/.test(p)) score += 1;
    return Math.min(score, 3);
  }, [formData.password]);

  const passwordLabel = React.useMemo(() => {
    if (passwordStrength === 0) return '';
    return passwordStrength === 1 ? t('passwordWeak', 'Weak')
      : passwordStrength === 2 ? t('passwordOkay', 'Okay')
      : t('passwordStrong', 'Strong');
  }, [passwordStrength, t]);

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Client-side validation for Step 1
    if (!formData.name.trim() || formData.name.length < 2) {
      setError(t('errorNameMin', 'Name must be at least 2 characters'));
      return;
    }
    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError(t('errorInvalidEmail', 'Please enter a valid email address'));
      return;
    }
    if (formData.phone && !/^((\+92|03)\d{9}|0\d{2,4}-?\d{6,8})$/.test(formData.phone.replace(/\s/g, ''))) {
      setError(t('errorInvalidPhone', 'Please enter a valid Pakistani phone number (e.g. 03XX-XXXXXXX or +92...)'));
      return;
    }
    if (!formData.password || formData.password.length < 8) {
      setError(t('errorPasswordMin', 'Password must be at least 8 characters'));
      return;
    }

    setStep(2);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.showroomName.trim() || formData.showroomName.length < 2) {
      setError(t('errorShowroomNameMin', 'Showroom name must be at least 2 characters'));
      return;
    }

    setIsLoading(true);
    try {
      // Step 2 submit: register user + create first showroom
      const res = await api.post('/auth/register', {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        showroomName: formData.showroomName,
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
    } catch (err: any) {
      const respData = err?.response?.data;
      if (respData?.error) {
        if (typeof respData.error === 'string') {
          setError(respData.error);
        } else if (Array.isArray(respData.error)) {
          setError(respData.error.map((e: any) => e.message || e).join(', '));
        } else {
          setError(JSON.stringify(respData.error));
        }
      } else if (err?.message) {
        setError(err.message);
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
          <h1 className="text-2xl font-bold text-[#1E3A8A]">
            {step === 1 ? t('createAccount', 'Create Account') : t('createShowroom', 'Create Showroom')}
          </h1>
        </div>

        {/* Wizard indicator */}
        <div className="flex items-center gap-2 mb-6">
          <div className={`flex-1 h-1.5 rounded-full ${step >= 1 ? 'bg-[#1E3A8A]' : 'bg-gray-200'}`} />
          <div className={`flex-1 h-1.5 rounded-full ${step >= 2 ? 'bg-[#1E3A8A]' : 'bg-gray-200'}`} />
        </div>

        {step === 1 ? (
          <form onSubmit={handleNextStep} className="space-y-4">
            <div>
              <Input label={t('name')} icon={<User className="w-4 h-4 text-gray-400" />} placeholder={t('name')} value={formData.name} onChange={(e) => setField('name', e.target.value)} required />
            </div>
            <div>
              <Input label={t('email')} icon={<Mail className="w-4 h-4 text-gray-400" />} type="email" placeholder="owner@showroomsathi.pk" value={formData.email} onChange={(e) => setField('email', e.target.value)} required />
            </div>
            <div>
              <Input label={t('phone')} icon={<Phone className="w-4 h-4 text-gray-400" />} placeholder="0300-1234567" value={formData.phone} onChange={(e) => setField('phone', e.target.value)} />
            </div>
            <div>
              <Input label={t('password')} icon={<Lock className="w-4 h-4 text-gray-400" />} type="password" placeholder="••••••••" value={formData.password} onChange={(e) => setField('password', e.target.value)} required />
              <p className="text-xs text-gray-500 mt-1">{t('passwordHint', 'At least 8 characters')}</p>
              <div className="flex gap-1 mt-1">
                {[1, 2, 3].map((seg) => (
                  <div key={seg} className={`h-1.5 w-12 rounded-full ${passwordStrength >= seg ? 'bg-[#1E3A8A]' : 'bg-gray-200'}`} />
                ))}
                <span className="text-xs text-gray-500 ml-1.5">{passwordLabel}</span>
              </div>
            </div>
            <Button type="submit" className="w-full btn-primary">
              {t('next', 'Next')}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-4">
            <button type="button" onClick={prevStep} className="text-sm text-gray-600 hover:text-gray-900 mb-2 flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg> {t('previous', 'Previous')}
            </button>
            <div>
              <Input label={t('showroomName')} icon={<Building className="w-4 h-4 text-gray-400" />} placeholder="Al-Madina Motors" value={formData.showroomName} onChange={(e) => setField('showroomName', e.target.value)} required />
            </div>
            <div>
              <Input label={t('city')} placeholder="Peshawar" value={formData.city} onChange={(e) => setField('city', e.target.value)} required />
            </div>
            <div>
              <Input label={t('showroomAddress')} placeholder="Main University Road" value={formData.showroomAddress} onChange={(e) => setField('showroomAddress', e.target.value)} />
            </div>
            <div>
              <Input label={t('showroomPhone')} icon={<Phone className="w-4 h-4 text-gray-400" />} placeholder="091-1234567" value={formData.showroomPhone} onChange={(e) => setField('showroomPhone', e.target.value)} />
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
