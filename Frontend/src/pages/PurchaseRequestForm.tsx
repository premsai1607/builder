import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import {
  GitFork,
  User,
  AlertTriangle,
  Calendar,
  Layers,
  Plus,
  Trash2,
  CheckCircle2,
  ArrowLeft
} from 'lucide-react';
import { ErrorState, PageFrame } from '@/components/ui/empty-state';
import { useData } from '@/context/DataContext';
import { useAuth } from '@/context/AuthContext';
import { peekPurchaseRequestCode } from '@/lib/db';
import type { PurchaseRequestPriority } from '@/types';

interface ResourceRow {
  id: string;
  itemId: string;
  itemName: string;
  quantity: string;
  unit: string;
  specifications: string;
}

const DEPARTMENTS = [
  'CONSTRUCTION',
  'CIVIL',
  'ELECTRICAL',
  'PLUMBING',
  'MECHANICAL',
  'PROCUREMENT',
  'FINISHING',
  'GENERAL'
];

const PRIORITIES: { value: PurchaseRequestPriority; label: string }[] = [
  { value: 'Low', label: 'LOW' },
  { value: 'Medium', label: 'MEDIUM' },
  { value: 'High', label: 'HIGH' },
  { value: 'Urgent', label: 'URGENT' }
];

const UNITS = [
  'Piece',
  'Nos',
  'Bags',
  'Kg',
  'MT',
  'Tons',
  'CFT',
  'Sq Ft',
  'Meters',
  'Liters',
  'Boxes',
  'Bundles',
  'Unit'
];

export function PurchaseRequestForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { purchaseRequests, projects, items, employees, addPurchaseRequest, updatePurchaseRequest } = useData();

  const existing = id ? purchaseRequests.find((p) => p.id === id) : undefined;

  const [targetProjectId, setTargetProjectId] = useState(existing?.projectId || '');
  const [requestedBy, setRequestedBy] = useState(existing?.requestedBy || user?.name || '');
  const [priority, setPriority] = useState<PurchaseRequestPriority>(existing?.priority || 'Medium');
  const [requiredByDate, setRequiredByDate] = useState(() => {
    if (existing?.requiredByDate) return existing.requiredByDate;
    const d = new Date();
    d.setDate(d.getDate() + 5);
    return d.toISOString().slice(0, 10);
  });
  const [departmentScope, setDepartmentScope] = useState(existing?.department || 'CONSTRUCTION');

  const [resources, setResources] = useState<ResourceRow[]>(() => {
    if (existing?.resources && existing.resources.length > 0) {
      return existing.resources.map((r, i) => ({
        id: `res-loaded-${i}`,
        itemId: r.itemId,
        itemName: r.itemName,
        quantity: String(r.quantity),
        unit: r.unit || 'Piece',
        specifications: r.specifications || ''
      }));
    }
    if (existing) {
      return [
        {
          id: 'res-existing-1',
          itemId: existing.itemId || '',
          itemName: existing.itemName || '',
          quantity: String(existing.quantity || '1'),
          unit: existing.uom || 'Piece',
          specifications: existing.specifications || ''
        }
      ];
    }
    return [
      {
        id: 'res-1',
        itemId: '',
        itemName: '',
        quantity: '',
        unit: 'Piece',
        specifications: ''
      }
    ];
  });

  const [motive, setMotive] = useState(existing?.purpose || '');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (existing) {
      setTargetProjectId(existing.projectId || '');
      setRequestedBy(existing.requestedBy || '');
      setPriority(existing.priority || 'Medium');
      setRequiredByDate(existing.requiredByDate || '');
      setDepartmentScope(existing.department || 'CONSTRUCTION');
      setMotive(existing.purpose || '');
    }
  }, [existing]);

  if (isEdit && !existing) {
    return (
      <PageFrame>
        <ErrorState
          title="Purchase request not found"
          description="The site material requisition you are trying to view does not exist or may have been deleted."
          onRetry={() => navigate('/purchase-requests')}
        />
      </PageFrame>
    );
  }

  const handleAppendResource = () => {
    setResources((prev) => [
      ...prev,
      {
        id: `res-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        itemId: '',
        itemName: '',
        quantity: '',
        unit: 'Piece',
        specifications: ''
      }
    ]);
  };

  const handleRemoveResource = (rowId: string) => {
    if (resources.length <= 1) return;
    setResources((prev) => prev.filter((r) => r.id !== rowId));
  };

  const handleResourceChange = (rowId: string, field: keyof ResourceRow, value: string) => {
    setResources((prev) =>
      prev.map((r) => {
        if (r.id !== rowId) return r;
        if (field === 'itemId') {
          const matchedItem = items.find((i) => i.id === value);
          return {
            ...r,
            itemId: value,
            itemName: matchedItem ? matchedItem.name : value,
            unit: matchedItem?.uom || r.unit
          };
        }
        return { ...r, [field]: value };
      })
    );
  };

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!targetProjectId) {
      setError('Target Project is required');
      toast.error('Please select a Target Project');
      return;
    }

    if (!requestedBy.trim()) {
      setError('Requester is required');
      toast.error('Please specify who is requesting');
      return;
    }

    if (!requiredByDate) {
      setError('Required by date is required');
      toast.error('Please specify the required by date');
      return;
    }

    const validResources = resources.filter((r) => r.itemName.trim() || r.itemId);
    if (validResources.length === 0) {
      setError('Please add at least one resource item');
      toast.error('Please select at least one material/item resource');
      return;
    }

    const assignedProject = projects.find((p) => p.id === targetProjectId);
    const firstResource = validResources[0];
    const parsedQty = parseFloat(firstResource.quantity) || 1;

    const payload = {
      projectId: targetProjectId,
      projectName: assignedProject ? assignedProject.name : 'Unassigned Project',
      requestedBy: requestedBy.trim(),
      requestDate: existing ? existing.requestDate : new Date().toISOString().slice(0, 10),
      requiredByDate,
      priority,
      department: departmentScope,
      itemId: firstResource.itemId || 'itm-custom',
      itemName: firstResource.itemName || 'Requested Material Resource',
      uom: firstResource.unit || 'Piece',
      quantity: parsedQty,
      estimatedRate: existing ? existing.estimatedRate : 0,
      estimatedCost: existing ? existing.estimatedCost : 0,
      purpose: motive.trim() || 'Procurement requisition',
      suggestedSupplierId: existing?.suggestedSupplierId || '',
      suggestedSupplierName: existing?.suggestedSupplierName || 'Open Market / Procurement Dept',
      deliveryLocation: assignedProject ? `${assignedProject.name} Site Yard` : 'Central Store',
      status: existing ? existing.status : ('Pending Approval' as const),
      remarks: `Department: ${departmentScope}. ${firstResource.specifications ? `Specs: ${firstResource.specifications}` : ''}`,
      specifications: firstResource.specifications,
      resources: validResources.map((r) => ({
        itemId: r.itemId || 'itm-custom',
        itemName: r.itemName,
        quantity: parseFloat(r.quantity) || 1,
        unit: r.unit,
        specifications: r.specifications
      }))
    };

    if (existing) {
      updatePurchaseRequest(existing.id, payload);
      toast.success(`Purchase request ${existing.requestCode} updated successfully.`);
    } else {
      addPurchaseRequest(payload);
      toast.success('Purchase request registered successfully!');
    }

    navigate('/purchase-requests');
  }

  const codePreview = existing ? existing.requestCode : peekPurchaseRequestCode();

  return (
    <PageFrame>
      <div className="mx-auto max-w-2xl py-4 sm:py-8 px-2 sm:px-0">
        {/* Back Link */}
        <button
          type="button"
          onClick={() => navigate('/purchase-requests')}
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground mb-4 transition cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Purchase Requests
        </button>

        {/* Modal-style Form Container matching user design */}
        <div className="bg-[#101216] border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden text-neutral-100 font-sans">
          {/* Header */}
          <div className="px-6 py-5 border-b border-neutral-800/80 flex items-center justify-between">
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white">
                {isEdit ? `Edit Purchase Request • ${codePreview}` : 'Add Purchase Request'}
              </h1>
              <p className="text-[10px] font-mono tracking-widest text-neutral-400 uppercase mt-0.5">
                REGISTER A NEW PROCUREMENT REQUEST
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/purchase-requests')}
              className="text-xs text-neutral-400 hover:text-white transition cursor-pointer px-3 py-1.5 rounded-lg hover:bg-neutral-800"
            >
              Cancel
            </button>
          </div>

          {/* Form Body */}
          <form onSubmit={handleSave} className="p-6 space-y-5">
            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-400">
                {error}
              </div>
            )}

            {/* TARGET PROJECT */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold tracking-wider text-neutral-300 uppercase">
                TARGET PROJECT *
              </label>
              <div className="relative flex items-center bg-[#17191e] border border-neutral-800 rounded-xl px-3.5 py-2.5 focus-within:border-orange-500 transition">
                <GitFork className="w-4 h-4 text-orange-500 shrink-0 mr-2.5" />
                <select
                  value={targetProjectId}
                  onChange={(e) => setTargetProjectId(e.target.value)}
                  required
                  className="w-full bg-transparent text-xs text-white focus:outline-none cursor-pointer appearance-none"
                >
                  <option value="" className="bg-[#17191e] text-neutral-400">
                    Select Project...
                  </option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id} className="bg-[#17191e] text-white">
                      {p.name} ({p.status})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* REQUESTED BY & PRIORITY MATRIX (2 COLUMNS) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* REQUESTED BY */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold tracking-wider text-neutral-300 uppercase">
                  REQUESTED BY *
                </label>
                <div className="relative flex items-center bg-[#17191e] border border-neutral-800 rounded-xl px-3.5 py-2.5 focus-within:border-orange-500 transition">
                  <User className="w-4 h-4 text-orange-500 shrink-0 mr-2.5" />
                  {employees && employees.length > 0 ? (
                    <select
                      value={requestedBy}
                      onChange={(e) => setRequestedBy(e.target.value)}
                      required
                      className="w-full bg-transparent text-xs text-white focus:outline-none cursor-pointer appearance-none"
                    >
                      <option value="" className="bg-[#17191e] text-neutral-400">
                        Select Requester...
                      </option>
                      {employees.map((emp) => (
                        <option key={emp.id} value={emp.name} className="bg-[#17191e] text-white">
                          {emp.name} ({emp.designation || 'Staff'})
                        </option>
                      ))}
                      {user?.name && !employees.some((e) => e.name === user.name) && (
                        <option value={user.name} className="bg-[#17191e] text-white">
                          {user.name} (Current Admin)
                        </option>
                      )}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={requestedBy}
                      onChange={(e) => setRequestedBy(e.target.value)}
                      placeholder="Select Requester..."
                      required
                      className="w-full bg-transparent text-xs text-white placeholder:text-neutral-500 focus:outline-none"
                    />
                  )}
                </div>
              </div>

              {/* PRIORITY MATRIX */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold tracking-wider text-neutral-300 uppercase">
                  PRIORITY MATRIX *
                </label>
                <div className="relative flex items-center bg-[#17191e] border border-neutral-800 rounded-xl px-3.5 py-2.5 focus-within:border-orange-500 transition">
                  <AlertTriangle className="w-4 h-4 text-orange-500 shrink-0 mr-2.5" />
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as PurchaseRequestPriority)}
                    required
                    className="w-full bg-transparent text-xs font-bold italic text-white focus:outline-none cursor-pointer appearance-none uppercase tracking-wide"
                  >
                    {PRIORITIES.map((pr) => (
                      <option key={pr.value} value={pr.value} className="bg-[#17191e] text-white font-normal not-italic">
                        {pr.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* REQUIRED BY DATE & DEPARTMENT SCOPE (2 COLUMNS) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* REQUIRED BY DATE */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold tracking-wider text-neutral-300 uppercase">
                  REQUIRED BY DATE *
                </label>
                <div className="relative flex items-center bg-[#17191e] border border-neutral-800 rounded-xl px-3.5 py-2.5 focus-within:border-orange-500 transition">
                  <Calendar className="w-4 h-4 text-orange-500 shrink-0 mr-2.5" />
                  <input
                    type="date"
                    value={requiredByDate}
                    onChange={(e) => setRequiredByDate(e.target.value)}
                    required
                    className="w-full bg-transparent text-xs text-white focus:outline-none [color-scheme:dark]"
                  />
                </div>
              </div>

              {/* DEPARTMENT SCOPE */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold tracking-wider text-neutral-300 uppercase">
                  DEPARTMENT SCOPE *
                </label>
                <div className="relative flex items-center bg-[#17191e] border border-neutral-800 rounded-xl px-3.5 py-2.5 focus-within:border-orange-500 transition">
                  <Layers className="w-4 h-4 text-orange-500 shrink-0 mr-2.5" />
                  <select
                    value={departmentScope}
                    onChange={(e) => setDepartmentScope(e.target.value)}
                    required
                    className="w-full bg-transparent text-xs font-bold text-white focus:outline-none cursor-pointer appearance-none uppercase tracking-wide"
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept} className="bg-[#17191e] text-white font-normal">
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* REQUIRED RESOURCES SECTION */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between border-t border-neutral-800/80 pt-4">
                <div className="text-[11px] font-bold tracking-widest text-neutral-400 uppercase flex items-center gap-2">
                  <span className="w-4 h-[1px] bg-neutral-600 inline-block" />
                  REQUIRED RESOURCES
                </div>
                <button
                  type="button"
                  onClick={handleAppendResource}
                  className="text-[11px] font-bold tracking-wider uppercase text-orange-500 hover:text-orange-400 transition flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  APPEND RESOURCE
                </button>
              </div>

              {/* Resource Items */}
              <div className="space-y-3">
                {resources.map((res) => (
                  <div
                    key={res.id}
                    className="bg-[#17191e] border border-neutral-800 rounded-xl p-3.5 space-y-2.5"
                  >
                    {/* Top Row: Item Select, Qty, Unit Select, Delete */}
                    <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
                      {/* Item selector */}
                      <div className="flex-1 min-w-[160px]">
                        <select
                          value={res.itemId}
                          onChange={(e) => handleResourceChange(res.id, 'itemId', e.target.value)}
                          className="w-full bg-[#111216] border border-neutral-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-orange-500 transition cursor-pointer"
                        >
                          <option value="">Select Item...</option>
                          {items.map((i) => (
                            <option key={i.id} value={i.id}>
                              {i.name} ({i.uom})
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Qty Input */}
                      <div className="w-24 shrink-0">
                        <input
                          type="number"
                          min="1"
                          step="any"
                          value={res.quantity}
                          onChange={(e) => handleResourceChange(res.id, 'quantity', e.target.value)}
                          placeholder="Qty"
                          required
                          className="w-full bg-[#111216] border border-neutral-800 rounded-lg px-3 py-2 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-orange-500 transition font-mono"
                        />
                      </div>

                      {/* Unit Select */}
                      <div className="w-28 shrink-0">
                        <select
                          value={res.unit}
                          onChange={(e) => handleResourceChange(res.id, 'unit', e.target.value)}
                          className="w-full bg-[#111216] border border-neutral-800 rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-orange-500 transition cursor-pointer"
                        >
                          {UNITS.map((u) => (
                            <option key={u} value={u}>
                              {u}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Delete button if more than 1 item */}
                      {resources.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveResource(res.id)}
                          className="p-1.5 text-neutral-500 hover:text-red-400 rounded-lg hover:bg-neutral-800 transition cursor-pointer shrink-0"
                          title="Remove resource"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    {/* Specifications (Optional) Input */}
                    <div>
                      <input
                        type="text"
                        value={res.specifications}
                        onChange={(e) => handleResourceChange(res.id, 'specifications', e.target.value)}
                        placeholder="Specifications (Optional)"
                        className="w-full bg-transparent border-b border-neutral-800/80 px-1 py-1 text-xs text-neutral-300 placeholder:text-neutral-600 focus:outline-none focus:border-orange-500 transition italic"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* MOTIVE & JUSTIFICATION */}
            <div className="space-y-1.5 pt-2">
              <label className="block text-[11px] font-bold tracking-wider text-neutral-300 uppercase">
                MOTIVE & JUSTIFICATION
              </label>
              <textarea
                value={motive}
                onChange={(e) => setMotive(e.target.value)}
                rows={3}
                placeholder="Provide strategic reason for this PROCUREMENT request..."
                className="w-full bg-[#17191e] border border-neutral-800 rounded-xl p-3 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-orange-500 transition resize-none font-sans"
              />
            </div>

            {/* Footer Actions */}
            <div className="pt-4 border-t border-neutral-800/80 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => navigate('/purchase-requests')}
                className="px-6 py-2.5 rounded-xl bg-neutral-900 border border-neutral-800 text-xs font-semibold text-neutral-300 hover:text-white hover:bg-neutral-800 transition cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-[#ff5500] hover:bg-[#e04b00] text-white text-xs font-bold uppercase tracking-wider transition cursor-pointer flex items-center gap-2 shadow-lg shadow-orange-600/25 active:scale-98"
              >
                <CheckCircle2 className="w-4 h-4" />
                {isEdit ? 'UPDATE REQUEST' : 'ADD REQUEST'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </PageFrame>
  );
}
