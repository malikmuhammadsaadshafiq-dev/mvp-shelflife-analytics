'use client';

import { useState, useEffect, useMemo } from 'react';
import { InventoryTable } from '@/components/InventoryTable';
import { DashboardView } from '@/components/DashboardView';
import { SettingsView } from '@/components/SettingsView';
import { Toast } from '@/components/Toast';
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

const initialItems: Omit<InventoryItem, 'daysInStock' | 'bucket' | 'carryingCost' | 'isDeadStock'>[] = [
  { id: '1', sku: 'WBH-2024-001', name: 'Wireless Bluetooth Headphones', quantity: 45, unitCost: 24.50, purchaseDate: '2024-10-15', category: 'Electronics' },
  { id: '2', sku: 'OCT-BLK-001', name: 'Organic Cotton T-Shirts Black', quantity: 120, unitCost: 8.25, purchaseDate: '2024-09-20', category: 'Apparel' },
  { id: '3', sku: 'SS-WB-032', name: 'Stainless Steel Water Bottle 32oz', quantity: 30, unitCost: 12.00, purchaseDate: '2024-08-10', category: 'Home' },
  { id: '4', sku: 'USB-6FT-001', name: 'USB-C Charging Cables 6ft', quantity: 200, unitCost: 3.75, purchaseDate: '2024-11-01', category: 'Electronics' },
  { id: '5', sku: 'LCB-TAN-001', name: 'Leather Crossbody Bag Tan', quantity: 15, unitCost: 35.00, purchaseDate: '2024-06-15', category: 'Accessories' },
  { id: '6', sku: 'CM-SET-001', name: 'Ceramic Coffee Mug Set 4pc', quantity: 60, unitCost: 15.00, purchaseDate: '2024-07-22', category: 'Home' },
  { id: '7', sku: 'YM-NS-001', name: 'Yoga Mat Non-slip', quantity: 25, unitCost: 18.50, purchaseDate: '2024-05-30', category: 'Fitness' },
  { id: '8', sku: 'LED-DL-001', name: 'LED Desk Lamp', quantity: 40, unitCost: 22.00, purchaseDate: '2024-10-05', category: 'Electronics' },
  { id: '9', sku: 'BC-BRD-001', name: 'Bamboo Cutting Board', quantity: 80, unitCost: 9.50, purchaseDate: '2024-09-12', category: 'Kitchen' },
  { id: '10', sku: 'WM-LOG-001', name: 'Wireless Mouse Logitech', quantity: 55, unitCost: 16.75, purchaseDate: '2024-08-28', category: 'Electronics' },
  { id: '11', sku: 'PS-ADJ-001', name: 'Phone Stand Adjustable', quantity: 150, unitCost: 4.25, purchaseDate: '2024-11-10', category: 'Accessories' },
  { id: '12', sku: 'LN-THR-001', name: 'Linen Throw Pillow Cover', quantity: 40, unitCost: 11.00, purchaseDate: '2024-04-15', category: 'Home' },
  { id: '13', sku: 'PBS-JBL-001', name: 'Portable Bluetooth Speaker', quantity: 20, unitCost: 45.00, purchaseDate: '2024-03-20', category: 'Electronics' },
  { id: '14', sku: 'RPB-SET-001', name: 'Reusable Produce Bags Set 5', quantity: 100, unitCost: 6.50, purchaseDate: '2024-10-25', category: 'Eco' },
  { id: '15', sku: 'GF-STOR-001', name: 'Glass Food Storage Containers', quantity: 35, unitCost: 28.00, purchaseDate: '2024-07-08', category: 'Kitchen' },
];

function calculateInventoryMetrics(item: typeof initialItems[0]): InventoryItem {
  const daysInStock = Math.floor((new Date().getTime() - new Date(item.purchaseDate).getTime()) / (1000 * 60 * 60 * 24));
  let bucket = '0-30 days';
  if (daysInStock > 30) bucket = '31-60 days';
  if (daysInStock > 60) bucket = '61-90 days';
  if (daysInStock > 90) bucket = '90+ days';
  const isDeadStock = daysInStock > 180;
  const carryingCost = (item.unitCost * 0.25 / 365) * daysInStock * item.quantity;
  return { ...item, daysInStock, bucket, carryingCost, isDeadStock };
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<'inventory' | 'dashboard' | 'settings'>('inventory');
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('date-desc');
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error'} | null>(null);
  const [darkMode, setDarkMode] = useState(false);
  const [userName, setUserName] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    sku: '',
    name: '',
    category: '',
    quantity: '',
    unitCost: '',
    purchaseDate: ''
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const saved = localStorage.getItem('shelflife-items');
    const savedDark = localStorage.getItem('shelflife-dark');
    const savedName = localStorage.getItem('shelflife-name');
    
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setItems(parsed.map(calculateInventoryMetrics));
      } catch {
        setItems(initialItems.map(calculateInventoryMetrics));
      }
    } else {
      setItems(initialItems.map(calculateInventoryMetrics));
    }
    
    if (savedDark) {
      setDarkMode(JSON.parse(savedDark));
    }
    if (savedName) setUserName(savedName);
    
    setTimeout(() => setLoading(false), 800);
  }, []);

  useEffect(() => {
    if (items.length > 0) {
      localStorage.setItem('shelflife-items', JSON.stringify(items.map(({daysInStock, bucket, carryingCost, isDeadStock, ...rest}) => rest)));
    }
  }, [items]);

  useEffect(() => {
    localStorage.setItem('shelflife-dark', JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('shelflife-name', userName);
  }, [userName]);

  const filteredItems = useMemo(() => {
    let filtered = items.filter(item => 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.sku.toLowerCase().includes(searchQuery.toLowerCase())
    );
    
    switch (sortBy) {
      case 'date-desc':
        filtered.sort((a, b) => new Date(b.purchaseDate).getTime() - new Date(a.purchaseDate).getTime());
        break;
      case 'date-asc':
        filtered.sort((a, b) => new Date(a.purchaseDate).getTime() - new Date(b.purchaseDate).getTime());
        break;
      case 'value-desc':
        filtered.sort((a, b) => (b.quantity * b.unitCost) - (a.quantity * a.unitCost));
        break;
      case 'value-asc':
        filtered.sort((a, b) => (a.quantity * a.unitCost) - (b.quantity * b.unitCost));
        break;
      case 'age-desc':
        filtered.sort((a, b) => b.daysInStock - a.daysInStock);
        break;
    }
    return filtered;
  }, [items, searchQuery, sortBy]);

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.sku.trim()) errors.sku = 'SKU is required';
    if (!formData.name.trim()) errors.name = 'Product name is required';
    if (!formData.category.trim()) errors.category = 'Category is required';
    if (!formData.quantity || parseInt(formData.quantity) <= 0) errors.quantity = 'Valid quantity required';
    if (!formData.unitCost || parseFloat(formData.unitCost) <= 0) errors.unitCost = 'Valid cost required';
    if (!formData.purchaseDate) errors.purchaseDate = 'Purchase date is required';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    const newItem = {
      id: Date.now().toString(),
      sku: formData.sku,
      name: formData.name,
      category: formData.category,
      quantity: parseInt(formData.quantity),
      unitCost: parseFloat(formData.unitCost),
      purchaseDate: formData.purchaseDate
    };
    
    setItems(prev => [...prev, calculateInventoryMetrics(newItem)]);
    setFormData({ sku: '', name: '', category: '', quantity: '', unitCost: '', purchaseDate: '' });
    setShowAddModal(false);
    setToast({ message: 'Inventory item added successfully', type: 'success' });
  };

  const handleDeleteItem = (id: string) => {
    setDeletingId(id);
    setTimeout(() => {
      setItems(prev => prev.filter(i => i.id !== id));
      setDeletingId(null);
      setToast({ message: 'Item removed from inventory', type: 'success' });
    }, 300);
  };

  const handleExport = () => {
    const data = JSON.stringify(items, null, 2);
    navigator.clipboard.writeText(data);
    setToast({ message: 'Inventory data copied to clipboard', type: 'success' });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg-base)] p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="h-12 w-48 skeleton rounded" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 skeleton rounded-lg" />
            ))}
          </div>
          <div className="h-96 skeleton rounded-lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-base)]">
      <nav className="sticky top-0 z-40 bg-[var(--bg-base)] border-b border-[var(--border-default)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-12">
            <div className="flex items-center gap-8">
              <h1 className="font-serif text-xl font-bold text-[var(--text-primary)]">ShelfLife</h1>
              <div className="hidden sm:flex items-center gap-1">
                {(['inventory', 'dashboard', 'settings'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={cn(
                      "interactive px-3 py-1.5 rounded-md text-sm font-medium capitalize",
                      activeTab === tab 
                        ? "bg-[var(--accent)]/10 text-[var(--accent)]" 
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                    )}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-3">
              {userName && (
                <span className="hidden sm:block text-sm text-[var(--text-secondary)]">{userName}</span>
              )}
              <button
                onClick={() => setShowAddModal(true)}
                className="interactive bg-[var(--accent)] text-[var(--bg-base)] px-4 py-1.5 rounded-md text-sm font-medium hover:opacity-90"
              >
                Add Item
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'inventory' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
              <div className="flex gap-3 w-full sm:w-auto">
                <input
                  type="text"
                  placeholder="Search SKU or product name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full sm:w-64 h-9 px-3 rounded-md border border-[var(--border-default)] bg-[var(--bg-base)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--accent)] focus:outline-none"
                />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="h-9 px-3 rounded-md border border-[var(--border-default)] bg-[var(--bg-base)] text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                >
                  <option value="date-desc">Newest First</option>
                  <option value="date-asc">Oldest First</option>
                  <option value="value-desc">Highest Value</option>
                  <option value="value-asc">Lowest Value</option>
                  <option value="age-desc">Oldest Stock</option>
                </select>
              </div>
              <div className="text-sm text-[var(--text-secondary)]">
                {filteredItems.length} items
              </div>
            </div>
            <div className="bg-[var(--bg-raised)] border border-[var(--border-default)] rounded-lg overflow-hidden">
              <InventoryTable items={filteredItems} onDelete={handleDeleteItem} deletingId={deletingId} />
            </div>
          </div>
        )}

        {activeTab === 'dashboard' && (
          <DashboardView items={items} />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode(!darkMode)}
            userName={userName}
            setUserName={setUserName}
            onExport={handleExport}
            items={items}
          />
        )}
      </main>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-[var(--bg-base)] border border-[var(--border-default)] rounded-lg w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-[var(--border-default)]">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">Add Inventory Item</h2>
            </div>
            <form onSubmit={handleAddItem} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider mb-1.5">SKU *</label>
                  <input
                    type="text"
                    value={formData.sku}
                    onChange={(e) => setFormData({...formData, sku: e.target.value})}
                    placeholder="e.g., SKU-001"
                    className={cn(
                      "w-full h-9 px-3 rounded-md border bg-[var(--bg-base)] text-sm focus:outline-none",
                      formErrors.sku ? "border-[var(--color-error)]" : "border-[var(--border-default)] focus:border-[var(--accent)]"
                    )}
                  />
                  {formErrors.sku && <p className="mt-1 text-xs text-[var(--color-error)]">{formErrors.sku}</p>}
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider mb-1.5">Category *</label>
                  <input
                    type="text"
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    placeholder="e.g., Electronics"
                    className={cn(
                      "w-full h-9 px-3 rounded-md border bg-[var(--bg-base)] text-sm focus:outline-none",
                      formErrors.category ? "border-[var(--color-error)]" : "border-[var(--border-default)] focus:border-[var(--accent)]"
                    )}
                  />
                  {formErrors.category && <p className="mt-1 text-xs text-[var(--color-error)]">{formErrors.category}</p>}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider mb-1.5">Product Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="e.g., Wireless Bluetooth Headphones"
                  className={cn(
                    "w-full h-9 px-3 rounded-md border bg-[var(--bg-base)] text-sm focus:outline-none",
                    formErrors.name ? "border-[var(--color-error)]" : "border-[var(--border-default)] focus:border-[var(--accent)]"
                  )}
                />
                {formErrors.name && <p className="mt-1 text-xs text-[var(--color-error)]">{formErrors.name}</p>}
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider mb-1.5">Quantity *</label>
                  <input
                    type="number"
                    value={formData.quantity}
                    onChange={(e) => setFormData({...formData, quantity: e.target.value})}
                    placeholder="e.g., 50"
                    className={cn(
                      "w-full h-9 px-3 rounded-md border bg-[var(--bg-base)] text-sm focus:outline-none",
                      formErrors.quantity ? "border-[var(--color-error)]" : "border-[var(--border-default)] focus:border-[var(--accent)]"
                    )}
                  />
                  {formErrors.quantity && <p className="mt-1 text-xs text-[var(--color-error)]">{formErrors.quantity}</p>}
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider mb-1.5">Unit Cost *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.unitCost}
                    onChange={(e) => setFormData({...formData, unitCost: e.target.value})}
                    placeholder="e.g., 24.99"
                    className={cn(
                      "w-full h-9 px-3 rounded-md border bg-[var(--bg-base)] text-sm focus:outline-none",
                      formErrors.unitCost ? "border-[var(--color-error)]" : "border-[var(--border-default)] focus:border-[var(--accent)]"
                    )}
                  />
                  {formErrors.unitCost && <p className="mt-1 text-xs text-[var(--color-error)]">{formErrors.unitCost}</p>}
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider mb-1.5">Purchase Date *</label>
                  <input
                    type="date"
                    value={formData.purchaseDate}
                    onChange={(e) => setFormData({...formData, purchaseDate: e.target.value})}
                    className={cn(
                      "w-full h-9 px-3 rounded-md border bg-[var(--bg-base)] text-sm focus:outline-none",
                      formErrors.purchaseDate ? "border-[var(--color-error)]" : "border-[var(--border-default)] focus:border-[var(--accent)]"
                    )}
                  />
                  {formErrors.purchaseDate && <p className="mt-1 text-xs text-[var(--color-error)]">{formErrors.purchaseDate}</p>}
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-[var(--border-default)]">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="interactive px-4 py-2 rounded-md text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="interactive bg-[var(--accent)] text-[var(--bg-base)] px-4 py-2 rounded-md text-sm font-medium hover:opacity-90"
                >
                  Add Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => setToast(null)} 
        />
      )}
    </div>
  );
}