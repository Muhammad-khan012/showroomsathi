import i18n from '../i18n';

export function formatPKR(amount: number | string | null | undefined): string {
  const isUr = i18n.language === 'ur';
  const rs = isUr ? 'روپے' : 'Rs.';
  const crore = isUr ? 'کروڑ' : 'Crore';
  const lakh = isUr ? 'لاکھ' : 'Lakh';

  if (amount == null) return `${rs} 0`;
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(num)) return `${rs} 0`;

  // Indian/Pakistan numbering: lakhs and crores
  const abs = Math.abs(num);
  const sign = num < 0 ? '-' : '';

  if (abs >= 10000000) {
    // 1 crore+
    const crores = (abs / 10000000);
    return `${sign}${rs} ${Number.isInteger(crores) ? crores : crores.toFixed(2)} ${crore}`;
  }
  if (abs >= 100000) {
    // 1 lakh+
    const lakhs = (abs / 100000);
    return `${sign}${rs} ${Number.isInteger(lakhs) ? lakhs : lakhs.toFixed(2)} ${lakh}`;
  }
  return `${sign}${rs} ${abs.toLocaleString('en-IN')}`;
}

export function formatPhone(pkPhone: string): string {
  // Format Pakistani phone: 03XX-XXXXXXX
  const digits = pkPhone.replace(/\D/g, '');
  if (digits.startsWith('92')) return `+${digits}`;
  if (digits.length === 11 && digits.startsWith('03')) {
    return `${digits.slice(0, 4)}-${digits.slice(4)}`;
  }
  return pkPhone;
}

export function formatCnic(cnic: string): string {
  const d = cnic.replace(/\D/g, '');
  if (d.length === 13) {
    return `${d.slice(0, 5)}-${d.slice(5, 12)}-${d.slice(12)}`;
  }
  return cnic;
}

export function statusColor(status: string): string {
  const map: Record<string, string> = {
    IN_STOCK: 'text-blue-600 bg-blue-100 border-blue-200',
    BOOKED: 'text-amber-600 bg-amber-100 border-amber-200',
    SOLD: 'text-green-600 bg-green-100 border-green-200',
    UNDER_REPAIR: 'text-orange-600 bg-orange-100 border-orange-200',
    CONSIGNMENT: 'text-purple-600 bg-purple-100 border-purple-200',
    NEW: 'text-gray-600 bg-gray-100',
    CONTACTED: 'text-blue-600 bg-blue-100',
    TEST_DRIVE: 'text-indigo-600 bg-indigo-100',
    NEGOTIATION: 'text-amber-600 bg-amber-100',
    WON: 'text-green-600 bg-green-100',
    LOST: 'text-red-600 bg-red-100',
    ACTIVE: 'text-green-600 bg-green-100',
    OVERDUE: 'text-red-600 bg-red-100',
    PENDING: 'text-gray-600 bg-gray-100',
    CLEARED: 'text-green-600 bg-green-100',
    BOUNCED: 'text-red-600 bg-red-100',
  };
  return map[status] || 'text-gray-600 bg-gray-100';
}
