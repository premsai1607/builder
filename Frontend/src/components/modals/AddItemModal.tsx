import { useState, type FormEvent } from 'react'
import { Package, AlertTriangle, Loader2, AlertCircle } from 'lucide-react'
import { tenantApi, type ItemPayload } from '@/services/tenantApi'
import { useAuth } from '@/context/AuthContext'
import { toast } from 'sonner'
import { BottomSheet } from '@/components/ui/bottom-sheet'
import { Input, Textarea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'

interface Props {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

const STOCK_UNITS = [
  'Bags',
  'MT',
  'Nos',
  'CFT',
  'Cum',
  'Litres',
  'Sqft',
  'Kg',
  'Bundles',
  'Unit'
]

export function AddItemModal({ isOpen, onClose, onSuccess }: Props) {
  const { tenantSlug, tenantToken } = useAuth()

  const [name, setName] = useState('')
  const [stockUnit, setStockUnit] = useState('Bags')
  const [reorderLevel, setReorderLevel] = useState('50')
  const [description, setDescription] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!name.trim()) return setError('Material / Item name is required')
    if (!stockUnit) return setError('Unit of measurement is required')

    setLoading(true)
    try {
      const payload: ItemPayload = {
        name: name.trim(),
        stockUnit,
        reorderLevel: parseInt(reorderLevel, 10) || 0,
        description: description.trim() || undefined
      }

      await tenantApi.createItem(tenantSlug ?? undefined, tenantToken ?? undefined, payload)
      toast.success(`Item "${name}" created in company database!`)
      onSuccess()
      onClose()
    } catch (err: any) {
      setError(err.message || 'Failed to add item')
      toast.error('Failed to add item')
    } finally {
      setLoading(false)
    }
  }

  const unitOptions = STOCK_UNITS.map((u) => ({
    value: u,
    label: u
  }))

  return (
    <BottomSheet
      open={isOpen}
      onClose={onClose}
      title="Add material item"
      description="Define construction material, specification, and reorder trigger"
      footer={
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="flex-1 min-h-11 sm:min-h-12 rounded-xl sm:rounded-2xl border border-border bg-card px-4 font-bold text-xs sm:text-sm text-foreground transition hover:bg-muted active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="flex-2 min-h-11 sm:min-h-12 items-center justify-center gap-2 rounded-xl sm:rounded-2xl bg-primary px-5 font-bold text-xs sm:text-sm text-primary-foreground shadow-sm transition hover:opacity-90 active:scale-95 disabled:opacity-50 cursor-pointer flex"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <span>Save item</span>
            )}
          </button>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-2xl flex items-start gap-2.5 text-red-500 dark:text-red-400">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="font-medium text-xs">{error}</span>
          </div>
        )}

        <Input
          label="Material name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Cement OPC 53 Grade"
          leftIcon={<Package size={18} />}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Select
            label="Unit of measure (UOM)"
            required
            options={unitOptions}
            value={stockUnit}
            onChange={setStockUnit}
          />

          <Input
            label="Minimum reorder level"
            required
            type="number"
            value={reorderLevel}
            onChange={(e) => setReorderLevel(e.target.value)}
            placeholder="50"
            hint="Triggers low-stock warning on dashboard"
            leftIcon={<AlertTriangle size={18} />}
          />
        </div>

        <Textarea
          label="Technical specifications / Grade"
          optional
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Brand preferences, IS code, technical grades"
          rows={3}
        />
      </form>
    </BottomSheet>
  )
}
