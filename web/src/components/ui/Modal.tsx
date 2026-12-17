import * as React from 'react';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

export const Modal = ({ isOpen, onClose, title, children }: ModalProps) => {
  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" onClick={onClose} />
      <div className="fixed inset-0 z-50 overflow-y-auto">
        <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
          <div className="relative transform overflow-hidden rounded-2xl bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg dark:bg-[#1E293B] dark:text-[#F8FAFC]" tabIndex={-1}>
            <div className="bg-[#1E3A8A] px-4 py-5 sm:px-6 sm:rounded-t-2xl">
              <h3 className="text-lg font-semibold text-white">{title}</h3>
            </div>
            <div className="px-4 py-5 sm:p-6 dark:bg-[#1E293B]">
              {children}
            </div>
            <div className="bg-gray-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6 sm:rounded-b-2xl dark:bg-[#111827]">
              <button
                type="button"
                onClick={onClose}
                className="w-full inline-flex justify-center rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-[#0F172A] hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] focus:ring-offset-2 sm:ml-3 sm:w-auto dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:hover:bg-[#334155]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onClose}
                className="mt-3 inline-flex justify-center rounded-xl bg-[#1E3A8A] px-4 py-2 text-sm font-medium text-white hover:bg-[#1E40AF] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] focus:ring-offset-2 sm:mt-0 sm:w-auto"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Modal;
