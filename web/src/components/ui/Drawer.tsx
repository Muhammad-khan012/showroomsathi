import * as React from 'react';
import { X } from 'lucide-react';

export interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  position?: 'left' | 'right';
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const Drawer = ({
  isOpen,
  onClose,
  title,
  children,
  position = 'right',
  size = 'md',
}: DrawerProps) => {
  if (!isOpen) return null;

  const sizes: Record<string, string> = { sm: 'w-72', md: 'w-96', lg: 'w-[500px]', xl: 'w-[700px]' };
  const positionClass = position === 'left' ? 'left-0' : 'right-0';

  return (
    <>
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40" onClick={onClose} />
      <div className={`fixed inset-y-0 z-50 ${positionClass} transform transition-transform duration-300 ease-in-out ${sizes[size]} bg-white shadow-2xl flex flex-col border-l ${position === 'left' ? '' : 'border-r'}`}>
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-[#0F172A]">{title}</h3>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-900">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
      </div>
    </>
  );
};

export default Drawer;
