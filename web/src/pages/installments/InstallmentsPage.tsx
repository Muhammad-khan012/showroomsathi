import { useTranslation } from 'react-i18next';
import { Card } from '../../components/ui/Card';
import { StatCard } from '../../components/ui/StatCard';
import { Plus } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { formatPKR } from '../../lib/utils';

const InstallmentsPage = () => {
  const { t } = useTranslation();

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">{t('installments')}</h1>
          <p className="text-gray-500">Manage installment plans and payment schedules</p>
        </div>
        <Button className="btn-primary">
          <Plus className="w-4 h-4 mr-2" /> {t('addPlan')}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <StatCard title={t('activePlans')} value="8" trend="neutral" color="blue" />
        <StatCard title={t('pending')} value="3" trend="down" trendValue="2 overdue" color="red" />
        <StatCard title={t('monthlyCollection')} value={formatPKR(345000)} trend="up" trendValue="+5%" color="green" />
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Customer</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Car</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Plan</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Monthly</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Due Date</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Status</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {[1, 2, 3].map((i) => (
                <tr key={i} className="border-b border-gray-100 hover:bg-gray-50 transition">
                  <td className="px-4 py-3 text-sm text-[#0F172A]">Customer {i}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">Toyota Corolla 2023</td>
                  <td className="px-4 py-3 text-sm text-gray-600">12 months</td>
                  <td className="px-4 py-3 text-sm text-[#0F172A] font-medium">{formatPKR(45000)}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">Nov {i + 1}</td>
                  <td className="px-4 py-3">
                    <Badge variant={i === 1 ? 'danger' : 'success'} className="text-xs">{i === 1 ? 'Overdue' : 'Paid'}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <button className="text-xs text-primary-600 hover:underline">{t('pay')}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default InstallmentsPage;