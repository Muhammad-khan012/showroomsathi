import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { Skeleton } from '../../components/ui/Skeleton';
import { Search, Filter, Plus, Grid, List, Download } from 'lucide-react';
import { formatPKR } from '../../lib/utils';
import { Button } from '../../components/ui/Button';

interface CarListItem {
  id: string;
  make: string;
  model: string;
  year: number;
  color: string;
  transmission: string;
  mileage: number;
  purchasePrice: string | number;
  status: string;
  photos?: string[];
  registrationNo: string;
}

const InventoryPage = () => {
  const { t } = useTranslation();
  const [view, setView] = React.useState<'grid' | 'list'>('grid');
  const [search, setSearch] = React.useState('');
  const [debouncedSearch, setDebouncedSearch] = React.useState('');

  // Debounce search
  React.useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { data, isLoading, error } = useQuery({
    queryKey: ['cars', debouncedSearch],
    queryFn: async () => {
      const res = await api.get('/cars', { params: { search: debouncedSearch } });
      return res.data.cars || [];
    },
  });

  if (isLoading) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">{t('inventory')}</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-64" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return <div className="p-6 text-red-600">{t('errorLoading')}</div>;
  }

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">{t('inventory')}</h1>
          <p className="text-gray-500">{t('manageInventory')}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder={t('search')}
              value={search}
              onChange={handleSearch}
              className="pl-9 pr-4 py-2 w-64 rounded-xl border border-gray-300 bg-white text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] text-sm"
            />
          </div>
          <button className="btn-ghost">
            <Filter className="w-4 h-4" />
          </button>
          <button className="btn-outline">
            <Download className="w-4 h-4 mr-2" /> {t('export')}
          </button>
          <Button className="btn-primary">
            <Plus className="w-4 h-4 mr-2" /> {t('add')}
          </Button>
        </div>
      </div>

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <button
            onClick={() => setView('grid')}
            className={`px-3 py-2 rounded-xl border transition ${
              view === 'grid' ? 'border-[#1E3A8A] bg-[#1E3A8A]/10 text-[#1E3A8A]' : 'border-gray-200 text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Grid className="w-4 h-4" />
          </button>
          <button
            onClick={() => setView('list')}
            className={`px-3 py-2 rounded-xl border transition ${
              view === 'list' ? 'border-[#1E3A8A] bg-[#1E3A8A]/10 text-[#1E3A8A]' : 'border-gray-200 text-gray-600 hover:bg-gray-100'
            }`}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
        <p className="text-sm text-gray-500">{data.length} {t('carsInInventory')}</p>
      </div>

      <div className={view === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-3'}>
        {data.length === 0 ? (
          <EmptyState
            title={t('noCars')}
            subtitle={t('noCarsDesc')}
            icon="AlertCircle"
            action={<Button className="btn-primary">{t('addCar')}</Button>}
          />
        ) : (
          data.map((car: CarListItem) => (
            <Card key={car.id} className="hover:shadow-md transition-shadow group">
              <div className="h-48 bg-gray-100 rounded-xl overflow-hidden relative">
                <img src={car.photos?.[0] || '/src/assets/illustrations/car-placeholder.svg'} alt={car.make} className="w-full h-full object-cover" />
                <Badge variant={car.status === 'SOLD' ? 'danger' : car.status === 'BOOKED' ? 'warning' : 'success'} className="absolute top-3 left-3">
                  {car.status}
                </Badge>
                <button className="absolute top-3 right-3 p-2 bg-white/90 rounded-full hover:bg-white shadow" onClick={(e) => e.stopPropagation()}>
                  <Download className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-bold text-[#0F172A]">{car.make} {car.model}</h3>
                  <span className="text-lg font-bold text-[#F59E0B]">{formatPKR(car.purchasePrice)}</span>
                </div>
                <p className="text-sm text-gray-500 mb-2">{car.year} • {car.color} • {car.transmission}</p>
                <div className="flex justify-between text-xs text-gray-400">
                  <span>{car.mileage} km</span>
                  <span>{car.registrationNo}</span>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default InventoryPage;