import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { StatCard } from '../../components/ui/StatCard';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { Loader2, Activity, Package, DollarSign, AlertCircle, ChevronRight } from 'lucide-react';
import { formatPKR } from '../../lib/utils';
import { api } from '../../lib/api';
import { useAuth } from '../../components/auth/AuthContext';

interface DashboardStats {
  totalCarsInStock: number;
  totalStockValue: number;
  todaySalesCount: number;
  todaySalesAmount: number;
  monthSalesCount: number;
  monthSalesAmount: number;
  pendingInstallmentsCount: number;
  activeLeadsCount: number;
}

interface SaleSummary {
  id: string;
  date: string;
  car: { make: string; model: string; year: number };
  customer: { name: string };
  price: number;
}

interface CarStatusGroup {
  status: string;
  count: number;
}

interface DashboardResponse {
  stats: DashboardStats;
  carsByStatus: CarStatusGroup[];
  recentSales: SaleSummary[];
}

const DashboardPage = () => {
  const { t } = useTranslation();
  const { user } = useAuth();

  const { data, isLoading, error, refetch } = useQuery<DashboardResponse>({
    queryKey: ['dashboard', user?.id, user?.showroomId],
    queryFn: async () => {
      const res = await api.get('/dashboard');
      return res.data;
    },
    enabled: !!user?.showroomId,
  });

  if (isLoading) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold text-[#0F172A] mb-6">{t('dashboard')}</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[1, 2, 3, 4].map((i) => (
            <StatCard key={i} title="..." value="..." trend="neutral" skeleton />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 h-96">
            <div className="flex items-center justify-center h-full">
              <Loader2 className="w-8 h-8 text-[#1E3A8A] animate-spin" />
            </div>
          </Card>
          <Card className="h-96">
            <div className="flex items-center justify-center h-full">
              <Loader2 className="w-8 h-8 text-[#1E3A8A] animate-spin" />
            </div>
          </Card>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold text-[#0F172A] mb-6">{t('dashboard')}</h1>
        <Card>
          <div className="p-6 text-center text-red-600">
            Failed to load dashboard. <button onClick={() => refetch()} className="text-primary-600 hover:underline ml-2">Retry</button>
          </div>
        </Card>
      </div>
    );
  }

  const stats = data?.stats;
  const recentSales = data?.recentSales || [];
  const carsByStatus = data?.carsByStatus || [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'IN_STOCK': return 'bg-green-500';
      case 'BOOKED': return 'bg-amber-500';
      case 'SOLD': return 'bg-blue-500';
      case 'UNDER_REPAIR': return 'bg-red-500';
      case 'CONSIGNMENT': return 'bg-purple-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'IN_STOCK': return t('statusInStock') || 'In Stock';
      case 'BOOKED': return t('statusBooked') || 'Booked';
      case 'SOLD': return t('statusSold') || 'Sold';
      case 'UNDER_REPAIR': return t('statusUnderRepair') || 'Under Repair';
      case 'CONSIGNMENT': return t('statusConsignment') || 'Consignment';
      default: return status;
    }
  };

  const todayCarsInStock = stats?.totalCarsInStock || 0;
  const todayStockValue = stats?.totalStockValue || 0;
  const todaySalesCount = stats?.todaySalesCount || 0;
  const todaySalesAmount = stats?.todaySalesAmount || 0;
  const monthSalesAmount = stats?.monthSalesAmount || 0;
  // Unused pendingInstallmentsCount and activeLeadsCount removed to fix TS6133

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#0F172A]">{t('dashboard')}</h1>
        <div className="flex items-center gap-2">
          <button className="btn-ghost text-sm" onClick={() => refetch()} title="Refresh">
            <Loader2 className="w-4 h-4" />
          </button>
          <button className="btn-primary text-sm">
            {t('todaySummary')}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          title={t('todaySales')}
          value={formatPKR(todaySalesAmount)}
          trend="neutral"
          trendValue={monthSalesAmount > 0 ? `+${((todaySalesAmount / monthSalesAmount) * 100).toFixed(0)}%` : '—'}
          icon={<DollarSign className="w-5 h-5 text-[#1E3A8A]" />}
          color="blue"
        />
        <StatCard
          title={t('monthSales')}
          value={formatPKR(monthSalesAmount)}
          trend="neutral"
          trendValue={monthSalesAmount > 0 ? `+${((monthSalesAmount / (monthSalesAmount || 1)) * 100).toFixed(0)}%` : '—'}
          icon={<Activity className="w-5 h-5 text-[#16A34A]" />}
          color="green"
        />
        <StatCard
          title={t('stockCount')}
          value={todayCarsInStock.toString()}
          trend="neutral"
          trendValue="—"
          icon={<Package className="w-5 h-5 text-[#F59E0B]" />}
          color="amber"
        />
        <StatCard
          title={t('stockValue')}
          value={formatPKR(todayStockValue)}
          trend="neutral"
          trendValue="—"
          icon={<AlertCircle className="w-5 h-5 text-[#DC2626]" />}
          color="red"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <h3 className="text-lg font-semibold mb-4">{t('recentActivity')}</h3>
          <div className="space-y-3">
            {recentSales.length === 0 ? (
              <div className="h-64 flex items-center justify-center">
                <EmptyState
                  title={t('noSales') || 'No sales yet'}
                  subtitle={t('noSalesDesc') || 'Record your first sale to get started.'}
                  icon="ShoppingCart"
                />
              </div>
            ) : (
              recentSales.map((sale) => (
                <div key={sale.id} className="flex items-center justify-between p-3 border-b border-gray-100 hover:bg-gray-50 transition rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-xs font-medium">
                      {sale.car.make?.charAt(0) || 'C'}{sale.car.model?.charAt(0) || ''}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#0F172A]">{sale.car.make} {sale.car.model} {sale.car.year}</p>
                      <p className="text-xs text-gray-500">{sale.customer.name} • {new Date(sale.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <span className="text-sm font-medium text-green-600 flex items-center gap-1">
                    <ChevronRight className="w-4 h-4" />
                    {t('sold') || 'Sold'}
                  </span>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card>
          <h3 className="text-lg font-semibold mb-4">{t('stockAging') || 'Stock by Status'}</h3>
          <div className="space-y-4">
            {carsByStatus.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                <Package className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p className="text-sm">{t('noCars') || 'No cars in inventory'}</p>
              </div>
            ) : (
              carsByStatus.map((group) => (
                <div key={group.status} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${getStatusColor(group.status)}`} />
                    <span className="text-sm text-gray-600">{getStatusLabel(group.status)}</span>
                  </div>
                  <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${getStatusColor(group.status)}`}
                      style={{ width: todayCarsInStock > 0 ? `${(group.count / todayCarsInStock) * 100}%` : '0%' }}
                    />
                  </div>
                  <span className="text-sm font-medium text-gray-900 ml-3">{group.count}</span>
                </div>
              ))
            )}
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
              <p className="text-xs text-gray-500">{t('stockCount') || 'Total Cars'}</p>
              <p className="text-lg font-bold text-[#0F172A]">{todayCarsInStock}</p>
            </div>
            <div className="bg-white p-3 rounded-lg border border-gray-200">
              <p className="text-xs text-gray-500">{t('todaySales') || 'Sold Today'}</p>
              <p className="text-lg font-bold text-[#0F172A]">{todaySalesCount}</p>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">{t('todaySales') || 'Revenue Today'}</span>
            <span className="text-lg font-bold text-[#F59E0B]">{formatPKR(todaySalesAmount)}</span>
          </div>
          <button className="mt-4 w-full btn-outline">{t('shareWhatsApp')}</button>
        </div>
      </Card>
    </div>
  );
};

export default DashboardPage;