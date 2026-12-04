import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Switch } from '../../components/ui/Switch';
import { Avatar } from '../../components/ui/Avatar';
import { api } from '../../lib/api';
import { useAuth } from '../../components/auth/AuthContext';
import { toast } from '../../components/ui/Toast';

const SettingsPage = () => {
  const { t, i18n: i18nInstance } = useTranslation();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const language = i18nInstance.language || 'en';

  // Dark mode - persist to localStorage and apply to document
  const [darkMode, setDarkMode] = React.useState(() => {
    const stored = localStorage.getItem('darkMode');
    if (stored !== null) return JSON.parse(stored);
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  React.useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Fetch showroom settings
  const { data: showroomData } = useQuery({
    queryKey: ['showroom', user?.showroomId],
    queryFn: async () => {
      if (!user?.showroomId) return null;
      const res = await api.get(`/showrooms/${user.showroomId}`);
      return res.data.showroom;
    },
    enabled: !!user?.showroomId,
  });

  // Update showroom settings
  const updateShowroomMutation = useMutation({
    mutationFn: async (data: any) => {
      if (!user?.showroomId) throw new Error('No showroom');
      const res = await api.patch(`/showrooms/${user.showroomId}`, data);
      return res.data;
    },
    onSuccess: () => {
      toast({ id: 'settings-saved', title: t('success'), description: t('settingsSaved') || 'Settings saved', variant: 'success' });
      queryClient.invalidateQueries({ queryKey: ['showroom'] });
    },
    onError: (err: unknown) => {
      const error = err as { response?: { data?: { error?: string } } };
      toast({ id: 'settings-error', title: t('error'), description: error.response?.data?.error || t('serverError'), variant: 'destructive' });
    },
  });

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get('showroomName') as string,
      address: formData.get('showroomAddress') as string,
      phone: formData.get('showroomPhone') as string,
      ntn: formData.get('ntn') as string,
      invoiceFooter: formData.get('invoiceFooter') as string,
    };
    updateShowroomMutation.mutate(data);
  };

  return (
    <div className="p-6 max-w-3xl">
      <h1 className="text-2xl font-bold text-[#0F172A] mb-6">{t('settings')}</h1>

      <Card>
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#0F172A]">{t('profile') || 'Profile'}</h2>
            <p className="text-gray-500 text-sm">{t('manageAccount') || 'Manage your account and preferences'}</p>
          </div>
          <Avatar name={user?.name || 'Demo Owner'} size="lg" />
        </div>

        <div className="p-6 space-y-6">
          {/* Personal Info */}
          <div>
            <h3 className="font-semibold text-gray-700 mb-4">{t('personalInfo') || 'Personal Information'}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Full Name" placeholder="John Doe" defaultValue={user?.name} disabled />
              <Input label="Email" placeholder="owner@showroomsathi.pk" defaultValue={user?.email} disabled />
              <Input label="Phone" placeholder="+92 300 1234567" defaultValue={user?.phone} disabled />
              <Input label="CNIC" placeholder="12345-1234567-1" disabled />
            </div>
            <p className="text-xs text-gray-500 mt-2">Profile fields are managed via registration. Contact admin to change.</p>
          </div>

          {/* Preferences */}
          <div>
            <h3 className="font-semibold text-gray-700 mb-4">{t('preferences') || 'Preferences'}</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-medium text-gray-600">{t('darkMode') || 'Dark Mode'}</span>
                  <p className="text-xs text-gray-500">Switch between light and dark themes</p>
                </div>
                <Switch checked={darkMode} onCheckedChange={setDarkMode} />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-medium text-gray-600">{t('language') || 'Language'}</span>
                  <p className="text-xs text-gray-500">Choose your preferred language</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => i18nInstance.changeLanguage('en')}
                    className={`px-3 py-1 rounded-lg border text-sm font-medium transition ${language === 'en' ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]' : 'border-gray-300 text-gray-600 hover:bg-gray-100'}`}
                  >
                    English
                  </button>
                  <button
                    onClick={() => i18nInstance.changeLanguage('ur')}
                    className={`px-3 py-1 rounded-lg border text-sm font-medium transition ${language === 'ur' ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]' : 'border-gray-300 text-gray-600 hover:bg-gray-100'}`}
                  >
                    اردو
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Showroom Settings */}
          <div>
            <h3 className="font-semibold text-gray-700 mb-4">{t('showroomSettings') || 'Showroom Settings'}</h3>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label={t('showroomName') || 'Showroom Name'}
                  name="showroomName"
                  placeholder="Al-Madina Motors"
                  defaultValue={showroomData?.name}
                  required
                />
                <Input
                  label={t('showroomAddress') || 'Address'}
                  name="showroomAddress"
                  placeholder="Main University Road, Peshawar"
                  defaultValue={showroomData?.address}
                />
                <Input
                  label={t('showroomPhone') || 'Phone'}
                  name="showroomPhone"
                  placeholder="091-1234567"
                  defaultValue={showroomData?.phone}
                />
                <Input
                  label={t('ntn') || 'NTN'}
                  name="ntn"
                  placeholder="1234567-8"
                  defaultValue={showroomData?.ntn}
                />
              </div>
              <Input
                label={t('invoiceFooter') || 'Invoice Footer'}
                name="invoiceFooter"
                placeholder="Thank you for your business!"
                defaultValue={showroomData?.invoiceFooter}
              />
              <div className="pt-4">
                <Button type="submit" className="btn-primary w-full" isLoading={updateShowroomMutation.isPending}>
                  {t('save')}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default SettingsPage;