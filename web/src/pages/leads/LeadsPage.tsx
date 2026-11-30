import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { EmptyState } from '../../components/ui/EmptyState';
import { Skeleton } from '../../components/ui/Skeleton';
import { Plus, Search, Filter } from 'lucide-react';
import { formatPKR } from '../../lib/utils';

interface LeadListItem {
  id: string;
  name: string;
  phone: string;
  budget: string | number;
  status: string;
  createdAt: string;
}

const LeadsPage = () => {
  const { t } = useTranslation();
  const [search, setSearch] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['leads'],
    queryFn: async () => {
      const res = await api.get('/leads');
      return res.data.leads || [];
    },
  });

  if (isLoading) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">{t('leads')}</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-64" />
          ))}
        </div>
      </div>
    );
  }

  const leads: LeadListItem[] = data || [];

  const filteredLeads = leads.filter((lead) => {
    const matchesSearch = search
      ? lead.name.toLowerCase().includes(search.toLowerCase()) ||
        lead.phone.toLowerCase().includes(search.toLowerCase())
      : true;
    const matchesStatus = statusFilter ? lead.status === statusFilter : true;
    return matchesSearch && matchesStatus;
  });

  const statuses = ['NEW', 'CONTACTED', 'TEST_DRIVE', 'NEGOTIATION', 'WON', 'LOST'];

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">{t('leads')}</h1>
          <p className="text-gray-500">{t('manageLeads')}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder={t('searchLeads')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-4 py-2 w-64 rounded-xl border border-gray-300 bg-white text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] text-sm"
            />
          </div>
          <button className="btn-ghost">
            <Filter className="w-4 h-4" />
          </button>
          <button className="btn-primary">
            <Plus className="w-4 h-4 mr-2" /> {t('add')}
          </button>
        </div>
      </div>

      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {statuses.map((status) => (
          <button
            key={status}
            onClick={() => setStatusFilter(status === statusFilter ? null : status)}
            className={`px-4 py-2 rounded-xl border border-gray-200 bg-white text-sm font-medium text-gray-600 hover:bg-gray-50 transition ${
              statusFilter === status ? 'border-[#1E3A8A] bg-[#1E3A8A]/10 text-[#1E3A8A]' : ''
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="px-4 py-3 text-sm font-medium text-gray-500">{t('name')}</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">{t('phone')}</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">{t('budget')}</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">{t('make')}</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">{t('status')}</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">{t('actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredLeads.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center">
                  <EmptyState title={t('noLeads')} subtitle={t('noLeadsDesc')} icon="AlertCircle" />
                </td>
              </tr>
            ) : (
              filteredLeads.map((lead: LeadListItem) => (
                <tr key={lead.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                  <td className="px-4 py-3 text-sm text-[#0F172A]">{lead.name}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{lead.phone}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{formatPKR(lead.budget)}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{lead.make}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{lead.status}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{t('edit')}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default LeadsPage;
