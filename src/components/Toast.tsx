'use client';

import { useEffect } from 'react';
import { cn } from '@/lib/utils';

interface ToastProps {
  message: string;
  type?: 'success' | 'error';
  onClose: () => void;
}

export function Toast({ message, type = 'success', onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={cn(
      "fixed bottom-6 right-6 z-50 px-4 py-3 rounded-lg shadow-lg transform transition-all duration-300 translate-y-0 opacity-100",
      "border",
      type === 'success' ? "bg-[var(--color-success)] text-white border-transparent" : "bg-[var(--color-error)] text-white border-transparent",
      "font-medium text-sm"
    )}>
      {message}
    </div>
  );
}