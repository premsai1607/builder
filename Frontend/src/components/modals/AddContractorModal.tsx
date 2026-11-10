import { useState, type FormEvent } from 'react'
import { User, Mail, CreditCard, Loader2, AlertCircle } from 'lucide-react'
import { tenantApi, type ContractorPayload } from '@/services/tenantApi'
import { useAuth } from '@/context/AuthContext'
import { toast } from 'sonner'
import { BottomSheet } from '@/components/ui/bottom-sheet'
import { Input, PhoneField, Textarea } from '@/components/ui/input'

interface Props {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export function AddContractorModal({ isOpen, onClose, onSuccess }: Props) {
  const { tenantSlug, tenantToken } = useAuth()

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [panNumber, setPanNumber] = useState('')
  const [address, setAddress] = useState('')
  const [description, setDescription] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!name.trim()) return setError('Agency / Contractor name is required')
    if (!phone.trim()) return setError('Phone is required')
    if (!email.trim()) return setError('Email is required')
    if (!panNumber.trim()) return setError('PAN number is required')
    if (!address.trim()) return setError('Address is required')

    setLoading(true)
    try {
      const payload: ContractorPayload = {
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim().toLowerCase(),
        panNumber: panNumber.trim().toUpperCase(),
        address: address.trim(),
        description: description.trim() || undefined,
        status: 'Active'
      }

      await tenantApi.createContractor(tenantSlug ?? undefined, tenantToken ?? undefined, payload)
      toast.success(`Contractor "${name}" registered in company database!`)
      onSuccess()
      onClose()
    } catch (err: any) {
      setError(err.message || 'Failed to add contractor')
      toast.error('Failed to add contractor')
    } finally {
      setLoading(false)
    }
  }

  return (
    <BottomSheet
      open={isOpen}
      onClose={onClose}
      title="Add contractor"
      description="Register specialized civil, MEP, or finishing contractors"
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
              <span>Register contractor</span>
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
          label="Agency / Contractor name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Apex Electricals & MEP"
          leftIcon={<User size={18} />}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <PhoneField
            label="Mobile number"
            required
            value={phone}
            onChange={setPhone}
          />

          <Input
            label="Email address"
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="contact@agency.com"
            leftIcon={<Mail size={18} />}
          />
        </div>

        <Input
          label="PAN number"
          required
          value={panNumber}
          onChange={(e) => setPanNumber(e.target.value)}
          placeholder="AAAPA1234K"
          leftIcon={<CreditCard size={18} />}
        />

        <Textarea
          label="Office address"
          required
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Official registered address"
          rows={2}
        />

        <Textarea
          label="Specialization & scope"
          optional
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="e.g. RCC Works, Tile Laying, Electrical Wiring"
          rows={2}
        />
      </form>
    </BottomSheet>
  )
}
