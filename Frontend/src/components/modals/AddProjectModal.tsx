import { useState, useEffect, type FormEvent } from 'react';
import {
  X,
  Building,
  Home,
  User,
  MapPin,
  Sparkles,
  Calendar,
  Banknote,
  FileText,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { tenantApi, type ProjectPayload, type CustomerPayload } from '@/services/tenantApi';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AddProjectModal({ isOpen, onClose, onSuccess }: Props) {
  const { tenantSlug, tenantToken } = useAuth();

  const [projectType, setProjectType] = useState<'Internal Project' | 'Client Project'>('Client Project');
  const [name, setName] = useState('');
  const [about, setAbout] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [status, setStatus] = useState('Planning');
  const [budget, setBudget] = useState('');
  const [pricePerSqFt, setPricePerSqFt] = useState('');
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState('');
  const [address, setAddress] = useState('');
  const [amenities, setAmenities] = useState('');

  const [customers, setCustomers] = useState<CustomerPayload[]>([]);
  const [loadingCustomers, setLoadingCustomers] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && tenantSlug && tenantToken) {
      loadCustomers();
    }
  }, [isOpen, tenantSlug, tenantToken]);

  async function loadCustomers() {
    setLoadingCustomers(true);
    try {
      const list = await tenantApi.listCustomers(tenantSlug ?? undefined, tenantToken ?? undefined);
      setCustomers(list);
    } catch {
      // ignore
    } finally {
      setLoadingCustomers(false);
    }
  }

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) return setError('Project name is required');
    if (!about.trim()) return setError('About is required');
    if (projectType === 'Client Project' && !customerId) {
      return setError('Please select a customer for this client project');
    }
    if (!startDate) return setError('Expected start date is required');
    if (!address.trim()) return setError('Project address is required');

    setLoading(true);
    try {
      const payload: ProjectPayload = {
        projectType,
        name: name.trim(),
        about: about.trim(),
        customerId: projectType === 'Client Project' ? customerId : undefined,
        status,
        budget: budget ? Number(budget) : undefined,
        pricePerSqFt: pricePerSqFt ? Number(pricePerSqFt) : undefined,
        startDate,
        endDate: endDate || undefined,
        address: address.trim(),
        amenities: amenities.trim() || undefined
      };

      await tenantApi.createProject(tenantSlug ?? undefined, tenantToken ?? undefined, payload);
      toast.success(`Project "${name}" added to company database!`);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to add project');
      toast.error('Failed to add project');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#111214] border border-[#232529] rounded-2xl w-full max-w-xl max-h-[92vh] overflow-y-auto shadow-2xl text-slate-100 flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#232529] flex items-center justify-between sticky top-0 bg-[#111214]/95 backdrop-blur-md z-10">
          <h2 className="text-lg font-bold text-white tracking-tight">Add Project</h2>
          <button
            onClick={onClose}
            disabled={loading}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 flex-1 text-xs">
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-start gap-2 text-red-400">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* PROJECT TYPE * */}
          <div>
            <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1.5">
              PROJECT TYPE *
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setProjectType('Internal Project')}
                className={`py-2.5 px-4 rounded-xl border flex items-center justify-center gap-2 font-semibold text-xs transition cursor-pointer ${
                  projectType === 'Internal Project'
                    ? 'border-[#FF5722] bg-[#FF5722]/10 text-white shadow-sm'
                    : 'border-[#2a2d32] bg-[#181a1d] text-slate-400 hover:text-white'
                }`}
              >
                <Building className="w-4 h-4" />
                <span>Internal Project</span>
              </button>

              <button
                type="button"
                onClick={() => setProjectType('Client Project')}
                className={`py-2.5 px-4 rounded-xl border flex items-center justify-center gap-2 font-semibold text-xs transition cursor-pointer ${
                  projectType === 'Client Project'
                    ? 'border-[#FF5722] bg-[#FF5722]/10 text-white shadow-sm'
                    : 'border-[#2a2d32] bg-[#181a1d] text-slate-400 hover:text-white'
                }`}
              >
                <Home className="w-4 h-4 text-orange-400" />
                <span>Client Project</span>
              </button>
            </div>
          </div>

          {/* PROJECT NAME * */}
          <div>
            <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">PROJECT NAME *</label>
            <div className="relative">
              <Building className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Project Name"
                required
                className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl pl-10 pr-3 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#FF5722] transition"
              />
            </div>
          </div>

          {/* ABOUT * */}
          <div>
            <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">ABOUT *</label>
            <div className="relative">
              <FileText className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <textarea
                value={about}
                onChange={(e) => setAbout(e.target.value)}
                placeholder="About..."
                required
                rows={3}
                className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl pl-10 pr-3 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#FF5722] transition resize-none"
              />
            </div>
          </div>

          {/* SELECT CUSTOMER * (Only for Client Project) */}
          {projectType === 'Client Project' && (
            <div>
              <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">SELECT CUSTOMER *</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <select
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  required
                  className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl pl-10 pr-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#FF5722] transition cursor-pointer"
                >
                  <option value="">Select a customer</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.phone})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Status, Budget, Price per sq ft Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">STATUS *</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#FF5722] transition cursor-pointer"
              >
                <option value="Planning">Planning</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="On Hold">On Hold</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">
                EXPECTED BUDGET (₹)
              </label>
              <div className="relative">
                <Banknote className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="number"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="0"
                  className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl pl-8 pr-3 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#FF5722] transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">
                PRICE PER SQ FT (₹)
              </label>
              <input
                type="number"
                value={pricePerSqFt}
                onChange={(e) => setPricePerSqFt(e.target.value)}
                placeholder="e.g., 4500"
                className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl px-3 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#FF5722] transition"
              />
            </div>
          </div>

          {/* Dates Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">
                EXPECTED START DATE *
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                  className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl px-3 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#FF5722] transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">
                EXPECTED END DATE *
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl px-3 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#FF5722] transition"
                />
              </div>
            </div>
          </div>

          {/* PROJECT ADDRESS * */}
          <div>
            <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">PROJECT ADDRESS *</label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Address"
                required
                className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl pl-10 pr-3 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#FF5722] transition"
              />
            </div>
          </div>

          {/* AMENITIES */}
          <div>
            <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">AMENITIES</label>
            <div className="relative">
              <Sparkles className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={amenities}
                onChange={(e) => setAmenities(e.target.value)}
                placeholder="Enter amenities (comma separated)"
                className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl pl-10 pr-3 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#FF5722] transition"
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-[#232529] flex items-center justify-end gap-3 sticky bottom-0 bg-[#111214]/95 backdrop-blur-md">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-5 py-2.5 rounded-xl border border-[#2a2d32] text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-xl bg-[#FF5722] hover:bg-[#F4511E] text-white text-xs font-bold transition flex items-center gap-1.5 shadow-lg shadow-orange-500/20 cursor-pointer disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Preview Project</span>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
