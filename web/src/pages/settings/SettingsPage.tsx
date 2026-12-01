import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Switch } from '../../components/ui/Switch';
import { Avatar } from '../../components/ui/Avatar';

const SettingsPage = () => {
  const { t, i18n: i18nInstance } = useTranslation();
const language = i18nInstance.language || 'en';
  const [darkMode, setDarkMode] = React.useState(false);

  return (
    <div className="p-6 max-w-3xl">
      <h1 className="text-2xl font-bold text-[#0F172A] mb-6">{t('settings')}</h1>

      <Card>
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#0F172A]">Profile</h2>
            <p className="text-gray-500 text-sm">Manage your account and preferences</p>
          </div>
          <Avatar name="Demo Owner" size="lg" />
        </div>

        <div className="p-6 space-y-6">
          {/* Personal Info */}
          <div>
            <h3 className="font-semibold text-gray-700 mb-4">Personal Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Full Name" placeholder="John Doe" />
              <Input label="Email" placeholder="owner@showroomsathi.pk" />
              <Input label="Phone" placeholder="+92 300 1234567" />
              <Input label="CNIC" placeholder="12345-1234567-1" />
            </div>
          </div>

          {/* Preferences */}
          <div>
            <h3 className="font-semibold text-gray-700 mb-4">Preferences</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-medium text-gray-600">Dark Mode</span>
                  <p className="text-xs text-gray-500">Switch between light and dark themes</p>
                </div>
                <Switch checked={darkMode} onCheckedChange={setDarkMode} />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-medium text-gray-600">Language</span>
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
            <h3 className="font-semibold text-gray-700 mb-4">Showroom Settings</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Showroom Name" placeholder="Al-Madina Motors" />
              <Input label="Address" placeholder="Main University Road, Peshawar" />
              <Input label="Phone" placeholder="091-1234567" />
              <Input label="NTN" placeholder="1234567-8" />
            </div>
            <Input label="Invoice Footer" placeholder="Thank you for your business!" />
          </div>

          <div className="pt-4">
            <Button className="btn-primary w-full">{t('save')}</Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default SettingsPage;