'use client';

import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  isDeleting?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDeleteModal({
  isOpen,
  title,
  message,
  isDeleting = false,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#18212F]/40 flex items-center justify-center p-4">
      <div className="w-full max-w-[400px] bg-[#FFFFFF] border border-[#E5E8EC] rounded-[12px] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E5E8EC] flex items-center justify-between">
          <div className="flex items-center gap-2 text-[#C44545]">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <h3 className="text-[15px] font-semibold text-[#18212F]">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close modal"
            className="p-1 text-[#687385] hover:text-[#18212F] rounded-[6px]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5">
          <p className="text-[13px] text-[#687385] leading-[1.5]">{message}</p>

          <div className="mt-5 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onCancel}
              disabled={isDeleting}
              className="h-9 px-3.5 rounded-[7px] border border-[#E5E8EC] bg-[#FFFFFF] text-[13px] font-medium text-[#18212F] hover:bg-[#F6F7F8] disabled:opacity-60 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={isDeleting}
              className="h-9 px-3.5 rounded-[7px] bg-[#C44545] hover:bg-[#A93636] text-[#FFFFFF] text-[13px] font-medium disabled:opacity-60 cursor-pointer"
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
