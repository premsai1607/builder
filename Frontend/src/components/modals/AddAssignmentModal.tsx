import { useState, useEffect, type FormEvent } from 'react';
import { X, User, Building, Calendar, Check, Loader2, AlertCircle } from 'lucide-react';
import { tenantApi, type EmployeePayload, type ProjectPayload, type AssignmentPayload } from '@/services/tenantApi';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AddAssignmentModal({ isOpen, onClose, onSuccess }: Props) {
  const { tenantSlug, tenantToken } = useAuth();

  const [employees, setEmployees] = useState<EmployeePayload[]>([]);
  const [projects, setProjects] = useState<ProjectPayload[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  const [employeeId, setEmployeeId] = useState('');
  const [projectId, setProjectId] = useState('');
  const [effectiveDate, setEffectiveDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [status, setStatus] = useState('Active');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && tenantSlug && tenantToken) {
      loadOptions();
    }
  }, [isOpen, tenantSlug, tenantToken]);

  async function loadOptions() {
    setLoadingData(true);
    try {
      const [empList, projList] = await Promise.all([
        tenantApi.listEmployees(tenantSlug ?? undefined, tenantToken ?? undefined),
        tenantApi.listProjects(tenantSlug ?? undefined, tenantToken ?? undefined)
      ]);
      setEmployees(empList);
      setProjects(projList);
      if (empList.length > 0 && !employeeId) {
        setEmployeeId(empList[0].id || empList[0].employeeId || '');
      }
      if (projList.length > 0 && !projectId) {
        setProjectId(projList[0].id || '');
      }
    } catch {
      // ignore
    } finally {
      setLoadingData(false);
    }
  }

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!employeeId) return setError('Please select a team member');
    if (!projectId) return setError('Please select an assigned project');
    if (!effectiveDate) return setError('Effective date is required');

    setLoading(true);
    try {
      const payload: AssignmentPayload = {
        employeeId,
        projectId,
        effectiveDate,
        status
      };

      await tenantApi.createAssignment(tenantSlug ?? undefined, tenantToken ?? undefined, payload);
      toast.success('Project assignment created successfully in company database!');
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to create assignment');
      toast.error('Failed to create assignment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#111214] border border-[#232529] rounded-2xl w-full max-w-md shadow-2xl text-slate-100 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#232529] flex items-center justify-between">
          <h2 className="text-lg font-bold text-white tracking-tight">Add Assignment</h2>
          <button
            onClick={onClose}
            disabled={loading}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 text-xs">
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-start gap-2 text-red-400">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* TEAM MEMBER * */}
          <div>
            <label className="block text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-1.5">
              TEAM MEMBER *
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-orange-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                disabled={loading || loadingData}
                className="w-full bg-[#18191c] border border-[#2a2c30] rounded-xl pl-10 pr-9 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-orange-500 transition appearance-none cursor-pointer"
              >
                <option value="">Select Employee</option>
                {employees.map((emp) => (
                  <option key={emp.id || emp.employeeId} value={emp.id || emp.employeeId}>
                    {emp.name} ({emp.employeeId}) {emp.department ? `· ${emp.department}` : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* ASSIGNED PROJECT * */}
          <div>
            <label className="block text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-1.5">
              ASSIGNED PROJECT *
            </label>
            <div className="relative">
              <Building className="w-4 h-4 text-orange-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                disabled={loading || loadingData}
                className="w-full bg-[#18191c] border border-[#2a2c30] rounded-xl pl-10 pr-9 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-orange-500 transition appearance-none cursor-pointer"
              >
                <option value="">Select Project</option>
                {projects.map((proj) => (
                  <option key={proj.id} value={proj.id}>
                    {proj.name} ({proj.projectType})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* EFFECTIVE DATE & LIFECYCLE STATUS */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-1.5">
                EFFECTIVE DATE *
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-orange-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="date"
                  value={effectiveDate}
                  onChange={(e) => setEffectiveDate(e.target.value)}
                  disabled={loading}
                  className="w-full bg-[#18191c] border border-[#2a2c30] rounded-xl pl-10 pr-3 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-orange-500 transition cursor-pointer [color-scheme:dark]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-1.5">
                LIFECYCLE STATUS
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                disabled={loading}
                className="w-full bg-[#18191c] border border-[#2a2c30] rounded-xl px-3 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-orange-500 transition cursor-pointer"
              >
                <option value="Active">Active</option>
                <option value="Pending">Pending</option>
                <option value="Completed">Completed</option>
              </select>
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
              Discard
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 px-4 bg-[#FF5722] hover:bg-[#F4511E] text-white font-semibold rounded-xl shadow-lg shadow-orange-600/30 flex items-center justify-center gap-2 transition cursor-pointer text-sm"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4 stroke-[3]" />}
              <span>Add</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
