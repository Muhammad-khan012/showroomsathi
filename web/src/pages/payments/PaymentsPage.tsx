import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { useAuth } from '../../components/auth/AuthContext';
import { EmptyState } from '../../components/ui/EmptyState';
import { Skeleton } from '../../components/ui/Skeleton';

const PaymentsPage = () => {
  const { user } = useAuth();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['payments', user?.id],
    queryFn: async () => { const res = await api.get('/payments'); return res.data; },
    enabled: !!user,
  });
  if (isLoading) return <div className="p-6"><h1 className="text-2xl font-bold mb-6">Payments</h1><Skeleton className="h-64" /></div>;
  if (error) return <div className="p-6"><h1 className="text-2xl font-bold mb-6">Payments</h1><div className="text-red-600">Error loading. <button onClick={() => refetch()} className="text-primary-600 hover:underline ml-2">Retry</button></div></div>;
  const items = data?.payments || data || [];
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-[#0F172A] mb-6">Payments</h1>
      {(!Array.isArray(items) || items.length === 0) ? <EmptyState title="No payments" subtitle="No payments recorded yet" /> : (
        <table className="w-full text-left border-collapse">
          <thead><tr className="border-b border-gray-200 bg-gray-50"><th className="px-4 py-3 text-sm font-medium text-gray-500">ID</th><th className="px-4 py-3 text-sm font-medium text-gray-500">Amount</th></tr></thead>
          <tbody className="divide-y divide-gray-100">
            {items.map((p: any) => (<tr key={p.id}><td className="px-4 py-3 text-sm">{p.id}</td><td className="px-4 py-3 text-sm">{p.amount}</td></tr>))}
          </tbody>
        </table>
      )}
    </div>
  );
};
export default PaymentsPage;