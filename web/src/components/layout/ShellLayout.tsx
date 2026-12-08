import * as React from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { getLanguageDir } from '../../i18n';
import { useTranslation } from 'react-i18next';
import { LayoutDashboard, ShoppingCart, Car, DollarSign, Globe, Moon, Calendar, UserCheck, BarChart3, Settings, Menu, LogOut, X, Bell, Users, Shield } from 'lucide-react';import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { useAuth } from '../auth/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';
import logo from '../../assets/logo.svg';
import logoMark from '../../assets/logo-mark.svg';
const MENU_ITEMS = [
  { key: 'dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['OWNER', 'MANAGER', 'SALESMAN', 'ACCOUNTANT'] },
  { key: 'inventory', path: '/inventory', icon: Car, roles: ['OWNER', 'MANAGER', 'SALESMAN'] },
  { key: 'leads', path: '/leads', icon: UserCheck, roles: ['OWNER', 'MANAGER', 'SALESMAN'] },
  { key: 'sales', path: '/sales', icon: DollarSign, roles: ['OWNER', 'MANAGER', 'SALESMAN', 'ACCOUNTANT'] },
  { key: 'purchases', path: '/purchases', icon: ShoppingCart, roles: ['OWNER', 'MANAGER', 'ACCOUNTANT'] },
  { key: 'installments', path: '/installments', icon: Calendar, roles: ['OWNER', 'MANAGER', 'SALESMAN', 'ACCOUNTANT'] },
  { key: 'payments', path: '/payments', icon: DollarSign, roles: ['OWNER', 'MANAGER', 'ACCOUNTANT'] },
  { key: 'cheques', path: '/cheques', icon: DollarSign, roles: ['OWNER', 'MANAGER', 'ACCOUNTANT'] },
  { key: 'expenses', path: '/expenses', icon: DollarSign, roles: ['OWNER', 'MANAGER', 'ACCOUNTANT'] },
  // Documents removed: no backend endpoint exists  { key: 'staff', path: '/staff', icon: Users, roles: ['OWNER', 'MANAGER'] },
  { key: 'brokers', path: '/brokers', icon: Users, roles: ['OWNER', 'MANAGER', 'ACCOUNTANT'] },
  { key: 'notifications', path: '/notifications', icon: Bell, roles: ['OWNER', 'MANAGER', 'SALESMAN', 'ACCOUNTANT'] },
  { key: 'auditLog', path: '/audit-log', icon: Shield, roles: ['OWNER'] },
  { key: 'reports', path: '/reports', icon: BarChart3, roles: ['OWNER', 'MANAGER', 'ACCOUNTANT'] },
  { key: 'settings', path: '/settings', icon: Settings, roles: ['OWNER', 'MANAGER'] },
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
  const [profileOpen, setProfileOpen] = React.useState(false);
  const [notifOpen, setNotifOpen] = React.useState(false);

  // Dark mode
  const [darkMode, setDarkMode] = React.useState(() => {
    try {
      const stored = localStorage.getItem('ss_darkMode');
      if (stored !== null) return stored === 'true';
    } catch {}
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  React.useEffect(() => {
    if (darkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    try {
      localStorage.setItem('ss_darkMode', String(darkMode));
    } catch {}
  }, [darkMode]);

  const language = i18nInstance.language || 'en';
  const dir = getLanguageDir(language);

  const toggleLang = () => {
    i18nInstance.changeLanguage(language === 'en' ? 'ur' : 'en');
    document.documentElement.dir = language === 'en' ? 'rtl' : 'ltr';
  };

  const handleLogout = () => {
    logout();
  };

  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(`${path}/`);

  const menuItems = MENU_ITEMS.filter((item) => item.roles.includes(user?.role || 'SALESMAN'));

  const queryClient = useQueryClient();
  const { data: notifs } = useQuery({
    queryKey: ['notifications', user?.id],
    queryFn: async () => { const res = await api.get('/notifications'); return res.data; },
    enabled: !!user,
  });

  const notificationsList = notifs?.notifications || notifs || [];
  const unreadCount = notificationsList.filter((n: any) => !n.read).length;

  const markAllRead = useMutation({
    mutationFn: async () => {
      await Promise.all(notificationsList.filter((n: any) => !n.read).map((n: any) => api.post(`/notifications/${n.id}/read`)));
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  React.useEffect(() => {
    document.documentElement.dir = dir;
    document.documentElement.lang = language;
    if (language === 'ur') {
      document.documentElement.classList.add('lang-ur');
      document.body.classList.add('urdu');
    } else {
      document.documentElement.classList.remove('lang-ur');
      document.body.classList.remove('urdu');
    }
  }, [language, dir]);

  return (
    <div className="min-h-screen bg-surface text-text" dir={dir} lang={language}>
      {/* Mobile top bar */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-white border-b shadow-sm z-40 dark:bg-gray-800 dark:border-gray-700">
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-gray-600 hover:text-gray-900 dark:text-gray-300">
          <Menu className="w-6 h-6" />
        </button>
        <div className="flex items-center gap-2">
          <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2 hover:opacity-80 transition-opacity" aria-label="Go to dashboard">
            <img src={logoMark} alt="Logo" className="h-8 w-8" />
            <span className="font-bold text-xl tracking-tight">ShowroomSathi</span>
          </button>
        </div>
        <button onClick={toggleLang} className="text-sm font-medium text-gray-600 dark:text-gray-300">
          {language === 'en' ? 'اردو' : 'EN'}
        </button>
      </div>

      {/* Desktop sidebar */}
      <aside className={`hidden md:flex flex-col w-64 border-r border-gray-200 bg-white shadow-sm fixed inset-y-0 left-0 z-20 dark:bg-gray-900 dark:border-gray-800`}>
        <div className="p-6 border-b border-gray-100 flex items-center gap-3 dark:border-gray-800">
          <button onClick={() => navigate('/dashboard')} className="flex items-center gap-3 hover:opacity-80 transition-opacity" aria-label="Go to dashboard">
            <img src={logo} alt="Logo" className="h-10 w-10" />
            <span className="font-bold text-xl tracking-tight dark:text-white">ShowroomSathi</span>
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
                    ? 'bg-[#1E3A8A]/10 text-[#1E3A8A] border border-[#1E3A8A]/20 dark:bg-blue-900/30 dark:text-blue-400'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100'
                }`}
              >
                <Icon className="w-5 h-5" />
                {t(`nav.${item.key}`)}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Mobile sidebar overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-30 bg-black/50 md:hidden" onClick={() => setMobileMenuOpen(false)} />
      )}
      <div className={`fixed inset-y-0 left-0 z-30 w-64 bg-white shadow-xl transform transition-transform duration-300 md:hidden dark:bg-gray-900 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="px-4 py-4 border-b flex justify-between items-center dark:border-gray-800">
          <div className="flex items-center gap-2">
            <button onClick={() => { navigate('/dashboard'); setMobileMenuOpen(false); }} className="flex items-center gap-2 hover:opacity-80 transition-opacity" aria-label="Go to dashboard">
              <img src={logoMark} alt="Logo" className="h-8 w-8" />
              <span className="font-bold text-xl tracking-tight dark:text-white">ShowroomSathi</span>
            </button>
          </div>
          <button onClick={() => setMobileMenuOpen(false)} className="text-gray-400 hover:text-gray-900 dark:text-gray-400">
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
                    ? 'bg-[#1E3A8A]/10 text-[#1E3A8A] border border-[#1E3A8A]/20 dark:bg-blue-900/30 dark:text-blue-400'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100'
                }`}
              >
                <Icon className="w-5 h-5" />
                {t(`nav.${item.key}`)}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Main content area */}
      <div className={`md:pl-64 min-h-screen transition-all duration-300`}>
        {/* Desktop top bar */}
        <div className="hidden md:flex items-center justify-between px-6 py-4 bg-white border-b shadow-sm sticky top-0 z-10 dark:bg-gray-800 dark:border-gray-700">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg dark:text-gray-300 dark:hover:bg-gray-700">
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2 hover:opacity-80 transition-opacity" aria-label="Go to dashboard">
                <img src={logo} alt="Logo" className="h-8 w-8" />
                <span className="font-bold text-xl tracking-tight dark:text-white">ShowroomSathi</span>
              </button>
            </div>
          </div>

          {location.pathname !== '/inventory' && (
            <div className="flex-1 max-w-2xl">
              <div className="relative">
                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder={t('search')}
                  onKeyDown={(e) => { if (e.key === 'Enter') navigate(`/inventory?search=${encodeURIComponent((e.target as any).value)}`); }}
                  className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-300 bg-white text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                />
              </div>
            </div>
          )}

          <div className="flex items-center gap-3">
            <button onClick={toggleLang} className="px-3 py-2 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-100 border border-gray-200 dark:text-gray-300 dark:hover:bg-gray-700 dark:border-gray-600">
              {language === 'en' ? 'اردو' : 'EN'}
            </button>
            <button onClick={() => setDarkMode(!darkMode)} className="p-2 text-gray-600 hover:text-gray-900 relative dark:text-gray-300 dark:hover:text-white">
              <Moon className="w-5 h-5" />
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button onClick={() => setNotifOpen(!notifOpen)} className="relative p-2 text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white">
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <Badge variant="danger" className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#DC2626] border border-white" />
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 bg-white border rounded-xl shadow-lg z-50 dark:bg-gray-800 dark:border-gray-700">
                  <div className="p-3 border-b dark:border-gray-700 flex justify-between items-center">
                    <span className="font-semibold dark:text-white">Notifications</span>
                    <button onClick={() => markAllRead.mutate()} className="text-xs text-blue-600 hover:underline">Mark all read</button>                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {notificationsList.length === 0 ? (
                      <div className="p-4 text-center text-gray-500 text-sm">No notifications</div>
                    ) : (
                      notificationsList.slice(0, 5).map((n: any) => (
                        <div key={n.id} className="p-3 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                          <p className="text-sm dark:text-gray-200">{n.message || n.title}</p>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="p-2 text-center border-t dark:border-gray-700">
                    <button onClick={() => { navigate('/notifications'); setNotifOpen(false); }} className="text-sm text-blue-600 hover:underline">View all</button>
                  </div>
                </div>
              )}
            </div>

            {/* Profile Menu */}
            <div className="relative flex items-center gap-2 ml-4">
              <button onClick={() => setProfileOpen((p) => !p)} className="flex items-center gap-2">
                <Avatar name={user?.name} size="md" />
                <div className="hidden md:block text-left">
                  <p className="text-sm font-semibold text-[#0F172A] dark:text-white">{user?.name}</p>
                  <p className="text-xs text-gray-500 capitalize dark:text-gray-400">{user?.role}</p>
                </div>
              </button>
              {profileOpen && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-white border rounded-xl shadow-lg z-50 dark:bg-gray-800 dark:border-gray-700">
                  <button onClick={() => { navigate('/settings'); setProfileOpen(false); }} className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-gray-200">My Profile</button>
                  <button onClick={() => { navigate('/settings'); setProfileOpen(false); }} className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-gray-200">Change Password</button>
                  <button onClick={() => { navigate('/settings'); setProfileOpen(false); }} className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-gray-200">Settings</button>
                  <button data-testid="logout" onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[#DC2626] hover:bg-red-50 rounded-xl dark:hover:bg-red-900/20">
                    <LogOut className="w-4 h-4" /> {t('logout')}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <Outlet />
      </div>
    </div>
  );
};

export default ShellLayout;
