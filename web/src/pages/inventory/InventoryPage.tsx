import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { Skeleton } from '../../components/ui/Skeleton';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Search, Filter, Plus, Grid, List, Download, Eye, Edit } from 'lucide-react';
import { formatPKR } from '../../lib/utils';
import { Button } from '../../components/ui/Button';
import { toast } from '../../components/ui/Toast';

interface CarListItem {
  id: string;
  make: string;
  model: string;
  variant?: string;
  year: number;
  color?: string;
  transmission?: string;
  engineCapacity?: number;
  fuelType?: string;
  mileage?: number;
  registrationCity?: string;
  registrationNo?: string;
  numberOfOwners?: number;
  assembly?: string;
  conditionRating?: number;
  notes?: string;
  purchasePrice: string | number;
  status: string;
  photos?: string[];
  features?: string[];
  description?: string;
}

const InventoryPage = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [view, setView] = React.useState<'grid' | 'list'>('grid');
  const [search, setSearch] = React.useState('');
  const [debouncedSearch, setDebouncedSearch] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<string>('');
  const [showFilter, setShowFilter] = React.useState(false);
  const [addCarOpen, setAddCarOpen] = React.useState(false);
  const [editCar, setEditCar] = React.useState<CarListItem | null>(null);
  const [viewCar, setViewCar] = React.useState<CarListItem | null>(null);

  // Debounce search
  React.useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['cars', debouncedSearch, statusFilter],
    queryFn: async () => {
      const params: any = { search: debouncedSearch };
      if (statusFilter) params.status = statusFilter;
      const res = await api.get('/cars', { params });
      return res.data.cars || [];
    },
  });

  const createCarMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await api.post('/cars', data);
      return res.data;
    },
    onSuccess: () => {
      toast({ id: 'car-created', title: t('success'), description: t('addCar') + ' ' + t('success'), variant: 'success' });
      setAddCarOpen(false);
      queryClient.invalidateQueries({ queryKey: ['cars'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err: unknown) => {
      const error = err as { response?: { data?: { error?: string } } };
      toast({ id: 'car-error', title: t('error'), description: error.response?.data?.error || t('serverError'), variant: 'destructive' });
    },
  });

  const updateCarMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const res = await api.patch(`/cars/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      toast({ id: 'car-updated', title: t('success'), description: t('editCar') + ' ' + t('success'), variant: 'success' });
      setEditCar(null);
      queryClient.invalidateQueries({ queryKey: ['cars'] });
    },
    onError: (err: unknown) => {
      const error = err as { response?: { data?: { error?: string } } };
      toast({ id: 'car-update-error', title: t('error'), description: error.response?.data?.error || t('serverError'), variant: 'destructive' });
    },
  });

  const handleCreateCar = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data: any = {
      make: formData.get('make') as string,
      model: formData.get('model') as string,
      year: parseInt(formData.get('year') as string),
      color: formData.get('color') as string || '',
      transmission: formData.get('transmission') as string || '',
      engineCapacity: parseInt(formData.get('engineCapacity') as string) || undefined,
      fuelType: formData.get('fuelType') as string || '',
      mileage: parseInt(formData.get('mileage') as string) || undefined,
      registrationCity: formData.get('registrationCity') as string || '',
      registrationNo: formData.get('registrationNo') as string || '',
      numberOfOwners: parseInt(formData.get('numberOfOwners') as string) || 1,
      assembly: formData.get('assembly') as string || 'LOCAL',
      conditionRating: parseInt(formData.get('conditionRating') as string) || 8,
      notes: formData.get('notes') as string || '',
      purchasePrice: parseFloat(formData.get('purchasePrice') as string),
      status: formData.get('status') as string || 'IN_STOCK',
      photos: [],
      features: [],
      description: formData.get('description') as string || '',
    };
    createCarMutation.mutate(data);
  };

  const handleUpdateCar = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editCar) return;
    const formData = new FormData(e.currentTarget);
    const data: any = {
      make: formData.get('make') as string,
      model: formData.get('model') as string,
      year: parseInt(formData.get('year') as string),
      color: formData.get('color') as string || '',
      transmission: formData.get('transmission') as string || '',
      engineCapacity: parseInt(formData.get('engineCapacity') as string) || undefined,
      fuelType: formData.get('fuelType') as string || '',
      mileage: parseInt(formData.get('mileage') as string) || undefined,
      registrationCity: formData.get('registrationCity') as string || '',
      registrationNo: formData.get('registrationNo') as string || '',
      numberOfOwners: parseInt(formData.get('numberOfOwners') as string) || 1,
      assembly: formData.get('assembly') as string || 'LOCAL',
      conditionRating: parseInt(formData.get('conditionRating') as string) || 8,
      notes: formData.get('notes') as string || '',
      purchasePrice: parseFloat(formData.get('purchasePrice') as string),
      status: formData.get('status') as string || 'IN_STOCK',
    };
    updateCarMutation.mutate({ id: editCar.id, data });
  };

  const handleExport = () => {
    if (!data || data.length === 0) {
      toast({ id: 'no-data', title: t('error'), description: 'No cars to export', variant: 'destructive' });
      return;
    }
    const csv = [
      ['Make', 'Model', 'Year', 'Color', 'Transmission', 'Mileage', 'Price', 'Status', 'Registration'],
      ...data.map((c: CarListItem) => [c.make, c.model, c.year, c.color, c.transmission, c.mileage, c.purchasePrice, c.status, c.registrationNo]),
    ].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'inventory.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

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
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">{t('inventory')}</h1>
        <div className="text-red-600">
          {t('errorLoading')}. <button onClick={() => refetch()} className="text-primary-600 hover:underline ml-2">Retry</button>
        </div>
      </div>
    );
  }

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
  };

  const statusOptions = [
    { value: '', label: t('allStatuses') || 'All Statuses' },
    { value: 'IN_STOCK', label: t('statusInStock') || 'In Stock' },
    { value: 'BOOKED', label: t('statusBooked') || 'Booked' },
    { value: 'SOLD', label: t('statusSold') || 'Sold' },
    { value: 'UNDER_REPAIR', label: t('statusUnderRepair') || 'Under Repair' },
    { value: 'CONSIGNMENT', label: t('statusConsignment') || 'Consignment' },
  ];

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
          <button
            className={`btn-ghost ${showFilter ? 'bg-gray-100' : ''}`}
            onClick={() => setShowFilter(!showFilter)}
          >
            <Filter className="w-4 h-4" />
          </button>
          <button className="btn-outline" onClick={handleExport}>
            <Download className="w-4 h-4 mr-2" /> {t('export')}
          </button>
          <Button className="btn-primary" onClick={() => setAddCarOpen(true)}>
            <Plus className="w-4 h-4 mr-2" /> {t('add')}
          </Button>
        </div>
      </div>

      {showFilter && (
        <div className="mb-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
          <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('filterByStatus') || 'Filter by Status'}</label>
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={statusOptions}
          />
        </div>
      )}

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
            action={<Button className="btn-primary" onClick={() => setAddCarOpen(true)}>{t('addCar')}</Button>}
          />
        ) : (
          data.map((car: CarListItem) => (
            <Card key={car.id} className="hover:shadow-md transition-shadow group">
              <div className="h-48 bg-gray-100 rounded-xl overflow-hidden relative">
                <img src={car.photos?.[0] || '/src/assets/illustrations/car-placeholder.svg'} alt={car.make} className="w-full h-full object-cover" />
                <Badge variant={car.status === 'SOLD' ? 'danger' : car.status === 'BOOKED' ? 'warning' : 'success'} className="absolute top-3 left-3">
                  {car.status}
                </Badge>
                <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => setViewCar(car)}
                    className="p-2 bg-white/90 rounded-full hover:bg-white shadow"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setEditCar(car)}
                    className="p-2 bg-white/90 rounded-full hover:bg-white shadow"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                </div>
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

      {/* Add Car Modal */}
      <Modal
        isOpen={addCarOpen}
        onClose={() => setAddCarOpen(false)}
        title={t('addCar') || 'Add Car'}
      >
        <form onSubmit={handleCreateCar} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('make')}</label>
              <Input id="make" name="make" required placeholder="Toyota" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('model')}</label>
              <Input id="model" name="model" required placeholder="Corolla" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('year')}</label>
              <Input id="year" name="year" type="number" required min="1950" max="2026" defaultValue="2023" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('color')}</label>
              <Input id="color" name="color" placeholder="White" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('transmission')}</label>
              <Select
                id="transmission"
                name="transmission"
                options={[
                  { value: '', label: t('selectTransmission') || 'Select' },
                  { value: 'Automatic', label: 'Automatic' },
                  { value: 'Manual', label: 'Manual' },
                ]}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('fuelType')}</label>
              <Select
                id="fuelType"
                name="fuelType"
                options={[
                  { value: '', label: t('selectFuelType') || 'Select' },
                  { value: 'Petrol', label: 'Petrol' },
                  { value: 'Diesel', label: 'Diesel' },
                  { value: 'Hybrid', label: 'Hybrid' },
                  { value: 'Electric', label: 'Electric' },
                ]}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('mileage')}</label>
              <Input id="mileage" name="mileage" type="number" placeholder="50000" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('engineCapacity')}</label>
              <Input id="engineCapacity" name="engineCapacity" type="number" placeholder="1500" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('registrationCity')}</label>
              <Input id="registrationCity" name="registrationCity" placeholder="Peshawar" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('registrationNo')}</label>
              <Input id="registrationNo" name="registrationNo" placeholder="A-123" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('numberOfOwners')}</label>
              <Input id="numberOfOwners" name="numberOfOwners" type="number" defaultValue="1" min="1" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('assembly')}</label>
              <Select
                id="assembly"
                name="assembly"
                options={[
                  { value: 'LOCAL', label: 'Local' },
                  { value: 'IMPORTED', label: 'Imported' },
                ]}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('conditionRating')}</label>
              <Input id="conditionRating" name="conditionRating" type="number" defaultValue="8" min="1" max="10" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('status')}</label>
              <Select
                id="status"
                name="status"
                options={statusOptions.filter(o => o.value !== '')}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('purchasePrice')}</label>
            <Input id="purchasePrice" name="purchasePrice" type="number" required min="0" step="1000" placeholder="0" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('notes')}</label>
            <Input id="notes" name="notes" type="textarea" rows={3} placeholder={t('notesPlaceholder') || 'Optional notes'} />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('description')}</label>
            <Input id="description" name="description" type="textarea" rows={3} placeholder={t('descriptionPlaceholder') || 'Short description'} />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setAddCarOpen(false)}>
              {t('cancel')}
            </Button>
            <Button type="submit" isLoading={createCarMutation.isPending}>
              {t('save')}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Car Modal */}
      <Modal
        isOpen={!!editCar}
        onClose={() => setEditCar(null)}
        title={t('editCar') || 'Edit Car'}
      >
        {editCar && (
          <form onSubmit={handleUpdateCar} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('make')}</label>
                <Input id="make" name="make" defaultValue={editCar.make} required />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('model')}</label>
                <Input id="model" name="model" defaultValue={editCar.model} required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('year')}</label>
                <Input id="year" name="year" type="number" defaultValue={editCar.year} required min="1950" max="2026" />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('color')}</label>
                <Input id="color" name="color" defaultValue={editCar.color} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('transmission')}</label>
                <Select
                  id="transmission"
                  name="transmission"
                  defaultValue={editCar.transmission}
                  options={[
                    { value: '', label: t('selectTransmission') || 'Select' },
                    { value: 'Automatic', label: 'Automatic' },
                    { value: 'Manual', label: 'Manual' },
                  ]}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('fuelType')}</label>
                <Select
                  id="fuelType"
                  name="fuelType"
                  defaultValue={editCar.fuelType}
                  options={[
                    { value: '', label: t('selectFuelType') || 'Select' },
                    { value: 'Petrol', label: 'Petrol' },
                    { value: 'Diesel', label: 'Diesel' },
                    { value: 'Hybrid', label: 'Hybrid' },
                    { value: 'Electric', label: 'Electric' },
                  ]}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('mileage')}</label>
                <Input id="mileage" name="mileage" type="number" defaultValue={editCar.mileage} />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('engineCapacity')}</label>
                <Input id="engineCapacity" name="engineCapacity" type="number" defaultValue={editCar.engineCapacity} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('registrationCity')}</label>
                <Input id="registrationCity" name="registrationCity" defaultValue={editCar.registrationCity} />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('registrationNo')}</label>
                <Input id="registrationNo" name="registrationNo" defaultValue={editCar.registrationNo} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('numberOfOwners')}</label>
                <Input id="numberOfOwners" name="numberOfOwners" type="number" defaultValue={editCar.numberOfOwners || 1} min="1" />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('assembly')}</label>
                <Select
                  id="assembly"
                  name="assembly"
                  defaultValue={editCar.assembly || 'LOCAL'}
                  options={[
                    { value: 'LOCAL', label: 'Local' },
                    { value: 'IMPORTED', label: 'Imported' },
                  ]}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('conditionRating')}</label>
                <Input id="conditionRating" name="conditionRating" type="number" defaultValue={editCar.conditionRating || 8} min="1" max="10" />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('status')}</label>
                <Select
                  id="status"
                  name="status"
                  defaultValue={editCar.status}
                  options={statusOptions.filter(o => o.value !== '')}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('purchasePrice')}</label>
              <Input id="purchasePrice" name="purchasePrice" type="number" defaultValue={editCar.purchasePrice} required min="0" step="1000" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('notes')}</label>
              <Input id="notes" name="notes" type="textarea" rows={3} defaultValue={editCar.notes} />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">{t('description')}</label>
              <Input id="description" name="description" type="textarea" rows={3} defaultValue={editCar.description} />
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => setEditCar(null)}>
                {t('cancel')}
              </Button>
              <Button type="submit" isLoading={updateCarMutation.isPending}>
                {t('save')}
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* View Car Modal */}
      <Modal
        isOpen={!!viewCar}
        onClose={() => setViewCar(null)}
        title={t('viewCar') || 'Car Details'}
      >
        {viewCar && (
          <div className="space-y-4">
            <div className="h-64 bg-gray-100 rounded-xl overflow-hidden">
              <img
                src={viewCar.photos?.[0] || '/src/assets/illustrations/car-placeholder.svg'}
                alt={viewCar.make}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500">{t('make')}</p>
                <p className="font-medium">{viewCar.make}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('model')}</p>
                <p className="font-medium">{viewCar.model}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('year')}</p>
                <p className="font-medium">{viewCar.year}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('color')}</p>
                <p className="font-medium">{viewCar.color || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('transmission')}</p>
                <p className="font-medium">{viewCar.transmission || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('fuelType')}</p>
                <p className="font-medium">{viewCar.fuelType || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('mileage')}</p>
                <p className="font-medium">{viewCar.mileage ? `${viewCar.mileage.toLocaleString()} km` : '-'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('engineCapacity')}</p>
                <p className="font-medium">{viewCar.engineCapacity ? `${viewCar.engineCapacity} cc` : '-'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('registrationCity')}</p>
                <p className="font-medium">{viewCar.registrationCity || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('registrationNo')}</p>
                <p className="font-medium">{viewCar.registrationNo || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('numberOfOwners')}</p>
                <p className="font-medium">{viewCar.numberOfOwners || 1}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('assembly')}</p>
                <p className="font-medium">{viewCar.assembly || 'Local'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('conditionRating')}</p>
                <p className="font-medium">{viewCar.conditionRating || 8}/10</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('status')}</p>
                <Badge variant={viewCar.status === 'SOLD' ? 'danger' : viewCar.status === 'BOOKED' ? 'warning' : 'success'}>
                  {viewCar.status}
                </Badge>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('purchasePrice')}</p>
                <p className="font-medium text-lg text-[#F59E0B]">{formatPKR(viewCar.purchasePrice)}</p>
              </div>
            </div>
            {viewCar.description && (
              <div>
                <p className="text-xs text-gray-500">{t('description')}</p>
                <p className="font-medium">{viewCar.description}</p>
              </div>
            )}
            {viewCar.notes && (
              <div>
                <p className="text-xs text-gray-500">{t('notes')}</p>
                <p className="font-medium">{viewCar.notes}</p>
              </div>
            )}
            {viewCar.features && viewCar.features.length > 0 && (
              <div>
                <p className="text-xs text-gray-500">{t('features')}</p>
                <div className="flex flex-wrap gap-2">
                  {viewCar.features.map((feature, i) => (
                    <Badge key={i} variant="primary">{feature}</Badge>
                  ))}
                </div>
              </div>
            )}
            <div className="flex justify-end pt-4">
              <Button variant="outline" onClick={() => setViewCar(null)}>{t('close') || 'Close'}</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default InventoryPage;