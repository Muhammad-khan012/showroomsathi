import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { useAuth } from '../../components/auth/AuthContext';
import { EmptyState } from '../../components/ui/EmptyState';
import { Skeleton } from '../../components/ui/Skeleton';

const ChequesPage = () => {
  const { user } = useAuth();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['cheques', user?.id],
    queryFn: async () => { const res = await api.get('/cheques'); return res.data; },
    enabled: !!user,
  });
  if (isLoading) return <div className="p-6"><h1 className="text-2xl font-bold mb-6">Cheques</h1><Skeleton className="h-64" /></div>;
  if (error) return <div className="p-6"><h1 className="text-2xl font-bold mb-6">Cheques</h1><div className="text-red-600">Error loading. <button onClick={() => refetch()} className="text-primary-600 hover:underline ml-2">Retry</button></div></div>;
  const items = data?.cheques || data || [];
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-[#0F172A] mb-6">Cheques</h1>
      {(!Array.isArray(items) || items.length === 0) ? <EmptyState title="No cheques" subtitle="No cheques recorded yet" /> : (
        <table className="w-full text-left border-collapse">
          <thead><tr className="border-b border-gray-200 bg-gray-50"><th className="px-4 py-3 text-sm font-medium text-gray-500">ID</th><th className="px-4 py-3 text-sm font-medium text-gray-500">Amount</th><th className="px-4 py-3 text-sm font-medium text-gray-500">Status</th></tr></thead>
          <tbody className="divide-y divide-gray-100">
            {items.map((c: any) => (<tr key={c.id}><td className="px-4 py-3 text-sm">{c.id}</td><td className="px-4 py-3 text-sm">{c.amount}</td><td className="px-4 py-3 text-sm">{c.status}</td></tr>))}
          </tbody>
        </table>
      )}
    </div>
  );
};
export default ChequesPage;