import { useState, type FormEvent } from 'react'
import { User, Mail, Phone, Building, AlertCircle, Loader2 } from 'lucide-react'
import { tenantApi, type CustomerPayload } from '@/services/tenantApi'
import { useAuth } from '@/context/AuthContext'
import { toast } from 'sonner'
import { BottomSheet } from '@/components/ui/bottom-sheet'
import { Input, PhoneField, Textarea } from '@/components/ui/input'

interface Props {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export function AddCustomerModal({ isOpen, onClose, onSuccess }: Props) {
  const { tenantSlug, tenantToken } = useAuth()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [mobileNumber, setMobileNumber] = useState('')
  const [address, setAddress] = useState('')
  const [city, setCity] = useState('')
  const [referredBy, setReferredBy] = useState('')
  const [referredPhone, setReferredPhone] = useState('')
  const [additionalNotes, setAdditionalNotes] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!name.trim()) return setError('Full name is required')
    if (!email.trim()) return setError('Email address is required')
    if (!mobileNumber.trim()) return setError('Enter a valid 10-digit mobile number')
    if (!address.trim()) return setError('Address is required')
    if (!city.trim()) return setError('City is required')
    if (!referredBy.trim()) return setError('Referred By is required')
    if (!referredPhone.trim()) return setError('Referred Phone is required')

    setLoading(true)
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
      }

      await tenantApi.createCustomer(tenantSlug ?? undefined, tenantToken ?? undefined, payload)
      toast.success(`Customer "${name}" added to company database!`)
      onSuccess()
      onClose()
    } catch (err: any) {
      setError(err.message || 'Failed to add customer')
      toast.error('Failed to add customer')
    } finally {
      setLoading(false)
    }
  }

  return (
    <BottomSheet
      open={isOpen}
      onClose={onClose}
      title="Add customer"
      description="Enter customer details to register in your directory"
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
              <span>Save customer</span>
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

        {/* Full Name */}
        <Input
          label="Full name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Suresh Kumar"
          leftIcon={<User size={18} />}
        />

        {/* Mobile Number with +91 Country Code */}
        <PhoneField
          label="Mobile number"
          required
          value={mobileNumber}
          onChange={setMobileNumber}
          countryCode="+91"
          hint="We will use this to send booking and milestone alerts"
        />

        {/* Email */}
        <Input
          label="Email"
          required
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@example.com"
          leftIcon={<Mail size={18} />}
        />

        {/* Address */}
        <Textarea
          label="Address"
          required
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Full residential or billing address"
          rows={2}
        />

        {/* City */}
        <Input
          label="City"
          required
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="e.g. Bengaluru, Hyderabad"
          leftIcon={<Building size={18} />}
        />

        {/* Referral Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
          <Input
            label="Referred by"
            required
            value={referredBy}
            onChange={(e) => setReferredBy(e.target.value)}
            placeholder="Agent / Relative / Self"
            leftIcon={<User size={18} />}
          />

          <Input
            label="Referred phone"
            required
            type="tel"
            value={referredPhone}
            onChange={(e) => setReferredPhone(e.target.value)}
            placeholder="Contact number"
            leftIcon={<Phone size={18} />}
          />
        </div>

        {/* Additional Notes */}
        <Textarea
          label="Additional notes"
          optional
          value={additionalNotes}
          onChange={(e) => setAdditionalNotes(e.target.value)}
          placeholder="Special requirements, unit preferences, or follow-up notes"
          rows={2}
        />
      </form>
    </BottomSheet>
  )
}
