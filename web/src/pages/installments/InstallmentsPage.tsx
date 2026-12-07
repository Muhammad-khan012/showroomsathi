import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { useAuth } from '../../components/auth/AuthContext';
import { Card } from '../../components/ui/Card';
import { StatCard } from '../../components/ui/StatCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Plus, Loader2, Eye, Calendar } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { formatPKR } from '../../lib/utils';
import { toast } from '../../components/ui/Toast';

interface InstallmentPlan {
  id: string;
  saleId: string;
  customerId: string;
  downPayment: number;
  totalAmount: number;
  months: number;
  markupPercent?: number;
  monthlyAmount: number;
  startDate: string;
  status: string;
  customer: { name: string; phone?: string };
  sale?: { car: { make: string; model: string; year: number } };
  installments: Installment[];
}

interface Installment {
  id: string;
  planId: string;
  installmentNo: number;
  dueDate: string;
  amount: number;
  paidAmount: number;
  paidAt?: string;
  status: string;
  penalty?: number;
  plan?: { customer?: { name: string }; months?: number };
}

interface CreateInstallmentPlanData {
  saleId: string;
  customerId: string;
  downPayment: number;
  totalAmount: number;
  months: number;
  markupPercent?: number;
  startDate: string;
}

interface SaleOption {
  id: string;
  customer: { id: string; name: string };
  car: { make: string; model: string; year: number };
  price: number;
}

interface CustomerOption {
  id: string;
  name: string;
  phone: string;
}

const InstallmentsPage = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [addPlanOpen, setAddPlanOpen] = React.useState(false);
  const [viewPlan, setViewPlan] = React.useState<InstallmentPlan | null>(null);
  const [payInstallment, setPayInstallment] = React.useState<Installment | null>(null);
  const [sales, setSales] = React.useState<SaleOption[]>([]);
  const [customers, setCustomers] = React.useState<CustomerOption[]>([]);

  const { data: plansData, isLoading: plansLoading, error: plansError, refetch: refetchPlans } = useQuery({
    queryKey: ['installments', user?.id, user?.showroomId],
    queryFn: async () => {
      const res = await api.get('/installments');
      return res.data;
    },
    enabled: !!user?.showroomId,
  });

  React.useEffect(() => {
    const fetchSales = async () => {
      try {
        const res = await api.get('/sales', { params: { limit: 100 } });
        setSales(res.data.sales || []);
      } catch (err) {
        console.error('Failed to fetch sales:', err);
      }
    };
    fetchSales();
  }, []);

  React.useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const res = await api.get('/customers', { params: { limit: 100 } });
        setCustomers(res.data.customers || []);
      } catch (err) {
        console.error('Failed to fetch customers:', err);
      }
    };
    fetchCustomers();
  }, []);


  const createPlanMutation = useMutation({
    mutationFn: async (data: CreateInstallmentPlanData) => {
      const res = await api.post('/installments', data);
      return res.data;
    },
    onSuccess: () => {
      toast({ id: 'plan-created', title: t('success'), description: t('addPlan') + ' ' + t('success'), variant: 'success' });
      setAddPlanOpen(false);
      queryClient.invalidateQueries({ queryKey: ['installments'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err: unknown) => {
      const error = err as { response?: { data?: { error?: string } } };
      toast({ id: 'plan-error', title: t('error'), description: error.response?.data?.error || t('serverError'), variant: 'destructive' });
    },
  });

  const payInstallmentMutation = useMutation({
    mutationFn: async ({ id, paidAmount, penalty }: { id: string; paidAmount: number; penalty?: number }) => {
      const res = await api.post(`/installments/${id}/pay`, { paidAmount, penalty });
      return res.data;
    },
    onSuccess: () => {
      toast({ id: 'installment-paid', title: t('success'), description: t('pay') + ' ' + t('success'), variant: 'success' });
      setPayInstallment(null);
      queryClient.invalidateQueries({ queryKey: ['installments'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err: unknown) => {
      const error = err as { response?: { data?: { error?: string } } };
      toast({ id: 'installment-pay-error', title: t('error'), description: error.response?.data?.error || t('serverError'), variant: 'destructive' });
    },
  });

  const handleCreatePlan = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data: CreateInstallmentPlanData = {
      saleId: formData.get('saleId') as string,
      customerId: formData.get('customerId') as string,
      downPayment: parseFloat(formData.get('downPayment') as string) || 0,
      totalAmount: parseFloat(formData.get('totalAmount') as string) || 0,
      months: parseInt(formData.get('months') as string) || 12,
      markupPercent: parseFloat(formData.get('markupPercent') as string) || undefined,
      startDate: formData.get('startDate') as string || new Date().toISOString().split('T')[0],
    };
    createPlanMutation.mutate(data);
  };

  // Auto-fill customer and total amount when sale is selected
  const [selectedSale, setSelectedSale] = React.useState<SaleOption | null>(null);

  React.useEffect(() => {
    const sale = sales.find(s => s.id === selectedSale?.id);
    if (sale) {
      // The form will be auto-filled via defaultValue, so we just track the selection
    }
  }, [selectedSale]);

  const handlePayInstallment = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!payInstallment) return;
    const formData = new FormData(e.currentTarget);
    const paidAmount = parseFloat(formData.get('paidAmount') as string);
    const penalty = parseFloat(formData.get('penalty') as string) || 0;
    payInstallmentMutation.mutate({ id: payInstallment.id, paidAmount, penalty });
  };

  const plans = plansData?.installmentPlans || [];

  const activePlans = plans.filter((p: InstallmentPlan) => p.status === 'ACTIVE').length;
  const pendingCount = plans.reduce((sum: number, p: InstallmentPlan) => {
    const pending = p.installments?.filter((i: Installment) => i.status === 'PENDING' || i.status === 'OVERDUE').length || 0;
    return sum + pending;
  }, 0);
  const monthlyCollection = plans.reduce((sum: number, p: InstallmentPlan) => sum + Number(p.monthlyAmount || 0), 0);

  if (plansLoading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-[#0F172A]">{t('installments')}</h1>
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

  if (plansError) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-[#0F172A]">{t('installments')}</h1>
        </div>
        <Card>
          <div className="p-6 text-center text-red-600">
            Failed to load installments. <button onClick={() => refetchPlans()} className="text-primary-600 hover:underline ml-2">Retry</button>
          </div>
        </Card>
      </div>
    );
  }

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'PAID': return 'success';
      case 'OVERDUE': return 'danger';
      case 'PENDING': return 'warning';
      default: return 'gray';
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">{t('installments')}</h1>
          <p className="text-gray-500">Manage installment plans and payment schedules</p>
        </div>
        <Button className="btn-primary" onClick={() => setAddPlanOpen(true)}>
          <Plus className="w-4 h-4 mr-2" /> {t('addPlan')}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <StatCard title={t('activePlans')} value={activePlans.toString()} trend="neutral" color="blue" />
        <StatCard title={t('pending')} value={pendingCount.toString()} trend={pendingCount > 0 ? 'down' : 'neutral'} trendValue={pendingCount > 0 ? `${pendingCount} overdue` : undefined} color="red" />
        <StatCard title={t('monthlyCollection')} value={formatPKR(monthlyCollection)} trend="up" color="green" />
      </div>

      {plans.length === 0 ? (
        <Card>
          <div className="h-64 flex items-center justify-center">
            <EmptyState
              title={t('noInstallments') || 'No installment plans'}
              subtitle={t('noInstallmentsDesc') || 'Create your first installment plan to get started.'}
              icon="Calendar"
            />
          </div>
        </Card>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="px-4 py-3 text-sm font-medium text-gray-500">{t('customer')}</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500">{t('car')}</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500">{t('plan') || 'Plan'}</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500">{t('monthly') || 'Monthly'}</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500">{t('nextDue') || 'Next Due'}</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500">{t('status')}</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500">{t('actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {plans.map((plan: InstallmentPlan) => {
                  const nextInstallment = plan.installments?.find((i: Installment) => i.status === 'PENDING' || i.status === 'OVERDUE');
                  const overdueCount = plan.installments?.filter((i: Installment) => i.status === 'OVERDUE').length || 0;
                  const paidCount = plan.installments?.filter((i: Installment) => i.status === 'PAID').length || 0;
                  const totalCount = plan.installments?.length || 0;
                  const progress = `${paidCount}/${totalCount}`;

                  return (
                    <tr key={plan.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                      <td className="px-4 py-3 text-sm text-[#0F172A]">{plan.customer?.name}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {plan.sale?.car?.make} {plan.sale?.car?.model} {plan.sale?.car?.year}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {plan.months} months • {progress} paid
                      </td>
                      <td className="px-4 py-3 text-sm text-[#0F172A] font-medium">{formatPKR(plan.monthlyAmount)}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {nextInstallment ? new Date(nextInstallment.dueDate).toLocaleDateString() : '-'}
                        {overdueCount > 0 && <span className="ml-2 text-xs text-red-600 font-medium">({overdueCount} overdue)</span>}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={getStatusBadgeVariant(overdueCount > 0 ? 'OVERDUE' : paidCount === totalCount ? 'PAID' : 'PENDING')} className="text-xs">
                          {overdueCount > 0 ? t('overdue') || 'Overdue' : paidCount === totalCount ? t('completed') || 'Completed' : t('active') || 'Active'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setViewPlan(plan)}
                            className="text-xs text-primary-600 hover:underline flex items-center gap-1"
                          >
                            <Eye className="w-3 h-3" /> {t('view')}
                          </button>
                          {nextInstallment && nextInstallment.status !== 'PAID' && (
                            <button
                              onClick={() => setPayInstallment(nextInstallment)}
                              className="text-xs text-green-600 hover:underline flex items-center gap-1"
                            >
                              <Calendar className="w-3 h-3" /> {t('pay')}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Add Plan Modal */}
      <Modal
        isOpen={addPlanOpen}
        onClose={() => setAddPlanOpen(false)}
        title={t('addPlan') || 'Add Installment Plan'}
      >
        <form onSubmit={handleCreatePlan} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('sale') || 'Sale'}</label>
            <Select
              id="saleId"
              name="saleId"
              required
              options={sales.map(s => ({
                value: s.id,
                label: `${s.customer.name} - ${s.car.make} ${s.car.model} ${s.car.year} (${formatPKR(s.price)})`,
              }))}
              placeholder={t('selectSale') || 'Select a sale'}
              onChange={(e) => {
                const saleId = e.target.value;
                const sale = sales.find(s => s.id === saleId);
                if (sale) {
                  setSelectedSale(sale);
                } else {
                  setSelectedSale(null);
                }
              }}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('customer')}</label>
            <Select
              id="customerId"
              name="customerId"
              required
              defaultValue={selectedSale?.customer?.id}
              options={customers.map(c => ({
                value: c.id,
                label: `${c.name} (${c.phone})`,
              }))}
              placeholder={t('selectCustomer') || 'Select customer'}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('totalAmount') || 'Total Amount'}</label>
              <Input id="totalAmount" name="totalAmount" type="number" required min="0" step="1000" defaultValue={selectedSale?.price || 0} />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('downPayment') || 'Down Payment'}</label>
              <Input id="downPayment" name="downPayment" type="number" required min="0" step="1000" placeholder="0" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('months') || 'Months'}</label>
              <Input id="months" name="months" type="number" required min="1" max="60" defaultValue="12" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('markupPercent') || 'Markup %'}</label>
              <Input id="markupPercent" name="markupPercent" type="number" min="0" step="0.1" placeholder="0" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('startDate')}</label>
            <Input id="startDate" name="startDate" type="date" defaultValue={new Date().toISOString().split('T')[0]} />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setAddPlanOpen(false)}>
              {t('cancel')}
            </Button>
            <Button type="submit" isLoading={createPlanMutation.isPending}>
              {t('save')}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Plan Modal */}
      <Modal
        isOpen={!!viewPlan}
        onClose={() => setViewPlan(null)}
        title={t('viewPlan') || 'Plan Details'}
      >
        {viewPlan && (
          <div className="space-y-4 max-h-[70vh] overflow-y-auto">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500">{t('customer')}</p>
                <p className="font-medium">{viewPlan.customer?.name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('car')}</p>
                <p className="font-medium">{viewPlan.sale?.car?.make} {viewPlan.sale?.car?.model} {viewPlan.sale?.car?.year}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('totalAmount') || 'Total Amount'}</p>
                <p className="font-medium text-lg text-[#F59E0B]">{formatPKR(viewPlan.totalAmount)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('downPayment') || 'Down Payment'}</p>
                <p className="font-medium">{formatPKR(viewPlan.downPayment)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('months') || 'Months'}</p>
                <p className="font-medium">{viewPlan.months}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('markupPercent') || 'Markup %'}</p>
                <p className="font-medium">{viewPlan.markupPercent || 0}%</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('monthlyAmount') || 'Monthly'}</p>
                <p className="font-medium text-lg text-[#1E3A8A]">{formatPKR(viewPlan.monthlyAmount)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('startDate')}</p>
                <p className="font-medium">{new Date(viewPlan.startDate).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('status')}</p>
                <Badge variant={viewPlan.status === 'COMPLETED' ? 'success' : viewPlan.status === 'DEFAULTED' ? 'danger' : 'primary'}>
                  {viewPlan.status}
                </Badge>
              </div>
            </div>

            <div className="pt-4 border-t">
              <h3 className="font-medium mb-3">{t('schedule') || 'Payment Schedule'}</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50">
                      <th className="px-4 py-2 text-left text-gray-500">#</th>
                      <th className="px-4 py-2 text-left text-gray-500">{t('dueDate')}</th>
                      <th className="px-4 py-2 text-left text-gray-500">{t('amount')}</th>
                      <th className="px-4 py-2 text-left text-gray-500">{t('paidAmount')}</th>
                      <th className="px-4 py-2 text-left text-gray-500">{t('status')}</th>
                      <th className="px-4 py-2 text-left text-gray-500">{t('paidAt')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {viewPlan.installments?.map((inst: Installment) => (
                      <tr key={inst.id} className="hover:bg-gray-50">
                        <td className="px-4 py-2 text-gray-600">{inst.installmentNo}</td>
                        <td className="px-4 py-2 text-gray-600">{new Date(inst.dueDate).toLocaleDateString()}</td>
                        <td className="px-4 py-2 text-[#0F172A] font-medium">{formatPKR(inst.amount)}</td>
                        <td className="px-4 py-2 text-gray-600">{inst.paidAmount ? formatPKR(inst.paidAmount) : '-'}</td>
                        <td className="px-4 py-2">
                          <Badge variant={getStatusBadgeVariant(inst.status)} className="text-xs">
                            {inst.status === 'PAID' ? t('paid') : inst.status === 'OVERDUE' ? t('overdue') : t('pending')}
                          </Badge>
                        </td>
                        <td className="px-4 py-2 text-gray-600">{inst.paidAt ? new Date(inst.paidAt).toLocaleDateString() : '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <Button variant="outline" onClick={() => setViewPlan(null)}>{t('close') || 'Close'}</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Pay Installment Modal */}
      <Modal
        isOpen={!!payInstallment}
        onClose={() => setPayInstallment(null)}
        title={t('payInstallment') || 'Record Payment'}
      >
        {payInstallment && (
          <form onSubmit={handlePayInstallment} className="space-y-4">
            <div>
              <p className="text-sm text-gray-600 mb-4">
                {t('customer')}: {payInstallment.plan?.customer?.name || '-'} |
                Installment #{payInstallment.installmentNo} of {payInstallment.plan?.months || '-'}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('dueDate')}</label>
              <Input id="dueDate" type="date" defaultValue={payInstallment.dueDate?.split('T')[0]} disabled />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('amount')}</label>
              <Input id="amount" type="number" defaultValue={payInstallment.amount} disabled />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('paidAmount') || 'Amount Paid'}</label>
              <Input id="paidAmount" name="paidAmount" type="number" required min="0" step="1000" defaultValue={payInstallment.amount} />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('penalty') || 'Penalty (Late Fee)'}</label>
              <Input id="penalty" name="penalty" type="number" min="0" step="1000" placeholder="0" />
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => setPayInstallment(null)}>
                {t('cancel')}
              </Button>
              <Button type="submit" isLoading={payInstallmentMutation.isPending}>
                {t('pay') || 'Record Payment'}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default InstallmentsPage;