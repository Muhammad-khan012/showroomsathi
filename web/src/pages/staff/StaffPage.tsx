import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '../../lib/api';
import { useAuth } from '../../components/auth/AuthContext';
import { EmptyState } from '../../components/ui/EmptyState';
import { Skeleton } from '../../components/ui/Skeleton';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Checkbox } from '../../components/ui/Checkbox';
import { Select } from '../../components/ui/Select';
import { toast } from '../../components/ui/Toast';

const PAGE_KEYS = ['dashboard', 'inventory', 'leads', 'sales', 'purchases', 'installments', 'payments', 'cheques', 'expenses', 'brokers', 'notifications', 'audit', 'reports', 'staff', 'settings'];

interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: string;
  active: boolean;
  allowedPages: string[];
}

const getRoleClassName = (role: string): string => {
  if (role === 'MANAGER') return 'px-2 py-1 rounded text-xs font-medium bg-[#1E3A8A]/10 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400';
  if (role === 'SALESMAN') return 'px-2 py-1 rounded text-xs font-medium bg-[#1E3A8A]/10 text-green-600 dark:bg-green-900/30 dark:text-green-400';
  if (role === 'ACCOUNTANT') return 'px-2 py-1 rounded text-xs font-medium bg-[#1E3A8A]/10 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400';
  return 'px-2 py-1 rounded text-xs font-medium bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-300';
};

const getPageClassName = (checked: boolean): string => {
  if (checked) return 'px-2 py-1 rounded text-xs mr-1 bg-green-100 text-green-800 dark:bg-green-900';
  return 'px-2 py-1 rounded text-xs mr-1 bg-gray-200 text-gray-500 dark:bg-gray-700 dark:text-gray-300';
};

const getRoleLabel = (role: string, t: any) => {
  if (role === 'MANAGER') return t('roleManager');
  if (role === 'SALESMAN') return t('roleSalesman');
  if (role === 'ACCOUNTANT') return t('roleAccountant');
  return role;
};

const ROLE_DEFAULTS: Record<string, string[]> = {
  MANAGER: ['dashboard', 'inventory', 'leads', 'sales', 'purchases', 'installments', 'payments', 'cheques', 'expenses', 'brokers', 'notifications', 'audit', 'reports'],
  SALESMAN: ['dashboard', 'inventory', 'leads', 'sales'],
  ACCOUNTANT: ['dashboard', 'payments', 'cheques', 'expenses', 'installments', 'reports', 'brokers'],
};

const getEffectivePages = (staff: StaffMember): string[] => {
  return staff.allowedPages?.length ? staff.allowedPages : (ROLE_DEFAULTS[staff.role] ?? []);
};

const StaffPage = () => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [showAddStaff, setShowAddStaff] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);
  const [showResetPassword, setShowResetPassword] = useState<{ staffId: string | null; name: string } | null>(null);
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formRole, setFormRole] = useState<string>('SALESMAN');
  const [pageChecks, setPageChecks] = useState<Record<string, boolean>>({});
  const [showDeactivateConfirm, setShowDeactivateConfirm] = useState<{ staffId: string | null; name: string; active: boolean } | null>(null);
  const [resetPasswordValue, setResetPasswordValue] = useState('');

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['staff', user?.id],
    queryFn: async () => {
      const res = await api.get('/staff/users');
      return res.data;
    },
    enabled: !!user,
  });

  if (isLoading) return <div className="p-6"><h1 className="text-2xl font-bold mb-6">{t('staff')}</h1><Skeleton className="h-64" /></div>;
  if (error) return <div className="p-6"><h1 className="text-2xl font-bold mb-6">{t('staff')}</h1><div className="text-red-600">Error loading. <button onClick={() => refetch()} className="text-primary-600 hover:underline ml-2">Retry</button></div></div>;

  const items = data?.users || data || [];

  const resetForm = () => {
    setEditingStaff(null);
    setFormName('');
    setFormEmail('');
    setFormPassword('');
    setFormRole('SALESMAN');
    setPageChecks({});
    setShowAddStaff(false);
  };

  const pageLabel = (key: string) => t(key === 'audit' ? 'nav.auditLog' : `nav.${key}`);

  const checksFor = (role: string) => {
    const pages = ROLE_DEFAULTS[role] ?? [];
    const c: Record<string, boolean> = {};
    PAGE_KEYS.forEach(k => { c[k] = pages.includes(k); });
    return c;
  };

  const openAddForm = () => {
    resetForm();
    setPageChecks(checksFor('SALESMAN'));
    setShowAddStaff(true);
  };

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formEmail.trim() || !formRole || (!editingStaff && !formPassword) || (formPassword && formPassword.length < 8)) {
      toast({ id: 'staff-validate', title: t('error'), description: 'Name, email, role and a password of at least 8 characters are required', variant: 'destructive' });
      return;
    }
    const pages = Object.keys(pageChecks).filter(k => pageChecks[k]);
    try {
      if (editingStaff) {
        const payload: any = { name: formName, role: formRole, allowedPages: pages };
        if (formPassword) payload.password = formPassword;
        await api.put(`/staff/users/${editingStaff.id}`, payload);
        toast({ id: 'staff-updated', title: t('success'), description: t('staffUpdated'), variant: 'success' });
      } else {
        await api.post('/staff/users', {
          name: formName,
          email: formEmail,
          password: formPassword,
          role: formRole,
          allowedPages: pages,
        });
        toast({ id: 'staff-added', title: t('success'), description: t('staffAdded'), variant: 'success' });
      }
      resetForm();
      refetch();
    } catch (err: any) {
      const msg = err?.response?.data?.error?.message || err?.response?.data?.error || t('serverError');
      toast({ id: 'staff-error', title: t('error'), description: msg, variant: 'destructive' });
    }
  };

  const handleEditStaff = (staff: StaffMember) => {
    setEditingStaff(staff);
    setShowAddStaff(true);
    setFormName(staff.name);
    setFormEmail(staff.email);
    setFormRole(staff.role);
    setFormPassword('');
    const checks: Record<string, boolean> = {};
    const effectivePages = getEffectivePages(staff);
    PAGE_KEYS.forEach(k => { checks[k] = effectivePages.includes(k); });
    setPageChecks(checks);
  };

  const handleDeactivateStaff = (staff: StaffMember) => {
    setShowDeactivateConfirm({ staffId: staff.id, name: staff.name, active: staff.active });
  };

  const handleConfirmDeactivate = async () => {
    if (!showDeactivateConfirm?.staffId) return;
    try {
      const res = await api.delete(`/staff/users/${showDeactivateConfirm.staffId}`);
      toast({ id: 'staff-toggled', title: t('success'), description: t(res.data?.active ? 'staffReactivated' : 'staffDeactivated'), variant: 'success' });
      refetch();
    } catch (err: any) {
      const msg = err?.response?.data?.error?.message || err?.response?.data?.error || t('serverError');
      toast({ id: 'deactivate-error', title: t('error'), description: msg, variant: 'destructive' });
    }
    setShowDeactivateConfirm(null);
  };

  const handleResetPassword = async () => {
    if (!showResetPassword?.staffId || !resetPasswordValue || resetPasswordValue.length < 8) return;
    try {
      await api.post(`/staff/users/${showResetPassword.staffId}/reset-password`, { password: resetPasswordValue });
      toast({ id: 'password-reset', title: t('success'), description: t('passwordReset'), variant: 'success' });
      setShowResetPassword(null);
      setResetPasswordValue('');
    } catch (err: any) {
      const msg = err?.response?.data?.error?.message || err?.response?.data?.error || t('serverError');
      toast({ id: 'reset-error', title: t('error'), description: msg, variant: 'destructive' });
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-[#0F172A] mb-6">{t('staff')}</h1>

      {showAddStaff ? (
        <Card className="p-6 mb-6 max-w-md">
          <h2 className="text-lg font-medium text-[#0F172A] mb-4">{editingStaff ? t('editStaff') : t('addStaff')}</h2>
          <form onSubmit={handleAddStaff} className="space-y-4">
            <Input placeholder={t('name')} value={formName} onChange={(e) => setFormName(e.target.value)} required />
            <Input type="email" placeholder={t('email')} value={formEmail} onChange={(e) => setFormEmail(e.target.value)} required disabled={!!editingStaff} />
            <Input
              type="password"
              placeholder={editingStaff ? t('passwordOptional') : t('password')}
              value={formPassword}
              onChange={(e) => setFormPassword(e.target.value)}
              required={!editingStaff}
            />
            <Select
              value={formRole}
              onChange={(e: any) => { const r = e?.target?.value ?? e; setFormRole(r); setPageChecks(checksFor(r)); }}
              options={[{ value: 'MANAGER', label: t('roleManager') }, { value: 'SALESMAN', label: t('roleSalesman') }, { value: 'ACCOUNTANT', label: t('roleAccountant') }]}
            />
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 mb-2">{t('allowedPages')}</label>
              <div className="grid grid-cols-2 gap-2">
                {PAGE_KEYS.map(key => (
                  <label key={key} className="flex items-center gap-2 cursor-pointer select-none">
                    <Checkbox checked={!!pageChecks[key]} onChange={(checked) => setPageChecks(prev => ({ ...prev, [key]: !!checked }))} />
                    <span className="text-sm">{pageLabel(key)}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={resetForm}>{t('cancel')}</Button>
              <Button type="submit" className="btn-primary">{editingStaff ? t('saveChanges') : t('save')}</Button>
            </div>
          </form>
        </Card>
      ) : (
        <Button onClick={openAddForm} className="mb-4">
          {t('addStaff')}
        </Button>
      )}

      <Card className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="px-4 py-3 text-sm font-medium text-gray-500">Name</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">Role</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">Pages</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">Status</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {items.map((s: StaffMember) => {
              const effectivePages = getEffectivePages(s);
              const isCurrentUser = s.id === user?.id;
              return (
                <tr key={s.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm">{s.name}</td>
                  <td className="px-4 py-3 text-sm"><span className={getRoleClassName(s.role)}>{getRoleLabel(s.role, t)}</span></td>
                  <td className="px-4 py-3 text-sm max-w-xs">
                    <div className="flex flex-wrap gap-1">
                      {effectivePages.map(key => <span key={key} className={getPageClassName(true)}>{pageLabel(key)}</span>)}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm">{s.active ? <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs">{t('active')}</span> : <span className="bg-red-100 text-red-800 px-2 py-1 rounded text-xs">{t('deactivated')}</span>}</td>
                  <td className="px-4 py-3 text-sm space-x-2">
                    {!isCurrentUser && (
                      <button onClick={() => handleEditStaff(s)} className="text-sm text-blue-600 hover:underline">{t('edit')}</button>
                    )}
                    {!isCurrentUser && (
                      <button onClick={() => setShowResetPassword({ staffId: s.id, name: s.name })} className="text-sm text-orange-600 hover:underline">{t('resetPassword')}</button>
                    )}
                    {!isCurrentUser && s.active && (
                      <button onClick={() => handleDeactivateStaff(s)} className="text-sm text-red-600 hover:underline">{t('deactivate')}</button>
                    )}
                    {!isCurrentUser && !s.active && (
                      <button onClick={() => handleDeactivateStaff(s)} className="text-sm text-green-600 hover:underline">{t('reactivate')}</button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
      {(!Array.isArray(items) || items.length === 0) && <EmptyState title={t('noStaff')} subtitle={t('noData')} />}

      {showResetPassword && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="p-6 max-w-md w-full">
            <h2 className="text-lg font-medium text-[#0F172A] mb-4">{t('resetPassword')}</h2>
            <p className="text-sm text-gray-600 mb-4">{t('resetPasswordConfirm', { name: showResetPassword.name })}</p>
            <Input
              type="password"
              placeholder={t('newPassword')}
              value={resetPasswordValue}
              onChange={(e) => setResetPasswordValue(e.target.value)}
              className="mb-4"
            />
            <p className="text-xs text-gray-500 mb-4">{t('passwordHint')}</p>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => { setShowResetPassword(null); setResetPasswordValue(''); }}>{t('cancel')}</Button>
              <Button onClick={handleResetPassword} disabled={resetPasswordValue.length < 8} className="btn-primary">{t('resetPassword')}</Button>
            </div>
          </Card>
        </div>
      )}
      {showDeactivateConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="p-6 max-w-md w-full">
            <h2 className="text-lg font-medium text-[#0F172A] mb-4">{showDeactivateConfirm.active ? t('deactivateStaff') : t('reactivate')}</h2>
            <p className="text-gray-600 mb-6 text-sm">{showDeactivateConfirm.active ? t('deactivateConfirm', { name: showDeactivateConfirm.name }) : t('reactivateConfirm', { name: showDeactivateConfirm.name })}</p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowDeactivateConfirm(null)}>{t('cancel')}</Button>
              <Button onClick={handleConfirmDeactivate} className={showDeactivateConfirm.active ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-green-600 hover:bg-green-700 text-white'}>{showDeactivateConfirm.active ? t('deactivate') : t('reactivate')}</Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default StaffPage;