import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { StatCard } from '../../components/ui/StatCard';
import { Card } from '../../components/ui/Card';
import { Activity, Package, DollarSign } from 'lucide-react';
import { formatPKR } from '../../lib/utils';

const DashboardPage = () => {
  const { t } = useTranslation();

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#0F172A]">{t('dashboard')}</h1>
        <div className="flex items-center gap-2">
          <button className="btn-ghost text-sm">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
          </button>
          <button className="btn-primary text-sm">
            {t('todaySummary')}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          title={t('todaySales')}
          value={formatPKR(245000)}
          trend="up"
          trendValue="+12%"
          icon={<DollarSign className="w-5 h-5 text-[#1E3A8A]" />}
          color="blue"
        />
        <StatCard
          title={t('monthSales')}
          value={formatPKR(1850000)}
          trend="up"
          trendValue="+8%"
          icon={<Activity className="w-5 h-5 text-[#16A34A]" />}
          color="green"
        />
        <StatCard
          title={t('stockCount')}
          value="28"
          trend="neutral"
          icon={<Package className="w-5 h-5 text-[#F59E0B]" />}
          color="amber"
        />
        <StatCard
          title={t('stockValue')}
          value={formatPKR(45600000)}
          trend="down"
          trendValue="-2%"
          icon={<AlertCircle className="w-5 h-5 text-[#DC2626]" />}
          color="red"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <h3 className="text-lg font-semibold mb-4">{t('recentActivity')}</h3>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center justify-between p-3 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-xs font-medium">
                    C{i}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[#0F172A]">Toyota Corolla 2023</p>
                    <p className="text-xs text-gray-500">Peshawar • 2 hours ago</p>
                  </div>
                </div>
                <span className="text-sm font-medium text-green-600">Sold</span>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h3 className="text-lg font-semibold mb-4">Stock Aging</h3>
          <div className="space-y-4">
            {[30, 60, 90].map((days) => (
              <div key={days} className="flex items-center justify-between">
                <span className="text-sm text-gray-600">{days} days+</span>
                <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${days === 30 ? 'bg-green-500' : days === 60 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: `${100 - days / 100}%` }} />
                </div>
                <span className="text-sm font-medium text-gray-900">{days === 30 ? '85%' : days === 60 ? '45%' : '12%'}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Aaj ka hisaab card */}
      <Card className="mt-6 border-[#F59E0B] shadow-lg">
        <div className="bg-[#F59E0B]/10 p-6 rounded-xl border border-[#F59E0B]/30">
          <h3 className="text-xl font-bold text-[#0F172A] mb-2 flex items-center gap-2">
            <svg className="w-5 h-5 text-[#F59E0B]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
            {t('todaySummary')}
          </h3>
          <p className="text-gray-600 mb-4">Today's complete showroom summary for quick WhatsApp sharing.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div className="bg-white p-3 rounded-lg border border-gray-200">
              <p className="text-xs text-gray-500">Total Cars</p>
              <p className="text-lg font-bold text-[#0F172A]">28</p>
            </div>
            <div className="bg-white p-3 rounded-lg border border-gray-200">
              <p className="text-xs text-gray-500">Sold Today</p>
              <p className="text-lg font-bold text-[#0F172A]">3</p>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Revenue Today</span>
            <span className="text-lg font-bold text-[#F59E0B]">{formatPKR(245000)}</span>
          </div>
          <button className="mt-4 w-full btn-outline">{t('shareWhatsApp')}</button>
        </div>
      </Card>
    </div>
  );
};

export default DashboardPage;