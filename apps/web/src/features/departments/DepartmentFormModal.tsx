'use client';

import React, { FormEvent, useEffect, useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { DepartmentRecord, UpdateDepartmentPayload } from './departments.api';

interface DepartmentFormModalProps {
  isOpen: boolean;
  initialData?: DepartmentRecord | null;
  isSubmitting: boolean;
  errorMessage: string | null;
  onClose: () => void;
  onSubmit: (payload: UpdateDepartmentPayload) => Promise<void>;
}

export function DepartmentFormModal({
  isOpen,
  initialData,
  isSubmitting,
  errorMessage,
  onClose,
  onSubmit,
}: DepartmentFormModalProps) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [removeManager, setRemoveManager] = useState(false);

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setCode(initialData.code);
      setDescription(initialData.description || '');
      setRemoveManager(false);
    } else {
      setName('');
      setCode('');
      setDescription('');
      setRemoveManager(false);
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    await onSubmit({
      name: name.trim(),
      code: code.trim(),
      ...(description.trim() ? { description: description.trim() } : {}),
      ...(initialData && removeManager ? { managerId: null } : {}),
    });
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#18212F]/40 flex items-center justify-center p-4">
      <div className="w-full max-w-[480px] bg-[#FFFFFF] border border-[#E5E8EC] rounded-[12px] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E5E8EC] flex items-center justify-between">
          <h3 className="text-[16px] font-semibold text-[#18212F]">
            {initialData ? 'Edit Department' : 'Create Department'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1 text-[#687385] hover:text-[#18212F] rounded-[6px]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMessage && (
            <div className="flex items-start gap-2 p-3 rounded-[7px] border border-[#EBCACA] bg-[#FDF4F4] text-[#C44545] text-[13px]">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] font-medium text-[#18212F] mb-1">
                Department Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Engineering"
                className="w-full h-9 px-3 text-[13px] border border-[#E5E8EC] rounded-[7px] focus:outline-none focus:border-[#244C68]"
              />
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[#18212F] mb-1">
                Code
              </label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="ENG"
                className="w-full h-9 px-3 text-[13px] border border-[#E5E8EC] rounded-[7px] focus:outline-none focus:border-[#244C68]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#18212F] mb-1">
              Description (Optional)
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3 text-[13px] border border-[#E5E8EC] rounded-[7px] focus:outline-none focus:border-[#244C68]"
            />
          </div>

          {initialData?.manager && (
            <div className="p-3 rounded-[7px] border border-[#E5E8EC] bg-[#F6F7F8] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[12px] font-medium text-[#18212F]">Current Manager</p>
                <p className="text-[12px] text-[#687385] truncate">{initialData.manager.email}</p>
              </div>
              <label className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#C44545] cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={removeManager}
                  onChange={(e) => setRemoveManager(e.target.checked)}
                />
                <span>Remove manager</span>
              </label>
            </div>
          )}

          <div className="pt-2 flex items-center justify-end gap-2 border-t border-[#E5E8EC]">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-[13px] font-medium text-[#18212F] bg-[#FFFFFF] hover:bg-[#F6F7F8] border border-[#E5E8EC] rounded-[7px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 text-[13px] font-medium text-[#FFFFFF] bg-[#244C68] hover:bg-[#193B52] disabled:opacity-60 rounded-[7px]"
            >
              {isSubmitting ? 'Saving...' : initialData ? 'Save Changes' : 'Create Department'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
