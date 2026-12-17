import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Shield,
  Smartphone,
  Globe,
  Zap,
  ShoppingCart,
  Users,
  CreditCard,
} from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import logoMark from '../../assets/logo-mark.svg';
import heroLogin from '../../assets/illustrations/hero-login.svg';

const LandingPage = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const isUrdu = i18n.language?.startsWith('ur');

  const toggleLang = () => i18n.changeLanguage(isUrdu ? 'en' : 'ur');
  const goLogin = () => navigate('/login');
  const goRegister = () => navigate('/register');

  const features = [
    { icon: ShoppingCart, tone: 'bg-blue-100 text-[#1E3A8A]', k: 'inventory', title: 'Inventory', desc: 'Track every car, photo, price and status in one place.' },
    { icon: Users, tone: 'bg-green-100 text-green-600', k: 'leads', title: 'Leads', desc: 'Follow up with buyers and never lose a customer.' },
    { icon: CreditCard, tone: 'bg-amber-100 text-amber-600', k: 'installments', title: 'Installments', desc: 'Plans, due dates, late fees and WhatsApp reminders.' },
    { icon: Smartphone, tone: 'bg-purple-100 text-purple-600', k: 'offline', title: 'Works offline', desc: 'Keep working without internet and sync later.' },
    { icon: Globe, tone: 'bg-orange-100 text-orange-600', k: 'language', title: 'English and Urdu', desc: 'Full Urdu support with right-to-left layout.' },
    { icon: Shield, tone: 'bg-red-100 text-red-600', k: 'security', title: 'Role based access', desc: 'Owner, manager, salesman and accountant see only what they need.' },
  ];

  const facts = [
    { value: '4', k: 'factRoles', label: 'User roles' },
    { value: '6', k: 'factPayments', label: 'Payment methods' },
    { value: '2', k: 'factLanguages', label: 'Languages' },
    { value: 'PKR', k: 'factCurrency', label: 'Lakh / Crore format' },
  ];

  const faqs = [
    { k: 'faq1', q: 'What is ShowroomSathi?', a: 'A showroom management system for car dealers in Pakistan: stock, sales, leads, installments and reports.' },
    { k: 'faq2', q: 'Can I use it in Urdu?', a: 'Yes. Switch the language any time and the whole app turns right-to-left.' },
    { k: 'faq3', q: 'What if my internet is slow?', a: 'The app is built to keep working offline and sync your changes when you are back online.' },
  ];

  return (
    <div className="min-h-screen bg-surface text-text">
      <nav className="px-4 py-3 border-b border-gray-100 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <img src={logoMark} alt="ShowroomSathi" className="h-8 w-8" />
          <span className="font-bold text-xl tracking-tight">ShowroomSathi</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={toggleLang} className="text-sm font-medium text-gray-600 hover:text-[#1E3A8A]">
            {isUrdu ? 'EN' : 'اردو'}
          </button>
          <Button variant="ghost" onClick={goLogin} className="text-sm">
            {t('signIn', 'Sign in')}
          </Button>
          <Button onClick={goRegister} className="text-sm">
            {t('createAccount', 'Create account')}
            <ArrowRight className="w-4 h-4 ms-2 rtl:rotate-180" />
          </Button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-12 md:py-20">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          <div className="text-center lg:text-start">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-sm font-medium mb-6">
              <Zap className="w-4 h-4" />
              <span>{t('newFeature', 'Built for Pakistani showrooms')}</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-[#1E3A8A] leading-tight mb-6">
              {t('heroTitle', 'Your showroom, in your pocket.')}
            </h1>
            <p className="text-lg md:text-xl text-gray-500 mb-8 max-w-xl mx-auto lg:mx-0">
              {t('heroSubtitle', 'Manage cars, customers, installments and profit from one simple app, in English and Urdu.')}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 mb-10">
              <Button onClick={goRegister} className="text-lg px-8 py-3">
                {t('getStartedFree', 'Get started')}
                <ArrowRight className="w-5 h-5 ms-2 rtl:rotate-180" />
              </Button>
              <Button variant="outline" onClick={goLogin} className="text-lg px-8 py-3">
                {t('signIn', 'Sign in')}
              </Button>
            </div>
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-sm text-gray-500">
              {[
                ['stockTick', 'Stock and sales'],
                ['qistTick', 'Installments'],
                ['urduSupport', 'Urdu support'],
              ].map(([k, label]) => (
                <div key={k} className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                  <span>{t(k, label)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <img src={heroLogin} alt="" className="w-full max-w-xl mx-auto" />
          </div>
        </div>

        <div className="mt-20 border-t border-gray-200 pt-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {facts.map((f) => (
              <div key={f.k} className="p-4">
                <div className="text-3xl font-bold text-[#1E3A8A]">{f.value}</div>
                <div className="text-gray-500 text-sm mt-1">{t(f.k, f.label)}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-[#0F172A] mb-4">{t('features', 'Features')}</h2>
            <p className="text-lg text-gray-500 max-w-2xl mx-auto">
              {t('featuresDesc', 'Everything a showroom owner needs, without the paperwork.')}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, tone, k, title, desc }) => (
              <Card key={k} className="p-6 rounded-xl shadow border border-gray-200 hover:shadow-lg transition-shadow">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${tone}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-medium text-[#0F172A] mb-2">{t(k, title)}</h3>
                <p className="text-gray-500 text-sm">{t(`${k}Desc`, desc)}</p>
              </Card>
            ))}
          </div>
        </div>

        <div className="mt-20">
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-bold text-[#0F172A] mb-4">{t('faqs', 'Questions')}</h2>
          </div>
          <div className="max-w-3xl mx-auto space-y-4">
            {faqs.map((f) => (
              <div key={f.k} className="rounded-xl bg-white p-5 border border-gray-200">
                <p className="font-medium text-gray-800">{t(`${f.k}Q`, f.q)}</p>
                <p className="text-gray-500 text-sm mt-1">{t(`${f.k}A`, f.a)}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-20 bg-[#1E3A8A] rounded-2xl p-8 md:p-12 text-center text-white">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">{t('readyToStart', 'Ready to organise your showroom?')}</h2>
          <p className="text-blue-100 mb-8 max-w-xl mx-auto">
            {t('readyToStartDesc', 'Create your account and add your first car in minutes.')}
          </p>
          <button
  onClick={goRegister}
  className="inline-flex items-center justify-center rounded-lg bg-white px-8 py-3 text-lg font-semibold text-[#1E3A8A] transition-colors hover:bg-blue-50"
>
  {t('createAccount', 'Create account')}
  <ArrowRight className="w-5 h-5 ms-2 rtl:rotate-180" />
</button>
        </div>
      </main>
    </div>
  );
};

export default LandingPage;