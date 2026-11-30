import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Car, Share2, Phone, MapPin, Loader2 } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { formatPKR } from '../../lib/utils';
import { api } from '../../lib/api';

interface CarData {
  id: string;
  make: string;
  model: string;
  variant?: string;
  year: number;
  color?: string;
  engineCapacity?: number;
  fuelType?: string;
  transmission?: string;
  mileage?: number;
  chassisNo?: string;
  engineNo?: string;
  registrationNo?: string;
  registrationCity?: string;
  registrationType?: string;
  assembly?: string;
  numberOfOwners?: number;
  conditionRating?: number;
  notes?: string;
  purchasePrice: number;
  sellingPrice?: number;
  status: string;
  photos?: string[];
  publicPageActive: boolean;
  showroom?: {
    name: string;
    phone?: string;
    address?: string;
    city?: string;
    whatsappNumber?: string;
  };
}

const PublicCarPage = () => {
  const { publicId } = useParams<{ publicId: string }>();
  const { t } = useTranslation();
  const [car, setCar] = useState<CarData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCar = async () => {
      if (!publicId) {
        setError('No car ID provided');
        setLoading(false);
        return;
      }

      try {
        const response = await api.get<{ car: CarData }>(`/cars/public/${publicId}`);
        setCar(response.data.car);
        setError(null);
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError(t('carNotFound'));
        }
      } finally {
        setLoading(false);
      }
    };

    fetchCar();
  }, [publicId, t]);

  if (loading) {
    return (
      <div className="min-h-screen bg-surface p-6 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 text-[#1E3A8A] animate-spin" />
          <p className="text-gray-500">{t('loading')}</p>
        </div>
      </div>
    );
  }

  if (error || !car) {
    return (
      <div className="min-h-screen bg-surface p-6 flex items-center justify-center">
        <EmptyState
          title={t('carNotFound')}
          subtitle={t('carNotFoundDesc')}
          icon="AlertCircle"
        />
      </div>
    );
  }

  const whatsappUrl = car.showroom?.whatsappNumber
    ? `https://wa.me/${car.showroom.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(`Hi, I'm interested in the ${car.make} ${car.model} ${car.year} (${car.registrationNo || 'No reg'})`)}`
    : '#';

  return (
    <div className="min-h-screen bg-surface p-6">
      <Card className="max-w-4xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-6 p-6">
          <div className="lg:w-1/2">
            <div className="h-64 bg-gray-100 rounded-xl overflow-hidden relative">
              {car.photos && car.photos.length > 0 ? (
                <img src={car.photos[0]} alt={`${car.make} ${car.model}`} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gray-100">
                  <Car className="w-16 h-16 text-gray-300" />
                </div>
              )}
              <Badge variant="success" className="absolute top-4 left-4">{t('available')}</Badge>
              <button className="absolute top-4 right-4 p-2 bg-white/90 rounded-full shadow hover:bg-white transition-colors">
                <Share2 className="w-5 h-5" />
              </button>
            </div>
          </div>
          <div className="lg:w-1/2 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Car className="w-5 h-5 text-[#1E3A8A]" />
                <span className="text-gray-500 text-sm">{car.showroom?.name || 'Showroom'}</span>
              </div>
              <h1 className="text-3xl font-bold text-[#0F172A] mb-2">
                {car.make} {car.model} {car.variant ? `(${car.variant})` : ''} {car.year}
              </h1>
              <p className="text-gray-500 text-sm mb-6">
                {car.registrationCity && <><MapPin className="w-4 h-4 inline mr-1" />{car.registrationCity} • </>}
                {car.color && <>{car.color} • </>}
                {car.transmission && <>{car.transmission} • </>}
                {car.mileage && <>{car.mileage.toLocaleString()} km</>}
              </p>
              <div className="text-2xl font-bold text-[#F59E0B] mb-6">
                {car.sellingPrice ? formatPKR(car.sellingPrice) : t('priceOnRequest')}
              </div>
              <div className="space-y-3 mb-6 border-t border-gray-100 pt-6">
                <div className="flex justify-between border-b border-gray-100 pb-2">
                  <span className="text-gray-500">{t('condition')}</span>
                  <span className="font-medium">{car.conditionRating ? `${car.conditionRating}/10` : 'N/A'}</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-2">
                  <span className="text-gray-500">{t('registration')}</span>
                  <span className="font-medium">{car.registrationNo || 'N/A'}</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-2">
                  <span className="text-gray-500">{t('engine')}</span>
                  <span className="font-medium">{car.engineCapacity ? `${car.engineCapacity}cc` : 'N/A'}</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-2">
                  <span className="text-gray-500">{t('fuelType')}</span>
                  <span className="font-medium">{car.fuelType || 'N/A'}</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-2">
                  <span className="text-gray-500">{t('assembly')}</span>
                  <span className="font-medium">{car.assembly || 'N/A'}</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-2">
                  <span className="text-gray-500">{t('owners')}</span>
                  <span className="font-medium">{car.numberOfOwners || 1}</span>
                </div>
                {car.chassisNo && (
                  <div className="flex justify-between border-b border-gray-100 pb-2">
                    <span className="text-gray-500">{t('chassisNo')}</span>
                    <span className="font-medium font-mono text-sm">{car.chassisNo}</span>
                  </div>
                )}
              </div>
            </div>
            <div className="space-y-3 pt-4 border-t border-gray-100">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full btn-primary flex items-center justify-center gap-2"
              >
                <Phone className="w-5 h-5" />
                {t('contactSeller')}
              </a>
              <button className="w-full btn-outline flex items-center justify-center gap-2">
                <Phone className="w-5 h-5" />
                {t('callSeller')}
              </button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default PublicCarPage;