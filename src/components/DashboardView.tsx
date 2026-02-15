'use client';

import { useMemo } from 'react';
import { cn } from '@/lib/utils';

interface Item {
  id: string;
  quantity: number;
  unitCost: number;
  daysInStock: number;
  isDeadStock: boolean;
  carryingCost: number;
}

interface DashboardViewProps {
  items: Item[];
}

export function DashboardView({ items }: DashboardViewProps) {
  const stats = useMemo(() => {
    const totalValue = items.reduce((sum, item) => sum + (item.quantity * item.unitCost), 0);
    const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);
    const deadStockCount = items.filter(i => i.isDeadStock).length;
    const deadStockValue = items.filter(i => i.isDeadStock).reduce((sum, item) => sum + (item.quantity * item.unitCost), 0);
    const avgDays = items.length > 0 ? Math.round(items.reduce((sum, item) => sum + item.daysInStock, 0) / items.length) : 0;
    const totalCarryingCost = items.reduce((sum, item) => sum + item.carryingCost, 0);
    
    const buckets = {
      '0-30': items.filter(i => i.daysInStock <= 30).reduce((sum, i) => sum + i.quantity, 0),
      '31-60': items.filter(i => i.daysInStock > 30 && i.daysInStock <= 60).reduce((sum, i) => sum + i.quantity, 0),
      '61-90': items.filter(i => i.daysInStock > 60 && i.daysInStock <= 90).reduce((sum, i) => sum + i.quantity, 0),
      '90+': items.filter(i => i.daysInStock > 90 && !i.isDeadStock).reduce((sum, i) => sum + i.quantity, 0),
      '180+': items.filter(i => i.isDeadStock).reduce((sum, i) => sum + i.quantity, 0),
    };

    return { totalValue, totalUnits, deadStockCount, deadStockValue, avgDays, totalCarryingCost, buckets };
  }, [items]);

  const maxBucket = Math.max(...Object.values(stats.buckets), 1);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[var(--bg-raised)] border border-[var(--border-default)] rounded-lg p-4">
          <p className="text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider mb-1">Total Inventory Value</p>
          <p className="text-2xl font-bold text-[var(--text-primary)] tabular-nums">${stats.totalValue.toLocaleString()}</p>
        </div>
        <div className="bg-[var(--bg-raised)] border border-[var(--border-default)] rounded-lg p-4">
          <p className="text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider mb-1">Total Units</p>
          <p className="text-2xl font-bold text-[var(--text-primary)] tabular-nums">{stats.totalUnits.toLocaleString()}</p>
        </div>
        <div className="bg-[var(--bg-raised)] border border-[var(--border-default)] rounded-lg p-4">
          <p className="text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider mb-1">Avg Days in Stock</p>
          <p className="text-2xl font-bold text-[var(--text-primary)] tabular-nums">{stats.avgDays}</p>
        </div>
        <div className="bg-[var(--bg-raised)] border border-[var(--border-default)] rounded-lg p-4">
          <p className="text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider mb-1">Monthly Carrying Cost</p>
          <p className="text-2xl font-bold text-[var(--text-primary)] tabular-nums">${(stats.totalCarryingCost / 12).toFixed(0)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[var(--bg-raised)] border border-[var(--border-default)] rounded-lg p-6">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-6">Inventory Aging Distribution</h3>
          <div className="space-y-4">
            {[
              { label: '0-30 days (Fresh)', value: stats.buckets['0-30'], color: 'bg-[var(--color-success)]' },
              { label: '31-60 days (Aging)', value: stats.buckets['31-60'], color: 'bg-blue-500' },
              { label: '61-90 days (Mature)', value: stats.buckets['61-90'], color: 'bg-[var(--color-warning)]' },
              { label: '90-180 days (Old)', value: stats.buckets['90+'], color: 'bg-orange-500' },
              { label: '180+ days (Dead Stock)', value: stats.buckets['180+'], color: 'bg-[var(--color-error)]' },
            ].map((bucket) => (
              <div key={bucket.label} className="flex items-center gap-4">
                <div className="w-32 text-xs text-[var(--text-secondary)]">{bucket.label}</div>
                <div className="flex-1 h-8 bg-[var(--bg-base)] rounded-md overflow-hidden">
                  <div 
                    className={cn("h-full transition-all duration-500", bucket.color)}
                    style={{ width: `${(bucket.value / maxBucket) * 100}%` }}
                  />
                </div>
                <div className="w-12 text-right text-sm font-medium text-[var(--text-primary)] tabular-nums">{bucket.value}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[var(--bg-raised)] border border-[var(--border-default)] rounded-lg p-6">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4">Dead Stock Alert</h3>
          {stats.deadStockCount > 0 ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-[var(--color-error)]/10 rounded-lg border border-[var(--color-error)]/20">
                <div className="w-8 h-8 rounded-full bg-[var(--color-error)]/20 flex items-center justify-center text-[var(--color-error)]">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-medium text-[var(--text-primary)]">{stats.deadStockCount} items need liquidation</p>
                  <p className="text-xs text-[var(--text-secondary)]">${stats.deadStockValue.toFixed(2)} tied up in obsolete inventory</p>
                </div>
              </div>
              <button className="w-full interactive bg-[var(--color-error)] text-white text-sm font-medium py-2 rounded-md hover:opacity-90">
                View Liquidation List
              </button>
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-[var(--color-success)]/10 flex items-center justify-center text-[var(--color-success)]">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-sm font-medium text-[var(--text-primary)]">No dead stock detected</p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">All inventory under 180 days</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}