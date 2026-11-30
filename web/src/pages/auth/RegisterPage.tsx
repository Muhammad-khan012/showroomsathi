import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { User, Mail, Lock, Phone, Building } from 'lucide-react';

const RegisterPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [step, setStep] = React.useState(1);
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

  const nextStep = () => setStep(2);
  const prevStep = () => setStep(1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('ss_token', 'demo-token');
    localStorage.setItem('ss_user', JSON.stringify({ name: formData.name, email: formData.email, role: 'OWNER', showroomName: formData.showroomName }));
    navigate('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-md p-8 shadow-lg">
        <h1 className="text-2xl font-bold text-[#1E3A8A] mb-6 text-center">{t('register')}</h1>

        {step === 1 ? (
          <form onSubmit={(e) => { e.preventDefault(); nextStep(); }} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">{t('name')}</label>
              <Input icon={<User className="w-4 h-4 text-gray-400" />} placeholder="Full Name" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">{t('email')}</label>
              <Input icon={<Mail className="w-4 h-4 text-gray-400" />} type="email" placeholder="owner@showroomsathi.pk" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">{t('phone')}</label>
              <Input icon={<Phone className="w-4 h-4 text-gray-400" />} placeholder="+92 300 1234567" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">{t('password')}</label>
              <Input icon={<Lock className="w-4 h-4 text-gray-400" />} type="password" placeholder="••••••••" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} />
            </div>
            <Button type="submit" className="btn-primary w-full">{t('next')}</Button>
          </form>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <button type="button" onClick={prevStep} className="text-sm text-gray-600 hover:text-gray-900 mb-4 flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg> {t('previous')}
            </button>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">{t('showroomName')}</label>
              <Input icon={<Building className="w-4 h-4 text-gray-400" />} placeholder="Al-Madina Motors" value={formData.showroomName} onChange={(e) => setFormData({...formData, showroomName: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">{t('city')}</label>
              <Input placeholder="Peshawar" value={formData.city} onChange={(e) => setFormData({...formData, city: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">{t('showroomAddress')}</label>
              <Input placeholder="Main University Road" value={formData.showroomAddress} onChange={(e) => setFormData({...formData, showroomAddress: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1.5">{t('showroomPhone')}</label>
              <Input icon={<Phone className="w-4 h-4 text-gray-400" />} placeholder="091-1234567" value={formData.showroomPhone} onChange={(e) => setFormData({...formData, showroomPhone: e.target.value})} />
            </div>
            <Button type="submit" className="btn-primary w-full">{t('createAccount')}</Button>
          </form>
        )}
      </Card>
    </div>
  );
};

export default RegisterPage;