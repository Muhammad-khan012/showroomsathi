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
import { toast } from '../../components/ui/Toast';

interface Purchase {
  id: string;
  date: string;
  customer: { name: string; phone?: string };
  car: { make: string; model: string; year: number };
  price: number;
  documentsStatus?: string;
  notes?: string;
}

interface CreatePurchaseData {
  carId: string;
  customerId: string;
  price: number;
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

const PurchasesPage = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [addPurchaseOpen, setAddPurchaseOpen] = React.useState(false);
  const [viewPurchase, setViewPurchase] = React.useState<Purchase | null>(null);
  const [cars, setCars] = React.useState<CarOption[]>([]);
  const [customers, setCustomers] = React.useState<CustomerOption[]>([]);

  // Fetch purchases list
  const { data: purchasesData, isLoading: purchasesLoading, error: purchasesError, refetch: refetchPurchases } = useQuery({
    queryKey: ['purchases'],
    queryFn: async () => {
      const res = await api.get('/purchases');
      return res.data;
    },
  });

  // Fetch cars for dropdown
  React.useEffect(() => {
    const fetchCars = async () => {
      try {
        const res = await api.get('/cars');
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

  const createPurchaseMutation = useMutation({
    mutationFn: async (data: CreatePurchaseData) => {
      const res = await api.post('/purchases', data);
      return res.data;
    },
    onSuccess: () => {
      toast({ id: 'purchase-created', title: t('success'), description: t('addPurchase') + ' ' + t('success'), variant: 'success' });
      setAddPurchaseOpen(false);
      queryClient.invalidateQueries({ queryKey: ['purchases'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err: unknown) => {
      const error = err as { response?: { data?: { error?: string } } };
      toast({ id: 'purchase-error', title: t('error'), description: error.response?.data?.error || t('serverError'), variant: 'destructive' });
    },
  });

  const handleCreatePurchase = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data: CreatePurchaseData = {
      carId: formData.get('carId') as string,
      customerId: formData.get('customerId') as string,
      price: parseFloat(formData.get('price') as string),
      date: formData.get('date') as string || new Date().toISOString().split('T')[0],
      notes: formData.get('notes') as string || '',
    };
    createPurchaseMutation.mutate(data);
  };

  const purchases = purchasesData?.purchases || [];

  // Calculate dynamic stats from purchases
  const totalPurchasesAmount = purchases.reduce((sum: number, p: Purchase) => sum + Number(p.price || 0), 0);
  const pendingDocsCount = purchases.filter((p: Purchase) => p.documentsStatus !== 'COMPLETE').length;
  const suppliersCount = new Set(purchases.map((p: Purchase) => p.customer?.name)).size;

  if (purchasesLoading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-[#0F172A]">{t('purchases')}</h1>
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

  if (purchasesError) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-[#0F172A]">{t('purchases')}</h1>
        </div>
        <Card>
          <div className="p-6 text-center text-red-600">
            Failed to load purchases. <button onClick={() => refetchPurchases()} className="text-primary-600 hover:underline ml-2">Retry</button>
          </div>
        </Card>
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
        <Button className="btn-primary" onClick={() => setAddPurchaseOpen(true)}>
          <Plus className="w-4 h-4 mr-2" /> {t('addPurchase')}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <StatCard title={t('totalPurchases')} value={formatPKR(totalPurchasesAmount)} trend="up" trendValue="+15%" color="blue" />
        <StatCard title={t('pendingDocuments')} value={pendingDocsCount.toString()} trend="neutral" color="amber" />
        <StatCard title={t('suppliers')} value={suppliersCount.toString()} trend="neutral" color="amber" />
      </div>

      {purchases.length === 0 ? (
        <Card>
          <div className="h-64 flex items-center justify-center">
            <EmptyState
              title={t('noPurchases')}
              subtitle={t('noPurchasesDesc')}
              icon="ShoppingCart"
              action={<Button className="btn-primary" onClick={() => setAddPurchaseOpen(true)}><Plus className="w-4 h-4 mr-2" /> {t('addPurchase')}</Button>}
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
                {purchases.map((purchase: Purchase) => (
                  <tr key={purchase.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                    <td className="px-4 py-3 text-sm text-gray-600">{new Date(purchase.date).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-sm text-[#0F172A]">{purchase.customer?.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{purchase.car?.make} {purchase.car?.model} {purchase.car?.year}</td>
                    <td className="px-4 py-3 text-sm text-[#0F172A] font-medium">{formatPKR(purchase.price)}</td>
                    <td className="px-4 py-3">
                      <Badge variant={purchase.documentsStatus === 'COMPLETE' ? 'success' : 'warning'} className="text-xs">
                        {purchase.documentsStatus || 'PENDING'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => setViewPurchase(purchase)}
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

      {/* Add Purchase Modal */}
      <Modal
        isOpen={addPurchaseOpen}
        onClose={() => setAddPurchaseOpen(false)}
        title={t('addPurchase')}
      >
        <form onSubmit={handleCreatePurchase} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('car')}</label>
            <Select
              id="carId"
              name="carId"
              required
              options={cars.map(c => ({
                value: c.id,
                label: `${c.make} ${c.model} ${c.year} (${c.status})`,
              }))}
              placeholder={t('selectCar') || 'Select a vehicle'}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('supplier')}</label>
            <Select
              id="customerId"
              name="customerId"
              required
              options={customers.map(c => ({
                value: c.id,
                label: `${c.name} (${c.phone})`,
              }))}
              placeholder={t('selectSupplier') || 'Select supplier / seller'}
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
            <Button type="button" variant="outline" onClick={() => setAddPurchaseOpen(false)}>
              {t('cancel')}
            </Button>
            <Button type="submit" isLoading={createPurchaseMutation.isPending}>
              {t('save')}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Purchase Modal */}
      <Modal
        isOpen={!!viewPurchase}
        onClose={() => setViewPurchase(null)}
        title={t('viewPurchase') || 'Purchase Details'}
      >
        {viewPurchase && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500">{t('date')}</p>
                <p className="font-medium">{new Date(viewPurchase.date).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('documents')}</p>
                <Badge variant={viewPurchase.documentsStatus === 'COMPLETE' ? 'success' : 'warning'}>
                  {viewPurchase.documentsStatus || 'PENDING'}
                </Badge>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('supplier')}</p>
                <p className="font-medium">{viewPurchase.customer?.name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('car')}</p>
                <p className="font-medium">{viewPurchase.car?.make} {viewPurchase.car?.model} {viewPurchase.car?.year}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('price')}</p>
                <p className="font-medium">{formatPKR(viewPurchase.price)}</p>
              </div>
            </div>
            {viewPurchase.notes && (
              <div>
                <p className="text-xs text-gray-500">{t('notes')}</p>
                <p className="font-medium">{viewPurchase.notes}</p>
              </div>
            )}
            <div className="flex justify-end pt-4">
              <Button variant="outline" onClick={() => setViewPurchase(null)}>{t('close') || 'Close'}</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default PurchasesPage;