import * as React from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { getLanguageDir } from '../../i18n';
import { useTranslation } from 'react-i18next';
import { LayoutDashboard, ShoppingCart, Car, DollarSign, Globe, Moon, Calendar, UserCheck, BarChart3, Settings, Menu, LogOut, X, Bell, FileText, Users, Shield } from 'lucide-react';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { useAuth } from '../auth/AuthContext';

const MENU_ITEMS = [
  { key: 'dashboard', label: 'dashboard', labelUr: 'ڈیش بورڈ', path: '/dashboard', icon: LayoutDashboard, roles: ['OWNER', 'MANAGER', 'SALESMAN', 'ACCOUNTANT'] },
  { key: 'inventory', label: 'inventory', labelUr: 'انوینٹری', path: '/inventory', icon: Car, roles: ['OWNER', 'MANAGER', 'SALESMAN'] },
  { key: 'leads', label: 'leads', labelUr: 'لیڈز', path: '/leads', icon: UserCheck, roles: ['OWNER', 'MANAGER', 'SALESMAN'] },
  { key: 'sales', label: 'sales', labelUr: 'فروخت', path: '/sales', icon: DollarSign, roles: ['OWNER', 'MANAGER', 'SALESMAN', 'ACCOUNTANT'] },
  { key: 'purchases', label: 'purchases', labelUr: 'خریداری', path: '/purchases', icon: ShoppingCart, roles: ['OWNER', 'MANAGER', 'ACCOUNTANT'] },
  { key: 'installments', label: 'installments', labelUr: 'اقساط', path: '/installments', icon: Calendar, roles: ['OWNER', 'MANAGER', 'SALESMAN', 'ACCOUNTANT'] },
  { key: 'payments', label: 'payments', labelUr: 'ادائیگی', path: '/payments', icon: DollarSign, roles: ['OWNER', 'MANAGER', 'ACCOUNTANT'] },
  { key: 'cheques', label: 'cheques', labelUr: 'چیک', path: '/cheques', icon: DollarSign, roles: ['OWNER', 'MANAGER', 'ACCOUNTANT'] },
  { key: 'expenses', label: 'expenses', labelUr: 'اخرجات', path: '/expenses', icon: DollarSign, roles: ['OWNER', 'MANAGER', 'ACCOUNTANT'] },
  { key: 'documents', label: 'documents', labelUr: 'دستاویزات', path: '/documents', icon: FileText, roles: ['OWNER', 'MANAGER', 'ACCOUNTANT'] },
  { key: 'staff', label: 'staff', labelUr: 'عملہ', path: '/staff', icon: Users, roles: ['OWNER', 'MANAGER'] },
  { key: 'brokers', label: 'brokers', labelUr: 'بروکرز', path: '/brokers', icon: Users, roles: ['OWNER', 'MANAGER', 'ACCOUNTANT'] },
  { key: 'notifications', label: 'notifications', labelUr: 'نوٹیفیکیشنز', path: '/notifications', icon: Bell, roles: ['OWNER', 'MANAGER', 'SALESMAN', 'ACCOUNTANT'] },
  { key: 'auditLog', label: 'auditLog', labelUr: 'آڈیٹ لاگ', path: '/audit-log', icon: Shield, roles: ['OWNER'] },
  { key: 'reports', label: 'reports', labelUr: 'رپورٹس', path: '/reports', icon: BarChart3, roles: ['OWNER', 'MANAGER', 'ACCOUNTANT'] },
  { key: 'settings', label: 'settings', labelUr: 'ترتیبات', path: '/settings', icon: Settings, roles: ['OWNER', 'MANAGER'] },
];

interface ShellLayoutProps {
  children?: React.ReactNode;
}

export const ShellLayout = ({}: ShellLayoutProps) => {
  const { user, logout } = useAuth();
  const { t, i18n: i18nInstance } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [darkMode] = React.useState(false);

  const language = i18nInstance.language || 'en';
  const dir = getLanguageDir(language);

  const toggleLang = () => {
    i18nInstance.changeLanguage(language === 'en' ? 'ur' : 'en');
    document.documentElement.dir = language === 'en' ? 'rtl' : 'ltr';
  };

  const handleLogout = () => {
    if (window.confirm(t('logoutConfirm'))) {
      logout();
      navigate('/login');
    }
  };

  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(`${path}/`);

  const menuItems = MENU_ITEMS.filter((item) => item.roles.includes(user?.role || 'SALESMAN'));

  React.useEffect(() => {
    document.documentElement.dir = dir;
    document.documentElement.lang = language;
    if (language === 'ur') {
      document.body.classList.add('urdu');
    } else {
      document.body.classList.remove('urdu');
    }
  }, [language, dir]);

  React.useEffect(() => {
    if (darkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [darkMode]);

  return (
    <div className="min-h-screen bg-surface text-text" dir={dir} lang={language}>
      {/* Mobile top bar */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-white border-b shadow-sm z-40">
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-gray-600 hover:text-gray-900">
          <Menu className="w-6 h-6" />
        </button>
        <div className="flex items-center gap-2">
          <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2 hover:opacity-80 transition-opacity" aria-label="Go to dashboard">
            <img src="/src/assets/logo-mark.svg" alt="Logo" className="h-8 w-8" />
            <span className="font-bold text-xl tracking-tight">ShowroomSathi</span>
          </button>
        </div>
        <button onClick={toggleLang} className="text-sm font-medium text-gray-600">
          {language === 'en' ? 'اردو' : 'EN'}
        </button>
      </div>

      {/* Desktop sidebar */}
      <aside className={`hidden md:flex flex-col w-64 border-r border-gray-200 bg-white shadow-sm fixed inset-y-0 left-0 z-20`}>
        <div className="p-6 border-b border-gray-100 flex items-center gap-3">
          <button onClick={() => navigate('/dashboard')} className="flex items-center gap-3 hover:opacity-80 transition-opacity" aria-label="Go to dashboard">
            <img src="/src/assets/logo.svg" alt="Logo" className="h-10 w-10" />
            <span className="font-bold text-xl tracking-tight">ShowroomSathi</span>
          </button>
        </div>
        <nav className="flex-1 px-4 py-4 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <button
                key={item.key}
                onClick={() => navigate(item.path)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#1E3A8A]/10 text-[#1E3A8A] border border-[#1E3A8A]/20'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <Icon className="w-5 h-5" />
                {t(item.labelUr || item.label)}
              </button>
            );
          })}
        </nav>
        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center gap-3 mb-4">
            <Avatar name={user?.name} size="sm" />
            <div>
              <p className="text-sm font-semibold text-[#0F172A]">{user?.name}</p>
              <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[#DC2626] hover:bg-red-50 rounded-xl">
            <LogOut className="w-4 h-4" /> {t('logout')}
          </button>
        </div>
      </aside>

      {/* Mobile sidebar overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-30 bg-black/50 md:hidden" onClick={() => setMobileMenuOpen(false)} />
      )}
      <div className={`fixed inset-y-0 left-0 z-30 w-64 bg-white shadow-xl transform transition-transform duration-300 md:hidden ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="px-4 py-4 border-b flex justify-between items-center">
          <div className="flex items-center gap-2">
            <button onClick={() => { navigate('/dashboard'); setMobileMenuOpen(false); }} className="flex items-center gap-2 hover:opacity-80 transition-opacity" aria-label="Go to dashboard">
              <img src="/src/assets/logo-mark.svg" alt="Logo" className="h-8 w-8" />
              <span className="font-bold text-xl tracking-tight">ShowroomSathi</span>
            </button>
          </div>
          <button onClick={() => setMobileMenuOpen(false)} className="text-gray-400 hover:text-gray-900">
            <X className="w-5 h-5" />
          </button>
        </div>
        <nav className="px-4 py-4 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <button
                key={item.key}
                onClick={() => { navigate(item.path); setMobileMenuOpen(false); }}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#1E3A8A]/10 text-[#1E3A8A] border border-[#1E3A8A]/20'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <Icon className="w-5 h-5" />
                {t(item.labelUr || item.label)}
              </button>
            );
          })}
        </nav>
        <div className="p-4 border-t">
          <button onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[#DC2626] hover:bg-red-50 rounded-xl">
            <LogOut className="w-4 h-4" /> {t('logout')}
          </button>
        </div>
      </div>

      {/* Main content area */}
      <div className={`md:pl-64 min-h-screen transition-all duration-300`}>
        {/* Desktop top bar */}
        <div className="hidden md:flex items-center justify-between px-6 py-4 bg-white border-b shadow-sm sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2 hover:opacity-80 transition-opacity" aria-label="Go to dashboard">
                <img src="/src/assets/logo.svg" alt="Logo" className="h-8 w-8" />
                <span className="font-bold text-xl tracking-tight">ShowroomSathi</span>
              </button>
            </div>
          </div>

          <div className="flex-1 max-w-2xl">
            <div className="relative">
              <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder={t('search')}
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-300 bg-white text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] text-sm"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button onClick={toggleLang} className="px-3 py-2 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-100 border border-gray-200">
              {language === 'en' ? 'اردو' : 'EN'}
            </button>
            <button className="p-2 text-gray-600 hover:text-gray-900 relative">
              <Moon className="w-5 h-5" />
              <Badge variant="gray" className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#16A34A] border border-white" />
            </button>
            <button className="relative p-2 text-gray-600 hover:text-gray-900">
              <Bell className="w-5 h-5" />
              <Badge variant="danger" className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#DC2626] border border-white" />
            </button>
            <div className="flex items-center gap-2 ml-4">
              <Avatar name={user?.name} size="md" />
              <div className="hidden md:block">
                <p className="text-sm font-semibold text-[#0F172A]">{user?.name}</p>
                <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
              </div>
              <button onClick={handleLogout} className="text-xs text-[#DC2626] hover:underline">{t('logout')}</button>
            </div>
          </div>
        </div>

        <Outlet />
      </div>
    </div>
  );
};

export default ShellLayout;
