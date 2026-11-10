import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  Calendar,
  Check,
  Plus,
  Trash2,
  User,
  Warehouse,
} from 'lucide-react'
import { toast } from 'sonner'
import { PageFrame } from '@/components/ui/empty-state'
import { useData } from '@/context/DataContext'
import type { AllocatedMaterial } from '@/types'

interface MaterialRow {
  itemId: string
  quantity: string
}

export function StockIssueForm() {
  const { id } = useParams<{ id: string }>()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const { projects, employees, items, stockIssues, addStockIssue, updateStockIssue } = useData()

  const existing = isEdit ? stockIssues.find((s) => s.id === id) : null

  const [projectId, setProjectId] = useState('')
  const [issueDate, setIssueDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [issuedTo, setIssuedTo] = useState('')
  const [authorizedBy, setAuthorizedBy] = useState('')
  const [originWarehouse, setOriginWarehouse] = useState('SITE STORE ALPHA / MAIN')
  const [purpose, setPurpose] = useState('')
  const [allocatedMaterials, setAllocatedMaterials] = useState<MaterialRow[]>([
    { itemId: items[0]?.id || '', quantity: '10' },
  ])
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (existing) {
      setProjectId(existing.projectId || '')
      setIssueDate(existing.issueDate || new Date().toISOString().slice(0, 10))
      setIssuedTo(existing.issuedToPerson || '')
      setAuthorizedBy(existing.authorizedBy || '')
      setOriginWarehouse(existing.storageLocation || 'SITE STORE ALPHA / MAIN')
      setPurpose(existing.purpose || existing.remarks || '')

      if (existing.allocatedMaterials && existing.allocatedMaterials.length > 0) {
        setAllocatedMaterials(
          existing.allocatedMaterials.map((m) => ({
            itemId: m.itemId,
            quantity: String(m.quantity),
          })),
        )
      } else if (existing.itemId) {
        setAllocatedMaterials([
          { itemId: existing.itemId, quantity: String(existing.issueQuantity || 1) },
        ])
      }
    } else {
      setProjectId(projects[0]?.id || '')
      setIssueDate(new Date().toISOString().slice(0, 10))
      const firstEmp = employees[0] ? employees[0].name : 'Patchipala praveen'
      setIssuedTo(firstEmp)
      setAuthorizedBy(firstEmp)
      setOriginWarehouse('SITE STORE ALPHA / MAIN')
      setPurpose('')
      setAllocatedMaterials([{ itemId: items[0]?.id || '', quantity: '10' }])
    }
  }, [existing, projects, employees, items])

  const handleAppendResource = () => {
    const unselected = items.find((i) => !allocatedMaterials.some((m) => m.itemId === i.id))
    setAllocatedMaterials((prev) => [
      ...prev,
      { itemId: unselected ? unselected.id : items[0]?.id || '', quantity: '1' },
    ])
  }

  const handleRemoveResource = (index: number) => {
    if (allocatedMaterials.length <= 1) return
    setAllocatedMaterials((prev) => prev.filter((_, idx) => idx !== index))
  }

  const handleMaterialChange = (index: number, field: keyof MaterialRow, val: string) => {
    setAllocatedMaterials((prev) =>
      prev.map((m, idx) => (idx === index ? { ...m, [field]: val } : m)),
    )
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const selectedProj = projects.find((p) => p.id === projectId)
    const validMaterials: AllocatedMaterial[] = []

    for (const row of allocatedMaterials) {
      const itm = items.find((i) => i.id === row.itemId)
      const qty = parseFloat(row.quantity) || 0
      if (!itm) continue
      if (qty <= 0) {
        toast.error(`Please enter a valid quantity for ${itm.name}`)
        return
      }
      validMaterials.push({
        itemId: itm.id,
        itemName: itm.name,
        itemCode: itm.itemCode,
        quantity: qty,
        unit: itm.uom,
        availableStock: itm.currentStock,
      })
    }

    if (validMaterials.length === 0) {
      toast.error('Please add at least one material to allocate')
      return
    }

    setIsSubmitting(true)

    try {
      const primaryMaterial = validMaterials[0]
      const totalCost = validMaterials.reduce((acc, m) => {
        const itemObj = items.find((i) => i.id === m.itemId)
        return acc + m.quantity * (itemObj?.standardRate || 100)
      }, 0)

      const payload = {
        issueDate,
        issueType: existing ? existing.issueType : ('Contractor Issue' as const),
        projectId: selectedProj?.id || 'proj-main',
        projectName: selectedProj?.name || 'Main Project Site',
        storageLocation: originWarehouse.trim() || 'SITE STORE ALPHA / MAIN',
        issueToType: existing ? existing.issueToType : ('Contractor' as const),
        contractorName: existing?.contractorName || 'Site Sub-Contractor',
        workOrderRef: existing?.workOrderRef || 'WO-DIRECT-ALLOC',
        issuedToPerson: issuedTo.trim() || 'Site Supervisor',
        issuedToPhone: existing?.issuedToPhone || '9876543210',
        stage: existing?.stage || 'RCC Slab Casting',
        blockOrTower: existing?.blockOrTower || 'Tower A',
        indentRef: existing?.indentRef || 'IND-DIRECT',
        itemId: primaryMaterial.itemId,
        itemName: primaryMaterial.itemName,
        itemCode: primaryMaterial.itemCode,
        category: 'Construction Materials',
        uom: primaryMaterial.unit || 'Unit',
        availableStock: primaryMaterial.availableStock || 0,
        issueQuantity: primaryMaterial.quantity,
        unitRate: items.find((i) => i.id === primaryMaterial.itemId)?.standardRate || 100,
        totalCost,
        chargeableStatus: existing ? existing.chargeableStatus : ('Free Issue (Builder Scope)' as const),
        gatePassNumber: existing?.gatePassNumber || `GP-OUT-${Date.now().toString().slice(-4)}`,
        authorizedBy: authorizedBy.trim() || 'Project Manager',
        issuedBy: authorizedBy.trim() || 'Store Manager',
        remarks: purpose.trim() || 'Material issued for site operations.',
        purpose: purpose.trim(),
        allocatedMaterials: validMaterials,
      }

      if (existing) {
        updateStockIssue(existing.id, payload)
        toast.success(`Stock Issue ${existing.issueCode} updated successfully!`)
      } else {
        const newIssue = addStockIssue(payload)
        toast.success(`Stock Issue ${newIssue.issueCode} created & inventory deducted!`)
      }

      navigate('/stock-issues')
    } catch {
      toast.error('Failed to save stock issue transaction')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <PageFrame>
      <div className="mx-auto max-w-3xl pb-16">
        <button
          onClick={() => navigate('/stock-issues')}
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-400 hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Stock Issues
        </button>

        <div className="rounded-2xl border border-neutral-800 bg-[#0e1015] shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="px-6 py-5 border-b border-neutral-800/80 bg-[#12141a]">
            <h1 className="text-lg font-bold text-white tracking-wide">
              {existing ? 'Update Stock Issue' : 'Add Stock Issue'}
            </h1>
            <p className="text-xs font-bold text-orange-500 uppercase tracking-wider mt-0.5">
              {existing ? 'UPDATE EXISTING MATERIAL ALLOCATION' : 'RECORD NEW MATERIAL DISBURSEMENT FROM SITE VAULT'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Row 1: Target Project & Issue Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold tracking-wider text-neutral-300 uppercase">
                  Target Project *
                </label>
                <div className="relative flex items-center bg-[#17191e] border border-neutral-800 rounded-xl px-3.5 py-2.5 focus-within:border-orange-500 transition">
                  <Building2 className="w-4 h-4 text-orange-500 shrink-0 mr-2.5" />
                  <select
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    required
                    className="w-full bg-transparent text-xs text-white focus:outline-none cursor-pointer appearance-none"
                  >
                    <option value="" className="bg-[#17191e] text-neutral-400">
                      Select Project...
                    </option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id} className="bg-[#17191e] text-white">
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold tracking-wider text-neutral-300 uppercase">
                  Issue Date *
                </label>
                <div className="relative flex items-center bg-[#17191e] border border-neutral-800 rounded-xl px-3.5 py-2.5 focus-within:border-orange-500 transition">
                  <Calendar className="w-4 h-4 text-orange-500 shrink-0 mr-2.5" />
                  <input
                    type="date"
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                    required
                    className="w-full bg-transparent text-xs text-white focus:outline-none [color-scheme:dark]"
                  />
                </div>
              </div>
            </div>

            {/* Row 2: Issued To (Recipient) & Authorized By (Issuer) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold tracking-wider text-neutral-300 uppercase">
                  Issued To (Recipient) *
                </label>
                <div className="relative flex items-center bg-[#17191e] border border-neutral-800 rounded-xl px-3.5 py-2.5 focus-within:border-orange-500 transition">
                  <User className="w-4 h-4 text-orange-500 shrink-0 mr-2.5" />
                  <select
                    value={issuedTo}
                    onChange={(e) => setIssuedTo(e.target.value)}
                    required
                    className="w-full bg-transparent text-xs text-white focus:outline-none cursor-pointer appearance-none"
                  >
                    <option value="" className="bg-[#17191e] text-neutral-400">
                      Select Recipient...
                    </option>
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.name} className="bg-[#17191e] text-white">
                        {emp.name} ({emp.designation || 'Staff'})
                      </option>
                    ))}
                    <option value="Patchipala praveen" className="bg-[#17191e] text-white">
                      Patchipala praveen (Admin)
                    </option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold tracking-wider text-neutral-300 uppercase">
                  Authorized By (Issuer) *
                </label>
                <div className="relative flex items-center bg-[#17191e] border border-neutral-800 rounded-xl px-3.5 py-2.5 focus-within:border-orange-500 transition">
                  <User className="w-4 h-4 text-orange-500 shrink-0 mr-2.5" />
                  <select
                    value={authorizedBy}
                    onChange={(e) => setAuthorizedBy(e.target.value)}
                    required
                    className="w-full bg-transparent text-xs text-white focus:outline-none cursor-pointer appearance-none"
                  >
                    <option value="" className="bg-[#17191e] text-neutral-400">
                      Select Issuer...
                    </option>
                    <option value="Patchipala praveen" className="bg-[#17191e] text-white">
                      Patchipala praveen (Admin)
                    </option>
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.name} className="bg-[#17191e] text-white">
                        {emp.name} ({emp.designation || 'Staff'})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Row 3: Origin Warehouse / Location */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold tracking-wider text-neutral-300 uppercase">
                Origin Warehouse / Location
              </label>
              <div className="relative flex items-center bg-[#17191e] border border-neutral-800 rounded-xl px-3.5 py-2.5 focus-within:border-orange-500 transition">
                <Warehouse className="w-4 h-4 text-orange-500 shrink-0 mr-2.5" />
                <input
                  type="text"
                  value={originWarehouse}
                  onChange={(e) => setOriginWarehouse(e.target.value)}
                  placeholder="SITE STORE ALPHA / MAIN"
                  className="w-full bg-transparent text-xs text-white placeholder-neutral-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Row 4: Issue Context / Purpose */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold tracking-wider text-neutral-300 uppercase">
                Issue Context / Purpose
              </label>
              <textarea
                rows={3}
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                placeholder="Provide reason or purpose for this material request..."
                className="w-full bg-[#17191e] border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-orange-500 transition"
              />
            </div>

            {/* Section: Allocated Materials */}
            <div className="pt-2">
              <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-300">
                  ALLOCATED MATERIALS
                </span>
                <button
                  type="button"
                  onClick={handleAppendResource}
                  className="flex items-center gap-1.5 text-xs font-bold text-orange-500 hover:text-orange-400 uppercase tracking-wider bg-orange-500/10 hover:bg-orange-500/20 px-3 py-1.5 rounded-lg transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  APPEND RESOURCE
                </button>
              </div>

              <div className="space-y-3 mt-3">
                {allocatedMaterials.map((row, idx) => (
                  <div
                    key={idx}
                    className="bg-[#14161c] border border-neutral-800/80 rounded-xl p-3 space-y-3"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                      <div className="sm:col-span-8 space-y-1">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                          AVAILABLE RESOURCE MATRIX
                        </label>
                        <select
                          value={row.itemId}
                          onChange={(e) => handleMaterialChange(idx, 'itemId', e.target.value)}
                          className="w-full bg-[#1b1e26] border border-neutral-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-orange-500 transition cursor-pointer"
                        >
                          {items.map((i) => (
                            <option key={i.id} value={i.id} className="bg-[#1b1e26] text-white">
                              {i.name} ({i.itemCode}) - {i.currentStock.toFixed(2)} {i.uom} in vault
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="sm:col-span-3 space-y-1">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                          QUANTITY
                        </label>
                        <input
                          type="number"
                          min="0.01"
                          step="any"
                          value={row.quantity}
                          onChange={(e) => handleMaterialChange(idx, 'quantity', e.target.value)}
                          className="w-full bg-[#1b1e26] border border-neutral-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-orange-500 transition"
                        />
                      </div>

                      <div className="sm:col-span-1 flex items-end justify-center pt-3 sm:pt-4">
                        {allocatedMaterials.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveResource(idx)}
                            className="p-2 text-neutral-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition"
                            title="Remove Material"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Warning Banner */}
            <div className="flex items-start gap-3 bg-[#1d1712] border border-amber-900/40 rounded-xl p-3.5">
              <div className="p-1 rounded-md bg-amber-500/10 text-amber-500 shrink-0 mt-0.5">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <p className="text-xs italic text-amber-200/90 leading-relaxed">
                Warning: Confirm quantities against site requirements before disbursement. This action reduces live vault inventory.
              </p>
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-800">
              <button
                type="button"
                onClick={() => navigate('/stock-issues')}
                disabled={isSubmitting}
                className="px-5 py-2.5 rounded-xl border border-neutral-800 text-xs font-semibold text-neutral-300 hover:bg-neutral-800 transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#ff5500] hover:bg-[#e64d00] text-white text-xs font-bold uppercase tracking-wider shadow-lg shadow-orange-500/20 transition disabled:opacity-50"
              >
                <Check className="w-4 h-4" />
                {existing ? 'UPDATE ISSUE' : 'ISSUE MATERIAL'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </PageFrame>
  )
}
