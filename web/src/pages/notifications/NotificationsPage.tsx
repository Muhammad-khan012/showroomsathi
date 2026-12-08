import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { useAuth } from '../../components/auth/AuthContext';
import { EmptyState } from '../../components/ui/EmptyState';
import { Skeleton } from '../../components/ui/Skeleton';
const NotificationsPage = () => {
  const { user } = useAuth();
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ['notifications', user?.id], queryFn: async () => { const res = await api.get('/notifications'); return res.data; }, enabled: !!user });
  if (isLoading) return <div className="p-6"><h1 className="text-2xl font-bold mb-6">Notifications</h1><Skeleton className="h-64" /></div>;
  if (error) return <div className="p-6"><h1 className="text-2xl font-bold mb-6">Notifications</h1><div className="text-red-600">Error loading. <button onClick={() => refetch()} className="text-primary-600 hover:underline ml-2">Retry</button></div></div>;
  const items = data?.notifications || data || [];
  return (<div className="p-6"><h1 className="text-2xl font-bold text-[#0F172A] mb-6">Notifications</h1>{(!Array.isArray(items)||items.length===0)?<EmptyState title="No notifications" subtitle="You're all caught up" />:(<ul className="space-y-2">{items.map((n:any)=>(<li key={n.id} className="p-3 border rounded">{n.message || n.title}</li>))}</ul>)}</div>);
};
export default NotificationsPage;