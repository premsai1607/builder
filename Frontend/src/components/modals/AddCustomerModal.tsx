import { useState, type FormEvent } from 'react';
import { X, User, Mail, Phone, MapPin, Building, Share2, FileText, Loader2, AlertCircle } from 'lucide-react';
import { tenantApi, type CustomerPayload } from '@/services/tenantApi';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AddCustomerModal({ isOpen, onClose, onSuccess }: Props) {
  const { tenantSlug, tenantToken } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [referredBy, setReferredBy] = useState('');
  const [referredPhone, setReferredPhone] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) return setError('Name is required');
    if (!email.trim()) return setError('Email is required');
    if (!mobileNumber.trim()) return setError('Mobile number is required');
    if (!address.trim()) return setError('Address is required');
    if (!city.trim()) return setError('City is required');
    if (!referredBy.trim()) return setError('Referred By is required');
    if (!referredPhone.trim()) return setError('Referred Phone is required');

    setLoading(true);
    try {
      const payload: CustomerPayload = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: mobileNumber.trim(),
        address: address.trim(),
        city: city.trim(),
        referredBy: referredBy.trim(),
        referredPhone: referredPhone.trim(),
        additionalNotes: additionalNotes.trim()
      };

      await tenantApi.createCustomer(tenantSlug ?? undefined, tenantToken ?? undefined, payload);
      toast.success(`Customer "${name}" added to company database!`);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to add customer');
      toast.error('Failed to add customer');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#111214] border border-[#232529] rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl text-slate-100 flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#232529] flex items-center justify-between sticky top-0 bg-[#111214]/95 backdrop-blur-md z-10">
          <h2 className="text-lg font-bold text-white tracking-tight">Add Customers</h2>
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

          {/* NAME * */}
          <div>
            <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">NAME *</label>
            <div className="relative">
              <User className="w-4 h-4 text-orange-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter Name"
                required
                className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl pl-10 pr-3 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#FF5722] transition"
              />
            </div>
          </div>

          {/* EMAIL * */}
          <div>
            <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">EMAIL *</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-orange-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter Email"
                required
                className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl pl-10 pr-3 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#FF5722] transition"
              />
            </div>
          </div>

          {/* MOBILE NUMBER * */}
          <div>
            <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">MOBILE NUMBER *</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-orange-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                placeholder="Enter Phone number"
                required
                className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl pl-10 pr-3 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#FF5722] transition"
              />
            </div>
          </div>

          {/* ADRESS * */}
          <div>
            <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">ADRESS *</label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-orange-500 absolute left-3.5 top-3.5" />
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Enter Full adress"
                required
                rows={2}
                className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl pl-10 pr-3 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#FF5722] transition resize-none"
              />
            </div>
          </div>

          {/* CITY * */}
          <div>
            <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">CITY *</label>
            <div className="relative">
              <Building className="w-4 h-4 text-orange-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Enter City, Street Layout"
                required
                className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl pl-10 pr-3 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#FF5722] transition"
              />
            </div>
          </div>

          {/* REFERRED BY * */}
          <div>
            <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">REFERRED BY *</label>
            <div className="relative">
              <User className="w-4 h-4 text-orange-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={referredBy}
                onChange={(e) => setReferredBy(e.target.value)}
                placeholder="Person Name"
                required
                className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl pl-10 pr-3 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#FF5722] transition"
              />
            </div>
          </div>

          {/* REFERRED PHONE * */}
          <div>
            <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">REFERRED PHONE *</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-orange-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={referredPhone}
                onChange={(e) => setReferredPhone(e.target.value)}
                placeholder="Refer Mobile"
                required
                className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl pl-10 pr-3 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#FF5722] transition"
              />
            </div>
          </div>

          {/* ADDITIONAL NOTES * */}
          <div>
            <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">ADDITIONAL NOTES *</label>
            <div className="relative">
              <FileText className="w-4 h-4 text-orange-500 absolute left-3.5 top-3.5" />
              <textarea
                value={additionalNotes}
                onChange={(e) => setAdditionalNotes(e.target.value)}
                placeholder="Add any special information or details about the customer."
                rows={3}
                className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl pl-10 pr-3 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#FF5722] transition resize-none"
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
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Add</span>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
