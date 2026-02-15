'use client';

import { cn } from '@/lib/utils';

interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  quantity: number;
  unitCost: number;
  purchaseDate: string;
  category: string;
  daysInStock: number;
  bucket: string;
  carryingCost: number;
  isDeadStock: boolean;
}

interface InventoryTableProps {
  items: InventoryItem[];
  onDelete: (id: string) => void;
  deletingId: string | null;
}

export function InventoryTable({ items, onDelete, deletingId }: InventoryTableProps) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 border border-dashed border-[var(--border-default)] rounded-lg">
        <div className="w-12 h-12 mb-4 text-[var(--text-tertiary)]">
          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
        </div>
        <p className="text-[var(--text-secondary)] text-sm font-medium mb-2">No inventory items found</p>
        <p className="text-[var(--text-tertiary)] text-xs">Add your first purchase order to begin tracking</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-[var(--border-default)]">
            <th className="py-3 px-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">SKU</th>
            <th className="py-3 px-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Product</th>
            <th className="py-3 px-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Category</th>
            <th className="py-3 px-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider text-right">Qty</th>
            <th className="py-3 px-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider text-right">Unit Cost</th>
            <th className="py-3 px-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Purchased</th>
            <th className="py-3 px-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider text-center">Age</th>
            <th className="py-3 px-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Status</th>
            <th className="py-3 px-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider text-right">Carrying Cost</th>
            <th className="py-3 px-4 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--border-default)]">
          {items.map((item) => (
            <tr 
              key={item.id} 
              className={cn(
                "interactive hover:bg-[var(--bg-hover)]",
                deletingId === item.id && "opacity-0 transform scale-95",
                item.isDeadStock && "bg-[var(--color-error)]/5"
              )}
            >
              <td className="py-3 px-4 text-sm font-mono text-[var(--text-primary)]">{item.sku}</td>
              <td className="py-3 px-4 text-sm font-medium text-[var(--text-primary)]">{item.name}</td>
              <td className="py-3 px-4 text-sm text-[var(--text-secondary)]">{item.category}</td>
              <td className="py-3 px-4 text-sm text-[var(--text-primary)] text-right tabular-nums">{item.quantity}</td>
              <td className="py-3 px-4 text-sm text-[var(--text-primary)] text-right tabular-nums">${item.unitCost.toFixed(2)}</td>
              <td className="py-3 px-4 text-sm text-[var(--text-secondary)] tabular-nums">{item.purchaseDate}</td>
              <td className="py-3 px-4 text-sm text-center tabular-nums">
                <span className={cn(
                  "inline-flex items-center px-2 py-1 rounded text-xs font-medium",
                  item.daysInStock > 180 ? "bg-[var(--color-error)]/10 text-[var(--color-error)]" :
                  item.daysInStock > 90 ? "bg-[var(--color-warning)]/10 text-[var(--color-warning)]" :
                  "bg-[var(--color-success)]/10 text-[var(--color-success)]"
                )}>
                  {item.daysInStock}d
                </span>
              </td>
              <td className="py-3 px-4 text-sm">
                <span className={cn(
                  "inline-flex items-center px-2 py-1 rounded text-xs font-medium border",
                  item.bucket === '0-30 days' && "border-[var(--color-success)] text-[var(--color-success)]",
                  item.bucket === '31-60 days' && "border-blue-500 text-blue-500",
                  item.bucket === '61-90 days' && "border-[var(--color-warning)] text-[var(--color-warning)]",
                  item.bucket === '90+ days' && "border-orange-500 text-orange-500",
                  item.isDeadStock && "border-[var(--color-error)] text-[var(--color-error)] bg-[var(--color-error)]/5"
                )}>
                  {item.isDeadStock ? 'Dead Stock' : item.bucket}
                </span>
              </td>
              <td className="py-3 px-4 text-sm text-[var(--text-primary)] text-right tabular-nums font-medium">
                ${item.carryingCost.toFixed(2)}
              </td>
              <td className="py-3 px-4 text-right">
                <button
                  onClick={() => onDelete(item.id)}
                  className="interactive text-[var(--text-tertiary)] hover:text-[var(--color-error)] p-1 rounded"
                  aria-label="Delete item"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}