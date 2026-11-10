import { useState, type FormEvent } from 'react'
import { Building2, User, Mail, Building, CreditCard, Loader2, AlertCircle } from 'lucide-react'
import { tenantApi, type SupplierPayload } from '@/services/tenantApi'
import { useAuth } from '@/context/AuthContext'
import { toast } from 'sonner'
import { BottomSheet } from '@/components/ui/bottom-sheet'
import { Input, PhoneField, Textarea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'

interface Props {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export function AddSupplierModal({ isOpen, onClose, onSuccess }: Props) {
  const { tenantSlug, tenantToken } = useAuth()

  const [supplierFirmName, setSupplierFirmName] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [mobileNumber, setMobileNumber] = useState('')
  const [address, setAddress] = useState('')
  const [city, setCity] = useState('')
  const [gstNumber, setGstNumber] = useState('')
  const [status, setStatus] = useState('Active')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!supplierFirmName.trim()) return setError('Firm / Company name is required')
    if (!name.trim()) return setError('Contact person name is required')
    if (!email.trim()) return setError('Email address is required')
    if (!mobileNumber.trim()) return setError('Mobile number is required')
    if (!address.trim()) return setError('Address is required')
    if (!city.trim()) return setError('City is required')
    if (!gstNumber.trim()) return setError('GST number is required')

    setLoading(true)
    try {
      const payload: SupplierPayload = {
        supplierFirmName: supplierFirmName.trim(),
        name: name.trim(),
        email: email.trim().toLowerCase(),
        mobileNumber: mobileNumber.trim(),
        address: address.trim(),
        city: city.trim(),
        gstNumber: gstNumber.trim().toUpperCase(),
        status
      }

      await tenantApi.createSupplier(tenantSlug ?? undefined, tenantToken ?? undefined, payload)
      toast.success(`Supplier "${supplierFirmName}" registered in company database!`)
      onSuccess()
      onClose()
    } catch (err: any) {
      setError(err.message || 'Failed to add supplier')
      toast.error('Failed to add supplier')
    } finally {
      setLoading(false)
    }
  }

  return (
    <BottomSheet
      open={isOpen}
      onClose={onClose}
      title="Add supplier"
      description="Register raw material, cement, steel, or aggregate vendor"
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
              <span>Register vendor</span>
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
          label="Vendor / Firm name"
          required
          value={supplierFirmName}
          onChange={(e) => setSupplierFirmName(e.target.value)}
          placeholder="e.g. UltraTech Cement Distributor"
          leftIcon={<Building2 size={18} />}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Input
            label="Contact person"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Account Manager / Owner"
            leftIcon={<User size={18} />}
          />

          <PhoneField
            label="Mobile number"
            required
            value={mobileNumber}
            onChange={setMobileNumber}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Input
            label="Email address"
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="orders@vendor.com"
            leftIcon={<Mail size={18} />}
          />

          <Input
            label="GSTIN number"
            required
            value={gstNumber}
            onChange={(e) => setGstNumber(e.target.value)}
            placeholder="29ABCDE1234F1Z5"
            leftIcon={<CreditCard size={18} />}
          />
        </div>

        <Textarea
          label="Godown / Warehouse address"
          required
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Dispatch yard or billing address"
          rows={2}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Input
            label="City"
            required
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="e.g. Bengaluru"
            leftIcon={<Building size={18} />}
          />

          <Select
            label="Account status"
            options={[
              { value: 'Active', label: 'Active Vendor' },
              { value: 'Inactive', label: 'Inactive' },
            ]}
            value={status}
            onChange={setStatus}
          />
        </div>
      </form>
    </BottomSheet>
  )
}
