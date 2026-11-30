import * as React from 'react';
import { AlertCircle } from 'lucide-react';

export interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
}

export const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = false,
}: ConfirmDialogProps) => {
  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" onClick={onClose} />
      <div className="fixed inset-0 z-50 overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-4 sm:items-center sm:p-0">
          <div className="relative transform overflow-hidden rounded-2xl bg-white text-left shadow-xl transition-all sm:max-w-md sm:w-full">
            <div className="bg-[#1E3A8A] px-4 py-5 sm:px-6 sm:rounded-t-2xl">
              <h3 className="text-lg font-semibold text-white">{title}</h3>
            </div>
            <div className="px-4 py-5 sm:p-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-[#DC2626] mt-0.5 flex-shrink-0" />
                <p className="text-[#0F172A]">{message}</p>
              </div>
            </div>
            <div className="bg-gray-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6 sm:rounded-b-2xl">
              <button
                type="button"
                onClick={onClose}
                className={`w-full inline-flex justify-center rounded-xl border px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 sm:ml-3 sm:w-auto ${
                  danger
                    ? 'border-[#DC2626] text-[#DC2626] hover:bg-[#DC2626]/10 focus:ring-[#DC2626]'
                    : 'border-gray-300 text-[#0F172A] hover:bg-gray-100 focus:ring-[#1E3A8A]'
                }`}
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className={`mt-3 inline-flex justify-center rounded-xl px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 sm:mt-0 sm:w-auto ${
                  danger
                    ? 'bg-[#DC2626] text-white hover:bg-[#B91C1C] focus:ring-[#DC2626]'
                    : 'bg-[#1E3A8A] text-white hover:bg-[#1E40AF] focus:ring-[#1E3A8A]'
                }`}
              >
                {confirmLabel}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ConfirmDialog;
