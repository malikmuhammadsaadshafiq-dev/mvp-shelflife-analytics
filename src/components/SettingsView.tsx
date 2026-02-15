'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { askAI } from '@/lib/ai';

interface SettingsViewProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  userName: string;
  setUserName: (name: string) => void;
  onExport: () => void;
  items: any[];
}

export function SettingsView({ darkMode, onToggleDarkMode, userName, setUserName, onExport, items }: SettingsViewProps) {
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState('');

  const handleAIAnalysis = async () => {
    const deadStock = items.filter(i => i.daysInStock > 180);
    if (deadStock.length === 0) {
      setAiResult("No dead stock items found. Your inventory turnover is healthy.");
      return;
    }
    
    setAiLoading(true);
    try {
      const prompt = `Analyze these dead stock items for a small retailer and suggest liquidation strategies: ${JSON.stringify(deadStock.map(i => ({sku: i.sku, name: i.name, days: i.daysInStock, value: i.quantity * i.unitCost})))}`;
      const result = await askAI(prompt, "You are an inventory management consultant specializing in small retail operations. Provide concise, actionable advice.");
      setAiResult(result);
    } catch (error) {
      setAiResult("Unable to complete analysis. Please try again.");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="bg-[var(--bg-raised)] border border-[var(--border-default)] rounded-lg p-6">
        <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4">Appearance</h3>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-[var(--text-primary)]">Dark Mode</p>
            <p className="text-xs text-[var(--text-secondary)]">Reduce eye strain with darker colors</p>
          </div>
          <button
            onClick={onToggleDarkMode}
            className={cn(
              "relative inline-flex h-6 w-11 items-center rounded-full transition-colors",
              darkMode ? "bg-[var(--accent)]" : "bg-[var(--border-default)]"
            )}
          >
            <span
              className={cn(
                "inline-block h-4 w-4 transform rounded-full bg-white transition-transform",
                darkMode ? "translate-x-6" : "translate-x-1"
              )}
            />
          </button>
        </div>
      </div>

      <div className="bg-[var(--bg-raised)] border border-[var(--border-default)] rounded-lg p-6">
        <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4">Profile</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider mb-2">Display Name</label>
            <input
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="e.g., Sarah Chen"
              className="w-full h-9 px-3 rounded-md border border-[var(--border-default)] bg-[var(--bg-base)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--accent)] focus:outline-none transition-colors"
            />
          </div>
        </div>
      </div>

      <div className="bg-[var(--bg-raised)] border border-[var(--border-default)] rounded-lg p-6">
        <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4">Data Management</h3>
        <div className="space-y-3">
          <button
            onClick={onExport}
            className="interactive w-full flex items-center justify-center gap-2 px-4 py-2 border border-[var(--border-default)] rounded-md text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Export Inventory Data (JSON)
          </button>
        </div>
      </div>

      <div className="bg-[var(--bg-raised)] border border-[var(--border-default)] rounded-lg p-6">
        <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4">AI Analysis</h3>
        <p className="text-xs text-[var(--text-secondary)] mb-4">Get intelligent recommendations for dead stock liquidation using Kimi K2.5</p>
        <button
          onClick={handleAIAnalysis}
          disabled={aiLoading}
          className="interactive w-full flex items-center justify-center gap-2 px-4 py-2 bg-[var(--accent)] text-[var(--bg-base)] rounded-md text-sm font-medium hover:opacity-90 disabled:opacity-50"
        >
          {aiLoading ? (
            <>
              <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Analyzing...
            </>
          ) : (
            <>Get Liquidation Recommendations</>
          )}
        </button>
        {aiResult && (
          <div className="mt-4 p-4 bg-[var(--bg-base)] border border-[var(--border-default)] rounded-md text-sm text-[var(--text-primary)] whitespace-pre-wrap">
            {aiResult}
          </div>
        )}
      </div>
    </div>
  );
}