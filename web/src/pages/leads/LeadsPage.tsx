import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { useAuth } from '../../components/auth/AuthContext';
import { Badge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { Skeleton } from '../../components/ui/Skeleton';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Plus, Search, Eye, Edit } from 'lucide-react';
import { formatPKR } from '../../lib/utils';
import { Button } from '../../components/ui/Button';
import { toast } from '../../components/ui/Toast';

interface LeadListItem {
  id: string;
  name: string;
  phone: string;
  email?: string;
  budget: string | number;
  make?: string;
  model?: string;
  year?: number;
  source?: string;
  status: string;
  assignedTo?: { name: string };
  followUpDate?: string;
  notes?: string;
  createdAt: string;
}

interface CreateLeadData {
  name: string;
  phone: string;
  email?: string;
  budget: number;
  make?: string;
  model?: string;
  source: string;
  status: string;
  notes?: string;
  followUpDate?: string;
}

interface UpdateLeadData {
  name: string;
  phone: string;
  email?: string;
  budget: number;
  make?: string;
  model?: string;
  source: string;
  status: string;
  notes?: string;
  followUpDate?: string;
}

const LeadsPage = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [search, setSearch] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<string | null>(null);
  const [addLeadOpen, setAddLeadOpen] = React.useState(false);
  const [editLead, setEditLead] = React.useState<LeadListItem | null>(null);
  const [viewLead, setViewLead] = React.useState<LeadListItem | null>(null);

  const { data, isLoading, error, refetch } = useQuery<{ leads: LeadListItem[] }>({
    queryKey: ['leads', user?.id, user?.showroomId, search, statusFilter],
    queryFn: async () => {
      const params: Record<string, string> = {};
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      const res = await api.get('/leads', { params });
      return { leads: res.data.leads || [] };
    },
    enabled: !!user?.showroomId,
  });

  const createLeadMutation = useMutation({
    mutationFn: async (data: CreateLeadData) => {
      const res = await api.post('/leads', data);
      return res.data;
    },
    onSuccess: () => {
      toast({ id: 'lead-created', title: t('success'), description: t('addLead') + ' ' + t('success'), variant: 'success' });
      setAddLeadOpen(false);
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err: unknown) => {
      const error = err as { response?: { data?: { error?: string } } };
      toast({ id: 'lead-error', title: t('error'), description: error.response?.data?.error || t('serverError'), variant: 'destructive' });
    },
  });

  const updateLeadMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateLeadData }) => {
      const res = await api.patch(`/leads/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      toast({ id: 'lead-updated', title: t('success'), description: t('editLead') + ' ' + t('success'), variant: 'success' });
      setEditLead(null);
      queryClient.invalidateQueries({ queryKey: ['leads'] });
    },
    onError: (err: unknown) => {
      const error = err as { response?: { data?: { error?: string } } };
      toast({ id: 'lead-update-error', title: t('error'), description: error.response?.data?.error || t('serverError'), variant: 'destructive' });
    },
  });

  const handleCreateLead = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data: CreateLeadData = {
      name: formData.get('name') as string,
      phone: formData.get('phone') as string,
      email: formData.get('email') as string || '',
      budget: parseFloat(formData.get('budget') as string) || 0,
      make: formData.get('make') as string || '',
      model: formData.get('model') as string || '',
      source: formData.get('source') as string || 'WALK_IN',
      status: formData.get('status') as string || 'NEW',
      notes: formData.get('notes') as string || '',
      followUpDate: formData.get('followUpDate') as string || undefined,
    };
    createLeadMutation.mutate(data);
  };

  const handleUpdateLead = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editLead) return;
    const formData = new FormData(e.currentTarget);
    const data: UpdateLeadData = {
      name: formData.get('name') as string,
      phone: formData.get('phone') as string,
      email: formData.get('email') as string || '',
      budget: parseFloat(formData.get('budget') as string) || 0,
      make: formData.get('make') as string || '',
      model: formData.get('model') as string || '',
      source: formData.get('source') as string || 'WALK_IN',
      status: formData.get('status') as string || 'NEW',
      notes: formData.get('notes') as string || '',
      followUpDate: formData.get('followUpDate') as string || undefined,
    };
    updateLeadMutation.mutate({ id: editLead.id, data });
  };

  const leads: LeadListItem[] = data?.leads || [];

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

  if (error) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">{t('leads')}</h1>
        <div className="text-red-600">
          {t('errorLoading')}. <button onClick={() => refetch()} className="text-primary-600 hover:underline ml-2">Retry</button>
        </div>
      </div>
    );
  }

  const filteredLeads = leads.filter((lead) => {
    const matchesSearch = search
      ? lead.name.toLowerCase().includes(search.toLowerCase()) ||
        lead.phone.toLowerCase().includes(search.toLowerCase()) ||
        lead.email?.toLowerCase().includes(search.toLowerCase())
      : true;
    const matchesStatus = statusFilter ? lead.status === statusFilter : true;
    return matchesSearch && matchesStatus;
  });

  const statusOptions = [
    { value: '', label: t('allStatuses') || 'All Statuses' },
    { value: 'NEW', label: t('leadNew') || 'New' },
    { value: 'CONTACTED', label: t('leadContacted') || 'Contacted' },
    { value: 'TEST_DRIVE', label: t('leadTestDrive') || 'Test Drive' },
    { value: 'NEGOTIATION', label: t('leadNegotiation') || 'Negotiation' },
    { value: 'WON', label: t('leadWon') || 'Won' },
    { value: 'LOST', label: t('leadLost') || 'Lost' },
  ];

  const sourceOptions = [
    { value: 'WALK_IN', label: 'Walk In' },
    { value: 'WHATSAPP', label: 'WhatsApp' },
    { value: 'OLX', label: 'OLX' },
    { value: 'PAKWHEELS', label: 'PakWheels' },
    { value: 'FACEBOOK', label: 'Facebook' },
    { value: 'REFERRAL', label: 'Referral' },
  ];

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'NEW': return 'primary';
      case 'CONTACTED': return 'warning';
      case 'TEST_DRIVE': return 'primary';
      case 'NEGOTIATION': return 'warning';
      case 'WON': return 'success';
      case 'LOST': return 'danger';
      default: return 'gray';
    }
  };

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
          <Button className="btn-primary" onClick={() => setAddLeadOpen(true)}>
            <Plus className="w-4 h-4 mr-2" /> {t('addLead')}
          </Button>
        </div>
      </div>

      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {statusOptions.slice(1).map((status) => (
          <button
            key={status.value}
            onClick={() => setStatusFilter(statusFilter === status.value ? null : status.value)}
            className={`px-4 py-2 rounded-xl border border-gray-200 bg-white text-sm font-medium text-gray-600 hover:bg-gray-50 transition ${
              statusFilter === status.value ? 'border-[#1E3A8A] bg-[#1E3A8A]/10 text-[#1E3A8A]' : ''
            }`}
          >
            {status.label}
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
              <th className="px-4 py-3 text-sm font-medium text-gray-500">{t('make') || 'Vehicle'}</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">{t('source')}</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">{t('status')}</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">{t('actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredLeads.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center">
                  <EmptyState title={t('noLeads')} subtitle={t('noLeadsDesc')} icon="AlertCircle" />
                </td>
              </tr>
            ) : (
              filteredLeads.map((lead: LeadListItem) => (
                <tr key={lead.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                  <td className="px-4 py-3 text-sm text-[#0F172A]">{lead.name}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{lead.phone}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{formatPKR(lead.budget)}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {lead.make && lead.model ? `${lead.make} ${lead.model}${lead.year ? ` ${lead.year}` : ''}` : '-'}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">{lead.source || '-'}</td>
                  <td className="px-4 py-3">
                    <Badge variant={getStatusBadgeVariant(lead.status)} className="text-xs">
                      {t(`lead${lead.status}`) || lead.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setViewLead(lead)}
                        className="text-xs text-primary-600 hover:underline flex items-center gap-1"
                      >
                        <Eye className="w-3 h-3" /> {t('view')}
                      </button>
                      <button
                        onClick={() => setEditLead(lead)}
                        className="text-xs text-primary-600 hover:underline flex items-center gap-1"
                      >
                        <Edit className="w-3 h-3" /> {t('edit')}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add Lead Modal */}
      <Modal
        isOpen={addLeadOpen}
        onClose={() => setAddLeadOpen(false)}
        title={t('addLead') || 'Add Lead'}
      >
        <form onSubmit={handleCreateLead} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('name')}</label>
            <Input id="name" name="name" required placeholder="John Doe" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('phone')}</label>
            <Input id="phone" name="phone" required placeholder="+92 300 1234567" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('email')}</label>
            <Input id="email" name="email" type="email" placeholder="john@example.com" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('budget')}</label>
            <Input id="budget" name="budget" type="number" placeholder="0" step="10000" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('make')}</label>
              <Input id="make" name="make" placeholder="Toyota" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('model')}</label>
              <Input id="model" name="model" placeholder="Corolla" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('source')}</label>
            <Select
              id="source"
              name="source"
              defaultValue="WALK_IN"
              options={sourceOptions}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('status')}</label>
            <Select
              id="status"
              name="status"
              defaultValue="NEW"
              options={statusOptions.filter(o => o.value !== '')}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('followUpDate')}</label>
            <Input id="followUpDate" name="followUpDate" type="date" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('notes')}</label>
            <Input id="notes" name="notes" type="textarea" rows={3} placeholder={t('notesPlaceholder') || 'Optional notes'} />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setAddLeadOpen(false)}>
              {t('cancel')}
            </Button>
            <Button type="submit" isLoading={createLeadMutation.isPending}>
              {t('save')}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Lead Modal */}
      <Modal
        isOpen={!!editLead}
        onClose={() => setEditLead(null)}
        title={t('editLead') || 'Edit Lead'}
      >
        {editLead && (
          <form onSubmit={handleUpdateLead} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('name')}</label>
              <Input id="name" name="name" defaultValue={editLead.name} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('phone')}</label>
              <Input id="phone" name="phone" defaultValue={editLead.phone} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('email')}</label>
              <Input id="email" name="email" type="email" defaultValue={editLead.email} />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('budget')}</label>
              <Input id="budget" name="budget" type="number" defaultValue={editLead.budget} step="10000" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('make')}</label>
                <Input id="make" name="make" defaultValue={editLead.make} />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('model')}</label>
                <Input id="model" name="model" defaultValue={editLead.model} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('source')}</label>
              <Select
                id="source"
                name="source"
                defaultValue={editLead.source || 'WALK_IN'}
                options={sourceOptions}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('status')}</label>
              <Select
                id="status"
                name="status"
                defaultValue={editLead.status || 'NEW'}
                options={statusOptions.filter(o => o.value !== '')}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('followUpDate')}</label>
              <Input id="followUpDate" name="followUpDate" type="date" defaultValue={editLead.followUpDate?.split('T')[0]} />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('notes')}</label>
              <Input id="notes" name="notes" type="textarea" rows={3} defaultValue={editLead.notes} />
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => setEditLead(null)}>
                {t('cancel')}
              </Button>
              <Button type="submit" isLoading={updateLeadMutation.isPending}>
                {t('save')}
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* View Lead Modal */}
      <Modal
        isOpen={!!viewLead}
        onClose={() => setViewLead(null)}
        title={t('viewLead') || 'Lead Details'}
      >
        {viewLead && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500">{t('name')}</p>
                <p className="font-medium">{viewLead.name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('phone')}</p>
                <p className="font-medium">{viewLead.phone}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('email')}</p>
                <p className="font-medium">{viewLead.email || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('budget')}</p>
                <p className="font-medium text-lg text-[#F59E0B]">{formatPKR(viewLead.budget)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('make')}</p>
                <p className="font-medium">{viewLead.make || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('model')}</p>
                <p className="font-medium">{viewLead.model || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('source')}</p>
                <p className="font-medium">{viewLead.source || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('status')}</p>
                <Badge variant={getStatusBadgeVariant(viewLead.status)}>
                  {t(`lead${viewLead.status}`) || viewLead.status}
                </Badge>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('assignedTo')}</p>
                <p className="font-medium">{viewLead.assignedTo?.name || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('followUpDate')}</p>
                <p className="font-medium">{viewLead.followUpDate ? new Date(viewLead.followUpDate).toLocaleDateString() : '-'}</p>
              </div>
            </div>
            {viewLead.notes && (
              <div>
                <p className="text-xs text-gray-500">{t('notes')}</p>
                <p className="font-medium">{viewLead.notes}</p>
              </div>
            )}
            <div className="flex justify-end pt-4">
              <Button variant="outline" onClick={() => setViewLead(null)}>{t('close') || 'Close'}</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default LeadsPage;