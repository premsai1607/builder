import { useState, type FormEvent } from 'react';
import { X, User, Landmark, RotateCcw, Sparkles, Loader2, AlertCircle } from 'lucide-react';
import { tenantApi, type EmployeePayload } from '@/services/tenantApi';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AddEmployeeModal({ isOpen, onClose, onSuccess }: Props) {
  const { tenantSlug, tenantToken } = useAuth();

  // Personal Info
  const [employeeId, setEmployeeId] = useState(() => `EMP-${Math.floor(100 + Math.random() * 900)}`);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('Staff@123!');
  const [phone, setPhone] = useState('');
  const [designation, setDesignation] = useState('');
  const [department, setDepartment] = useState('');
  const [joiningDate, setJoiningDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [experience, setExperience] = useState('');
  const [salary, setSalary] = useState('');
  const [address, setAddress] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [qualifications, setQualifications] = useState('');

  // Bank Info
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [branchName, setBranchName] = useState('');
  const [panNumber, setPanNumber] = useState('');
  const [aadharNumber, setAadharNumber] = useState('');

  // Status
  const [status, setStatus] = useState('Active');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAutoId = () => {
    setEmployeeId(`EMP-${Math.floor(100 + Math.random() * 900)}`);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) return setError('Name is required');
    if (!email.trim()) return setError('Email is required');
    if (!password.trim() || password.length < 6) return setError('Password must be at least 6 characters');
    if (!phone.trim()) return setError('Phone is required');
    if (!joiningDate) return setError('Joining Date is required');

    setLoading(true);
    try {
      const payload: EmployeePayload = {
        employeeId: employeeId.trim(),
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password: password.trim(),
        phone: phone.trim(),
        designation: designation.trim() || undefined,
        department: department.trim() || undefined,
        joiningDate,
        experience: experience.trim() || undefined,
        salary: salary.trim() || undefined,
        address: address.trim() || undefined,
        emergencyContact: emergencyContact.trim() || undefined,
        qualifications: qualifications.trim() || undefined,
        bankName: bankName.trim() || undefined,
        accountNumber: accountNumber.trim() || undefined,
        ifscCode: ifscCode.trim() || undefined,
        branchName: branchName.trim() || undefined,
        panNumber: panNumber.trim() || undefined,
        aadharNumber: aadharNumber.trim() || undefined,
        status
      };

      await tenantApi.createEmployee(tenantSlug ?? undefined, tenantToken ?? undefined, payload);
      toast.success(`Employee "${name}" registered in company database!`);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to add employee');
      toast.error('Failed to add employee');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#111214] border border-[#232529] rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto shadow-2xl text-slate-100 flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#232529] flex items-center justify-between sticky top-0 bg-[#111214]/95 backdrop-blur-md z-10">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Add Employee</h2>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF5722]" />
              <span className="text-[11px] font-semibold text-[#FF5722] tracking-wider uppercase">STAFF REG</span>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 flex-1 text-xs">
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-start gap-2 text-red-400">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Section 1: PERSONAL INFO */}
          <div>
            <div className="flex items-center gap-2 mb-3.5">
              <div className="p-1.5 bg-[#FF5722]/15 text-[#FF5722] rounded-lg">
                <User className="w-4 h-4" />
              </div>
              <h3 className="font-bold tracking-wide uppercase text-slate-200 text-xs">PERSONAL INFO</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Employee ID with AUTO badge */}
              <div>
                <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">EMPLOYEE ID *</label>
                <div className="relative">
                  <input
                    type="text"
                    value={employeeId}
                    onChange={(e) => setEmployeeId(e.target.value)}
                    placeholder="Enter ID"
                    required
                    className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#FF5722] transition"
                  />
                  <button
                    type="button"
                    onClick={handleAutoId}
                    className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded-md bg-[#FF5722] text-[10px] font-bold text-white hover:bg-[#F4511E] transition cursor-pointer"
                  >
                    AUTO
                  </button>
                </div>
              </div>

              {/* Name */}
              <div>
                <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">NAME *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  required
                  className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#FF5722] transition"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">EMAIL *</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="john@example.com"
                  required
                  className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#FF5722] transition"
                />
              </div>

              {/* Password */}
              <div>
                <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">PASSWORD *</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#FF5722] transition"
                />
              </div>

              {/* Phone */}
              <div>
                <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">PHONE *</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10 digit mobile"
                  required
                  className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#FF5722] transition"
                />
              </div>

              {/* Designation */}
              <div>
                <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">DESIGNATION</label>
                <input
                  type="text"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  placeholder="e.g. Site Supervisor"
                  className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#FF5722] transition"
                />
              </div>

              {/* Department */}
              <div>
                <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">DEPARTMENT</label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="e.g. Construction"
                  className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#FF5722] transition"
                />
              </div>

              {/* Joining Date */}
              <div>
                <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">JOINING DATE *</label>
                <input
                  type="date"
                  value={joiningDate}
                  onChange={(e) => setJoiningDate(e.target.value)}
                  required
                  className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#FF5722] transition"
                />
              </div>

              {/* Experience */}
              <div>
                <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">EXPERIENCE</label>
                <input
                  type="text"
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  placeholder="e.g. 5 years"
                  className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#FF5722] transition"
                />
              </div>

              {/* Salary */}
              <div>
                <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">SALARY</label>
                <input
                  type="text"
                  value={salary}
                  onChange={(e) => setSalary(e.target.value)}
                  placeholder="₹0.00"
                  className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#FF5722] transition"
                />
              </div>

              {/* Address */}
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">ADDRESS</label>
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Enter complete address"
                  rows={2}
                  className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl p-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#FF5722] transition resize-none"
                />
              </div>

              {/* Emergency Contact */}
              <div>
                <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">EMERGENCY CONTACT</label>
                <input
                  type="text"
                  value={emergencyContact}
                  onChange={(e) => setEmergencyContact(e.target.value)}
                  placeholder="Name and phone number"
                  className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#FF5722] transition"
                />
              </div>

              {/* Qualifications */}
              <div>
                <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">QUALIFICATIONS</label>
                <input
                  type="text"
                  value={qualifications}
                  onChange={(e) => setQualifications(e.target.value)}
                  placeholder="Educational background"
                  className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#FF5722] transition"
                />
              </div>
            </div>
          </div>

          {/* Section 2: BANK INFO */}
          <div>
            <div className="flex items-center gap-2 mb-3.5">
              <div className="p-1.5 bg-[#FF5722]/15 text-[#FF5722] rounded-lg">
                <Landmark className="w-4 h-4" />
              </div>
              <h3 className="font-bold tracking-wide uppercase text-slate-200 text-xs">BANK INFO</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">BANK NAME</label>
                <input
                  type="text"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  placeholder="Enter bank name"
                  className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#FF5722] transition"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">ACCOUNT NUMBER</label>
                <input
                  type="text"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  placeholder="Enter account number"
                  className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#FF5722] transition"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">IFSC CODE</label>
                <input
                  type="text"
                  value={ifscCode}
                  onChange={(e) => setIfscCode(e.target.value)}
                  placeholder="e.g. SBIN0001234"
                  className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#FF5722] transition"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">BRANCH NAME</label>
                <input
                  type="text"
                  value={branchName}
                  onChange={(e) => setBranchName(e.target.value)}
                  placeholder="Enter branch name"
                  className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#FF5722] transition"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">PAN NUMBER</label>
                <input
                  type="text"
                  value={panNumber}
                  onChange={(e) => setPanNumber(e.target.value)}
                  placeholder="ABCDE1234F"
                  className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#FF5722] transition"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">AADHAR NUMBER</label>
                <input
                  type="text"
                  value={aadharNumber}
                  onChange={(e) => setAadharNumber(e.target.value)}
                  placeholder="12 digit number"
                  className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-[#FF5722] transition"
                />
              </div>
            </div>
          </div>

          {/* Section 3: STATUS */}
          <div>
            <div className="flex items-center gap-2 mb-3.5">
              <div className="p-1.5 bg-[#FF5722]/15 text-[#FF5722] rounded-lg">
                <RotateCcw className="w-4 h-4" />
              </div>
              <h3 className="font-bold tracking-wide uppercase text-slate-200 text-xs">STATUS</h3>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-400 uppercase mb-1">LIFECYCLE STATUS *</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full bg-[#181a1d] border border-[#2a2d32] rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#FF5722] transition cursor-pointer"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Pending">Pending</option>
              </select>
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
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>+ Add</span>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
