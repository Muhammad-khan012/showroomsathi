import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Card } from '../../components/ui/Card';
import { StatCard } from '../../components/ui/StatCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { Plus, Loader2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { formatPKR } from '../../lib/utils';
import { api } from '../../lib/api';

interface Sale {
  id: string;
  date: string;
  customer: { name: string };
  car: { make: string; model: string; year: number };
  price: number;
  status: string;
}

const SalesPage = () => {
  const { t } = useTranslation();
  const [sales, setSales] = React.useState<Sale[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchSales = async () => {
      try {
        const response = await api.get<{ sales: Sale[] }>('/sales');
        setSales(response.data.sales || []);
      } catch (err) {
        console.error('Failed to fetch sales:', err);
        setSales([]);
      } finally {
        setLoading(false);
      }
    };

    fetchSales();
  }, []);

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-[#1E3A8A] animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">{t('sales')}</h1>
          <p className="text-gray-500">Manage vehicle sales and revenue</p>
        </div>
        <Button className="btn-primary">
          <Plus className="w-4 h-4 mr-2" /> {t('addSale')}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <StatCard title={t('todaySales')} value={formatPKR(245000)} trend="up" trendValue="+12%" color="green" />
        <StatCard title={t('monthSales')} value={formatPKR(1850000)} trend="up" trendValue="+8%" color="green" />
        <StatCard title={t('pendingInstallments')} value="8" trend="neutral" color="amber" />
      </div>

      {sales.length === 0 ? (
        <Card>
          <div className="h-64 flex items-center justify-center">
            <EmptyState
              title={t('noSales')}
              subtitle={t('noSalesDesc')}
              icon="ShoppingCart"
              action={<Button className="btn-primary"><Plus className="w-4 h-4 mr-2" /> {t('addSale')}</Button>}
            />
          </div>
        </Card>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="px-4 py-3 text-sm font-medium text-gray-500">{t('date')}</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500">{t('customer')}</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500">{t('car')}</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500">{t('price')}</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500">{t('status')}</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500">{t('actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {sales.map((sale) => (
                  <tr key={sale.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                    <td className="px-4 py-3 text-sm text-gray-600">{new Date(sale.date).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-sm text-[#0F172A]">{sale.customer.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{sale.car.make} {sale.car.model} {sale.car.year}</td>
                    <td className="px-4 py-3 text-sm text-[#0F172A] font-medium">{formatPKR(sale.price)}</td>
                    <td className="px-4 py-3">
                      <Badge variant={sale.status === 'COMPLETED' ? 'success' : sale.status === 'PENDING' ? 'warning' : 'danger'} className="text-xs">
                        {sale.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <button className="text-xs text-primary-600 hover:underline">{t('view')}</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
};

export default SalesPage;