import { useState, type FormEvent } from 'react';
import { X, Package, Scale, AlertTriangle, FileText, Loader2, AlertCircle } from 'lucide-react';
import { tenantApi, type ItemPayload } from '@/services/tenantApi';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const STOCK_UNITS = [
  'Unit',
  'Bags',
  'MT',
  'Nos',
  'CFT',
  'Cum',
  'Litres',
  'Sqft',
  'Kg',
  'Bundles'
];

export function AddItemModal({ isOpen, onClose, onSuccess }: Props) {
  const { tenantSlug, tenantToken } = useAuth();

  const [name, setName] = useState('');
  const [stockUnit, setStockUnit] = useState('Unit');
  const [reorderLevel, setReorderLevel] = useState('0');
  const [description, setDescription] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) return setError('Item name is required');
    if (!stockUnit) return setError('Stock unit is required');

    setLoading(true);
    try {
      const payload: ItemPayload = {
        name: name.trim(),
        stockUnit,
        reorderLevel: parseInt(reorderLevel, 10) || 0,
        description: description.trim() || undefined
      };

      await tenantApi.createItem(tenantSlug ?? undefined, tenantToken ?? undefined, payload);
      toast.success(`Item "${name}" created in company database!`);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to add item');
      toast.error('Failed to add item');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#111214] border border-[#232529] rounded-2xl w-full max-w-md shadow-2xl text-slate-100 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#232529] flex items-center justify-between">
          <h2 className="text-lg font-bold text-white tracking-tight">Add Item</h2>
          <button
            onClick={onClose}
            disabled={loading}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-start gap-2 text-red-400">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* ITEM NAME * */}
          <div>
            <label className="block text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-1.5">
              ITEM NAME *
            </label>
            <div className="relative">
              <Package className="w-4 h-4 text-orange-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Name"
                disabled={loading}
                className="w-full bg-[#18191c] border border-[#2a2c30] rounded-xl pl-10 pr-3 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-orange-500 transition"
              />
            </div>
          </div>

          {/* STOCK UNIT & REORDER LEVEL */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-1.5">
                STOCK UNIT *
              </label>
              <div className="relative">
                <Scale className="w-4 h-4 text-orange-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={stockUnit}
                  onChange={(e) => setStockUnit(e.target.value)}
                  disabled={loading}
                  className="w-full bg-[#18191c] border border-[#2a2c30] rounded-xl pl-10 pr-3 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-orange-500 transition cursor-pointer"
                >
                  {STOCK_UNITS.map((unit) => (
                    <option key={unit} value={unit}>
                      {unit}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-1.5">
                REORDER LEVEL *
              </label>
              <div className="relative">
                <AlertTriangle className="w-4 h-4 text-orange-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="number"
                  min="0"
                  value={reorderLevel}
                  onChange={(e) => setReorderLevel(e.target.value)}
                  placeholder="0"
                  disabled={loading}
                  className="w-full bg-[#18191c] border border-[#2a2c30] rounded-xl pl-10 pr-3 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-orange-500 transition"
                />
              </div>
            </div>
          </div>

          {/* DESCRIPTION */}
          <div>
            <label className="block text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-1.5">
              DESCRIPTION
            </label>
            <div className="relative">
              <FileText className="w-4 h-4 text-orange-500 absolute left-3.5 top-3.5" />
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                placeholder="Details..."
                disabled={loading}
                className="w-full bg-[#18191c] border border-[#2a2c30] rounded-xl pl-10 pr-3 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-orange-500 transition resize-none"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="pt-3 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 py-3 px-4 bg-[#1c1d22] hover:bg-[#25272c] text-slate-300 font-semibold rounded-xl transition cursor-pointer text-center text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 px-4 bg-[#FF5722] hover:bg-[#F4511E] text-white font-semibold rounded-xl shadow-lg shadow-orange-600/30 flex items-center justify-center gap-2 transition cursor-pointer text-sm"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Add</span>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
