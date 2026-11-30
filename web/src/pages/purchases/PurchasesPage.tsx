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

interface Purchase {
  id: string;
  date: string;
  supplier: { name: string };
  car: { make: string; model: string; year: number };
  price: number;
  documentsStatus: string;
}

const PurchasesPage = () => {
  const { t } = useTranslation();
  const [purchases, setPurchases] = React.useState<Purchase[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchPurchases = async () => {
      try {
        const response = await api.get<{ purchases: Purchase[] }>('/purchases');
        setPurchases(response.data.purchases || []);
      } catch (err) {
        console.error('Failed to fetch purchases:', err);
        setPurchases([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPurchases();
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
          <h1 className="text-2xl font-bold text-[#0F172A]">{t('purchases')}</h1>
          <p className="text-gray-500">Manage vehicle purchases and stock intake</p>
        </div>
        <Button className="btn-primary">
          <Plus className="w-4 h-4 mr-2" /> {t('addPurchase')}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <StatCard title={t('totalPurchases')} value={formatPKR(12500000)} trend="up" trendValue="+15%" color="blue" />
        <StatCard title={t('pendingDocuments')} value="3" trend="neutral" color="amber" />
        <StatCard title={t('suppliers')} value="12" trend="neutral" color="primary" />
      </div>

      {purchases.length === 0 ? (
        <Card>
          <div className="h-64 flex items-center justify-center">
            <EmptyState
              title={t('noPurchases')}
              subtitle={t('noPurchasesDesc')}
              icon="ShoppingCart"
              action={<Button className="btn-primary"><Plus className="w-4 h-4 mr-2" /> {t('addPurchase')}</Button>}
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
                  <th className="px-4 py-3 text-sm font-medium text-gray-500">{t('supplier')}</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500">{t('car')}</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500">{t('price')}</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500">{t('documents')}</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500">{t('actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {purchases.map((purchase) => (
                  <tr key={purchase.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                    <td className="px-4 py-3 text-sm text-gray-600">{new Date(purchase.date).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-sm text-[#0F172A]">{purchase.supplier.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{purchase.car.make} {purchase.car.model} {purchase.car.year}</td>
                    <td className="px-4 py-3 text-sm text-[#0F172A] font-medium">{formatPKR(purchase.price)}</td>
                    <td className="px-4 py-3">
                      <Badge variant={purchase.documentsStatus === 'COMPLETE' ? 'success' : 'warning'} className="text-xs">
                        {purchase.documentsStatus}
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

export default PurchasesPage;