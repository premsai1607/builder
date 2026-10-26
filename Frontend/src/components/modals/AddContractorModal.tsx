import { useState, type FormEvent } from 'react';
import { X, User, Phone, Mail, CreditCard, MapPin, FileText, Loader2, AlertCircle } from 'lucide-react';
import { tenantApi, type ContractorPayload } from '@/services/tenantApi';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AddContractorModal({ isOpen, onClose, onSuccess }: Props) {
  const { tenantSlug, tenantToken } = useAuth();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [panNumber, setPanNumber] = useState('');
  const [address, setAddress] = useState('');
  const [description, setDescription] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) return setError('Name is required');
    if (!phone.trim()) return setError('Phone is required');
    if (!email.trim()) return setError('Email is required');
    if (!panNumber.trim()) return setError('PAN number is required');
    if (!address.trim()) return setError('Address is required');

    setLoading(true);
    try {
      const payload: ContractorPayload = {
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim().toLowerCase(),
        panNumber: panNumber.trim().toUpperCase(),
        address: address.trim(),
        description: description.trim() || undefined,
        status: 'Active'
      };

      await tenantApi.createContractor(tenantSlug ?? undefined, tenantToken ?? undefined, payload);
      toast.success(`Contractor "${name}" registered in company database!`);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to add contractor');
      toast.error('Failed to add contractor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#111214] border border-[#232529] rounded-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto shadow-2xl text-slate-100 flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#232529] flex items-center justify-between sticky top-0 bg-[#111214]/95 backdrop-blur-md z-10">
          <h2 className="text-lg font-bold text-white tracking-tight">Add Contractor</h2>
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
            <label className="block text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-1.5">
              NAME *
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-orange-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter Name"
                disabled={loading}
                className="w-full bg-[#18191c] border border-[#2a2c30] rounded-xl pl-10 pr-3 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-orange-500 transition"
              />
            </div>
          </div>

          {/* PHONE * */}
          <div>
            <label className="block text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-1.5">
              PHONE *
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-orange-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter Mobile Number"
                disabled={loading}
                className="w-full bg-[#18191c] border border-[#2a2c30] rounded-xl pl-10 pr-3 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-orange-500 transition"
              />
            </div>
          </div>

          {/* EMAIL * */}
          <div>
            <label className="block text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-1.5">
              EMAIL *
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-orange-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter Email"
                disabled={loading}
                className="w-full bg-[#18191c] border border-[#2a2c30] rounded-xl pl-10 pr-3 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-orange-500 transition"
              />
            </div>
          </div>

          {/* PAN NUMBER * */}
          <div>
            <label className="block text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-1.5">
              PAN NUMBER *
            </label>
            <div className="relative">
              <CreditCard className="w-4 h-4 text-orange-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={panNumber}
                onChange={(e) => setPanNumber(e.target.value)}
                placeholder="Enter PAN Number"
                disabled={loading}
                className="w-full bg-[#18191c] border border-[#2a2c30] rounded-xl pl-10 pr-3 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-orange-500 transition uppercase"
              />
            </div>
          </div>

          {/* ADRESS * */}
          <div>
            <label className="block text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-1.5">
              ADRESS *
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-orange-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Enter Address"
                disabled={loading}
                className="w-full bg-[#18191c] border border-[#2a2c30] rounded-xl pl-10 pr-3 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-orange-500 transition"
              />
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
                placeholder="Enter Notes/Description"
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
              className="flex-1 py-3 px-4 bg-transparent border border-[#2a2c30] hover:bg-[#1c1d22] text-slate-300 font-semibold rounded-xl transition cursor-pointer text-center text-sm"
            >
              CANCEL
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 px-4 bg-[#FF5722] hover:bg-[#F4511E] text-white font-semibold rounded-xl shadow-lg shadow-orange-600/30 flex items-center justify-center gap-2 transition cursor-pointer text-sm tracking-wide"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>+SAVE</span>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
