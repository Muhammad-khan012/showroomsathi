import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card } from '../../components/ui/Card';
import { StatCard } from '../../components/ui/StatCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import { Plus, Loader2, Eye } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { formatPKR } from '../../lib/utils';
import { api } from '../../lib/api';
import { useAuth } from '../../components/auth/AuthContext';
import { toast } from '../../components/ui/Toast';

interface Sale {
  id: string;
  date: string;
  customer: { name: string; phone?: string };
  car: { make: string; model: string; year: number };
  price: number;
  status: string;
  discount?: number;
  notes?: string;
}

interface SaleStats {
  todaySalesAmount: number;
  monthSalesAmount: number;
  pendingInstallmentsCount: number;
}

interface CreateSaleData {
  carId: string;
  customerId: string;
  price: number;
  discount?: number;
  date?: string;
  notes?: string;
}

interface CarOption {
  id: string;
  make: string;
  model: string;
  year: number;
  status: string;
}

interface CustomerOption {
  id: string;
  name: string;
  phone: string;
}

const SalesPage = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [addSaleOpen, setAddSaleOpen] = React.useState(false);
  const [viewSale, setViewSale] = React.useState<Sale | null>(null);
  const [cars, setCars] = React.useState<CarOption[]>([]);
  const [customers, setCustomers] = React.useState<CustomerOption[]>([]);

  // Fetch sales list
  const { data: salesData, isLoading: salesLoading, error: salesError, refetch: refetchSales } = useQuery({
    queryKey: ['sales', user?.id, user?.showroomId],
    queryFn: async () => {
      const res = await api.get('/sales');
      return res.data;
    },
    enabled: !!user?.showroomId,
  });

  // Fetch stats for stat cards
  const { data: statsData } = useQuery({
    queryKey: ['sales', 'stats'],
    queryFn: async () => {
      const res = await api.get('/dashboard');
      return res.data.stats;
    },
  });

  // Fetch cars for dropdown
  React.useEffect(() => {
    const fetchCars = async () => {
      try {
        const res = await api.get('/cars', { params: { status: 'IN_STOCK' } });
        setCars(res.data.cars || []);
      } catch (err) {
        console.error('Failed to fetch cars:', err);
      }
    };
    fetchCars();
  }, []);

  // Fetch customers for dropdown
  React.useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const res = await api.get('/customers');
        setCustomers(res.data.customers || []);
      } catch (err) {
        console.error('Failed to fetch customers:', err);
      }
    };
    fetchCustomers();
  }, []);

  const stats: SaleStats | undefined = statsData;

  const createSaleMutation = useMutation({
    mutationFn: async (data: CreateSaleData) => {
      const res = await api.post('/sales', data);
      return res.data;
    },
    onSuccess: () => {
      toast({ id: 'sale-created', title: t('success'), description: t('addSale') + ' ' + t('success'), variant: 'success' });
      setAddSaleOpen(false);
      queryClient.invalidateQueries({ queryKey: ['sales'] });
      queryClient.invalidateQueries({ queryKey: ['sales', 'stats'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err: unknown) => {
      const error = err as { response?: { data?: { error?: string } } };
      toast({ id: 'sale-error', title: t('error'), description: error.response?.data?.error || t('serverError'), variant: 'destructive' });
    },
  });

  const handleCreateSale = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data: CreateSaleData = {
      carId: formData.get('carId') as string,
      customerId: formData.get('customerId') as string,
      price: parseFloat(formData.get('price') as string),
      discount: parseFloat(formData.get('discount') as string) || 0,
      date: formData.get('date') as string || new Date().toISOString().split('T')[0],
      notes: formData.get('notes') as string || '',
    };
    createSaleMutation.mutate(data);
  };

  const sales = salesData?.sales || [];

  if (salesLoading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-[#0F172A]">{t('sales')}</h1>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          {[1, 2, 3].map((i) => (
            <StatCard key={i} title="..." value="..." trend="neutral" skeleton />
          ))}
        </div>
        <Card className="h-96">
          <div className="flex items-center justify-center h-full">
            <Loader2 className="w-8 h-8 text-[#1E3A8A] animate-spin" />
          </div>
        </Card>
      </div>
    );
  }

  if (salesError) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-[#0F172A]">{t('sales')}</h1>
        </div>
        <Card>
          <div className="p-6 text-center text-red-600">
            Failed to load sales. <button onClick={() => refetchSales()} className="text-primary-600 hover:underline ml-2">Retry</button>
          </div>
        </Card>
      </div>
    );
  }

  const todaySalesAmount = stats?.todaySalesAmount || 0;
  const monthSalesAmount = stats?.monthSalesAmount || 0;
  const pendingInstallments = stats?.pendingInstallmentsCount || 0;

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">{t('sales')}</h1>
          <p className="text-gray-500">Manage vehicle sales and revenue</p>
        </div>
        <Button className="btn-primary" onClick={() => setAddSaleOpen(true)}>
          <Plus className="w-4 h-4 mr-2" /> {t('addSale')}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <StatCard
          title={t('todaySales')}
          value={formatPKR(todaySalesAmount)}
          trend="up"
          trendValue={monthSalesAmount > 0 ? `+${((todaySalesAmount / monthSalesAmount) * 100).toFixed(0)}%` : undefined}
          color="green"
        />
        <StatCard
          title={t('monthSales')}
          value={formatPKR(monthSalesAmount)}
          trend="up"
          color="green"
        />
        <StatCard
          title={t('pendingInstallments')}
          value={pendingInstallments.toString()}
          trend="neutral"
          color="amber"
        />
      </div>

      {sales.length === 0 ? (
        <Card>
          <div className="h-64 flex items-center justify-center">
            <EmptyState
              title={t('noSales')}
              subtitle={t('noSalesDesc')}
              icon="ShoppingCart"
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
                {sales.map((sale: Sale) => (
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
                      <button
                        onClick={() => setViewSale(sale)}
                        className="text-xs text-primary-600 hover:underline flex items-center gap-1"
                      >
                        <Eye className="w-3 h-3" /> {t('view')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Add Sale Modal */}
      <Modal
        isOpen={addSaleOpen}
        onClose={() => setAddSaleOpen(false)}
        title={t('addSale')}
      >
        <form onSubmit={handleCreateSale} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('car')}</label>
            <Select
              id="carId"
              name="carId"
              required
              options={cars.filter(c => c.status === 'IN_STOCK').map(c => ({
                value: c.id,
                label: `${c.make} ${c.model} ${c.year} (${c.status})`,
              }))}
              placeholder={t('selectCar')}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('customer')}</label>
            <Select
              id="customerId"
              name="customerId"
              required
              options={customers.map(c => ({
                value: c.id,
                label: `${c.name} (${c.phone})`,
              }))}
              placeholder={t('selectCustomer')}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('price')}</label>
            <Input
              id="price"
              name="price"
              type="number"
              required
              min="0"
              step="1000"
              placeholder="0"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('discount') || 'Discount'}</label>
            <Input
              id="discount"
              name="discount"
              type="number"
              min="0"
              step="1000"
              placeholder="0"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('date')}</label>
            <Input
              id="date"
              name="date"
              type="date"
              defaultValue={new Date().toISOString().split('T')[0]}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('notes')}</label>
            <Input
              id="notes"
              name="notes"
              type="textarea"
              rows={3}
              placeholder={t('notesPlaceholder') || 'Optional notes'}
            />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setAddSaleOpen(false)}>
              {t('cancel')}
            </Button>
            <Button type="submit" isLoading={createSaleMutation.isPending}>
              {t('save')}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Sale Modal */}
      <Modal
        isOpen={!!viewSale}
        onClose={() => setViewSale(null)}
        title={t('viewSale') || 'Sale Details'}
      >
        {viewSale && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500">{t('date')}</p>
                <p className="font-medium">{new Date(viewSale.date).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('status')}</p>
                <Badge variant={viewSale.status === 'COMPLETED' ? 'success' : viewSale.status === 'PENDING' ? 'warning' : 'danger'}>
                  {viewSale.status}
                </Badge>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('customer')}</p>
                <p className="font-medium">{viewSale.customer.name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('car')}</p>
                <p className="font-medium">{viewSale.car.make} {viewSale.car.model} {viewSale.car.year}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('price')}</p>
                <p className="font-medium">{formatPKR(viewSale.price)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('discount') || 'Discount'}</p>
                <p className="font-medium">{viewSale.discount ? formatPKR(viewSale.discount) : '0'}</p>
              </div>
            </div>
            {viewSale.notes && (
              <div>
                <p className="text-xs text-gray-500">{t('notes')}</p>
                <p className="font-medium">{viewSale.notes}</p>
              </div>
            )}
            <div className="flex justify-end pt-4">
              <Button variant="outline" onClick={() => setViewSale(null)}>{t('close')}</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default SalesPage;