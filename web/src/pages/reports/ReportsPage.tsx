import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { Card } from '../../components/ui/Card';
import { StatCard } from '../../components/ui/StatCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { Download, FileText, Calendar, ChevronDown } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { formatPKR } from '../../lib/utils';
import { api } from '../../lib/api';
import { useAuth } from '../../components/auth/AuthContext';
import { toast } from '../../components/ui/Toast';

interface ReportData {
  totalRevenue: number;
  totalProfit: number;
  monthlyData: Array<{
    month: string;
    revenue: number;
    profit: number;
    sales: number;
  }>;
}

const ReportsPage = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [dateRange, setDateRange] = React.useState({ from: '', to: '' });
  const [showDatePicker, setShowDatePicker] = React.useState(false);

  const { data: reportData, isLoading, error, refetch } = useQuery<{ report: ReportData }>({
    queryKey: ['reports', 'summary', user?.id, user?.showroomId, dateRange],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (dateRange.from) params.append('startDate', dateRange.from);
      if (dateRange.to) params.append('endDate', dateRange.to);
      const res = await api.get(`/reports/summary?${params.toString()}`);
      return res.data;
    },
    enabled: !!user?.showroomId,
  });

  const formatDate = (d: Date) => d.toISOString().split('T')[0];

  const handleQuickRange = (days: number) => {
    const to = new Date();
    const from = new Date();
    from.setDate(from.getDate() - days);
    setDateRange({ from: formatDate(from), to: formatDate(to) });
    setShowDatePicker(false);
  };

  const handleExportPDF = () => {
    if (!reportData) return;
    toast({ id: 'pdf-export', title: t('exportPDF'), description: 'PDF export not yet implemented', variant: 'default' });
  };

  const handleExportExcel = () => {
    if (!reportData) return;
    const { report } = reportData;
    const csv = [
      ['Month', 'Revenue', 'Profit', 'Sales'],
      ...report.monthlyData.map(d => [d.month, d.revenue, d.profit, d.sales]),
      ['Total', report.totalRevenue, report.totalProfit, ''],
    ].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'report.csv';
    a.click();
    window.URL.revokeObjectURL(url);
    toast({ id: 'excel-export', title: t('exportExcel'), description: 'Report exported as CSV', variant: 'success' });
  };

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
          <p className="text-gray-500">{t('loading')}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A]">{t('reports')}</h1>
            <p className="text-gray-500">Generate reports and export data</p>
          </div>
        </div>
        <Card className="h-96">
          <div className="flex items-center justify-center h-full text-red-600">
            Failed to load reports. <button onClick={() => refetch()} className="text-primary-600 hover:underline ml-2">Retry</button>
          </div>
        </Card>
      </div>
    );
  }

  const report = reportData?.report;

  if (!report) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A]">{t('reports')}</h1>
            <p className="text-gray-500">Generate reports and export data</p>
          </div>
          <div className="flex items-center gap-2">
            <Button className="btn-outline" onClick={handleExportPDF}>
              <Download className="w-4 h-4 mr-2" /> {t('exportPDF')}
            </Button>
            <Button className="btn-outline" onClick={handleExportExcel}>
              <FileText className="w-4 h-4 mr-2" /> {t('exportExcel')}
            </Button>
          </div>
        </div>
        <Card className="h-96">
          <div className="flex items-center justify-center h-full">
            <EmptyState title={t('noReports')} subtitle={t('noReportsDesc')} icon="BarChart3" />
          </div>
        </Card>
      </div>
    );
  }

  const getBarHeight = (value: number, maxValue: number) => {
    if (maxValue === 0) return 0;
    return Math.max(4, (value / maxValue) * 100);
  };

  const maxRevenue = Math.max(...report.monthlyData.map(d => d.revenue), 1);

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">{t('reports')}</h1>
          <p className="text-gray-500">Generate reports and export data</p>
        </div>
        <div className="flex items-center gap-2">
          <Button className="btn-outline" onClick={handleExportPDF}>
            <Download className="w-4 h-4 mr-2" /> {t('exportPDF')}
          </Button>
          <Button className="btn-outline" onClick={handleExportExcel}>
            <FileText className="w-4 h-4 mr-2" /> {t('exportExcel')}
          </Button>
        </div>
      </div>

      {/* Date Range Filter */}
      <Card className="mb-6 p-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-wrap">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-600 whitespace-nowrap">
              <Calendar className="w-4 h-4" />
              <span>{t('dateRange')}</span>
            </label>
            <div className="relative">
              <Button
                variant="outline"
                onClick={() => setShowDatePicker(!showDatePicker)}
                className="flex items-center gap-2 min-w-[280px] justify-between"
              >
                <span className="text-sm">
                  {dateRange.from && dateRange.to
                    ? `${new Date(dateRange.from).toLocaleDateString()} - ${new Date(dateRange.to).toLocaleDateString()}`
                    : t('allTime')}
                </span>
                <ChevronDown className="w-4 h-4" />
              </Button>
              {showDatePicker && (
                <div className="absolute right-0 top-full mt-2 bg-white border border-gray-200 rounded-lg shadow-lg p-4 z-10 min-w-[300px]">
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <Input
                      label={t('from')}
                      type="date"
                      value={dateRange.from}
                      onChange={(e) => setDateRange({ ...dateRange, from: e.target.value })}
                    />
                    <Input
                      label={t('to')}
                      type="date"
                      value={dateRange.to}
                      onChange={(e) => setDateRange({ ...dateRange, to: e.target.value })}
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleQuickRange(7)} className="flex-1">
                      {t('last7Days')}
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleQuickRange(30)} className="flex-1">
                      {t('last30Days')}
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleQuickRange(90)} className="flex-1">
                      {t('last90Days')}
                    </Button>
                  </div>
                  <div className="mt-2 flex justify-end">
                    <Button size="sm" onClick={() => setShowDatePicker(false)}>{t('apply')}</Button>
                  </div>
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Button className="btn-outline" onClick={handleExportPDF}>
              <Download className="w-4 h-4 mr-2" /> {t('exportPDF')}
            </Button>
            <Button className="btn-outline" onClick={handleExportExcel}>
              <FileText className="w-4 h-4 mr-2" /> {t('exportExcel')}
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <StatCard title={t('totalRevenue')} value={formatPKR(report.totalRevenue)} color="green" />
        <StatCard title={t('totalProfit')} value={formatPKR(report.totalProfit)} color="green" />
      </div>

      {/* Chart */}
      <Card className="h-96">
        <div className="p-6 h-full flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-[#0F172A]">{t('monthlyRevenue')}</h2>
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-full bg-[#1E3A8A]" />
                <span>{t('revenue')}</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <span>{t('profit')}</span>
              </div>
            </div>
          </div>
          <div className="flex-1 flex items-end justify-around gap-2 px-2 py-4">
            {report.monthlyData.map((data, index) => (
              <div key={index} className="flex-1 flex flex-col items-center justify-end min-w-0">
                <div className="w-full flex flex-col items-center justify-end h-64 relative">
                  <div
                    className="w-full bg-[#1E3A8A] rounded-t transition-all duration-300 hover:opacity-80"
                    style={{ height: `${getBarHeight(data.revenue, maxRevenue)}%` }}
                    title={`${data.month}: ${formatPKR(data.revenue)}`}
                  />
                  <div
                    className="w-full bg-green-500 rounded-t transition-all duration-300 hover:opacity-80 mt-1"
                    style={{ height: `${getBarHeight(data.profit, maxRevenue)}%` }}
                    title={`${data.month}: ${formatPKR(data.profit)}`}
                  />
                </div>
                <span className="text-xs text-gray-500 mt-2 text-center w-20 truncate">{data.month}</span>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
};

export default ReportsPage;