import { useState, type FormEvent } from 'react'
import { User, Landmark, Loader2, AlertCircle } from 'lucide-react'
import { tenantApi, type EmployeePayload } from '@/services/tenantApi'
import { useAuth } from '@/context/AuthContext'
import { toast } from 'sonner'
import { BottomSheet } from '@/components/ui/bottom-sheet'
import { Input, PhoneField, DateField, Textarea, MoneyField } from '@/components/ui/input'
import { Select } from '@/components/ui/select'

interface Props {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

export function AddEmployeeModal({ isOpen, onClose, onSuccess }: Props) {
  const { tenantSlug, tenantToken } = useAuth()

  // Personal Info
  const [employeeId, setEmployeeId] = useState(() => `EMP-${Math.floor(100 + Math.random() * 900)}`)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('Staff@123!')
  const [phone, setPhone] = useState('')
  const [designation, setDesignation] = useState('')
  const [department, setDepartment] = useState('')
  const [joiningDate, setJoiningDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [experience, setExperience] = useState('')
  const [salary, setSalary] = useState('')
  const [address, setAddress] = useState('')
  const [emergencyContact, setEmergencyContact] = useState('')
  const [qualifications, setQualifications] = useState('')

  // Bank Info
  const [bankName, setBankName] = useState('')
  const [accountNumber, setAccountNumber] = useState('')
  const [ifscCode, setIfscCode] = useState('')
  const [branchName, setBranchName] = useState('')
  const [panNumber, setPanNumber] = useState('')
  const [aadharNumber, setAadharNumber] = useState('')

  // Status
  const [status, setStatus] = useState('Active')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleAutoId = () => {
    setEmployeeId(`EMP-${Math.floor(100 + Math.random() * 900)}`)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!name.trim()) return setError('Name is required')
    if (!email.trim()) return setError('Email is required')
    if (!password.trim() || password.length < 6) return setError('Password must be at least 6 characters')
    if (!phone.trim()) return setError('Phone is required')
    if (!joiningDate) return setError('Joining Date is required')

    setLoading(true)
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
      }

      await tenantApi.createEmployee(tenantSlug ?? undefined, tenantToken ?? undefined, payload)
      toast.success(`Employee "${name}" registered in company database!`)
      onSuccess()
      onClose()
    } catch (err: any) {
      setError(err.message || 'Failed to add employee')
      toast.error('Failed to add employee')
    } finally {
      setLoading(false)
    }
  }

  return (
    <BottomSheet
      open={isOpen}
      onClose={onClose}
      title="Add employee"
      description="Register new site engineer, manager, or office staff"
      maxWidth="sm:max-w-xl"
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
              <span>Register staff</span>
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

        {/* Employee ID & Name Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="relative">
            <Input
              label="Employee ID"
              required
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              placeholder="EMP-101"
            />
            <button
              type="button"
              onClick={handleAutoId}
              className="absolute right-2 top-8 px-2.5 py-1 rounded-lg bg-primary text-[10px] font-bold text-white hover:opacity-90 transition cursor-pointer"
            >
              AUTO
            </button>
          </div>

          <Input
            label="Full name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Ramesh Patil"
            leftIcon={<User size={18} />}
          />
        </div>

        {/* Email & Phone Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Input
            label="Corporate email"
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ramesh@company.com"
          />

          <PhoneField
            label="Contact phone"
            required
            value={phone}
            onChange={setPhone}
          />
        </div>

        {/* Password & Designation Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Input
            label="Login password"
            required
            secret
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Default: Staff@123!"
          />

          <Input
            label="Designation / Role"
            optional
            value={designation}
            onChange={(e) => setDesignation(e.target.value)}
            placeholder="Site Engineer / Project Manager"
          />
        </div>

        {/* Department & Joining Date Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Input
            label="Department"
            optional
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            placeholder="Civil / Accounts / Sales"
          />

          <DateField
            label="Joining date"
            required
            value={joiningDate}
            onChange={setJoiningDate}
          />
        </div>

        {/* Salary & Experience Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <MoneyField
            label="Monthly salary"
            optional
            value={salary}
            onChange={setSalary}
            placeholder="45,000"
          />

          <Input
            label="Years of experience"
            optional
            value={experience}
            onChange={(e) => setExperience(e.target.value)}
            placeholder="e.g. 5 Years"
          />

          <Input
            label="Qualifications"
            optional
            value={qualifications}
            onChange={(e) => setQualifications(e.target.value)}
            placeholder="e.g. B.Tech Civil / MBA"
          />
        </div>

        {/* Bank & Tax Details Accordion / Sub-card */}
        <div className="rounded-2xl border border-border bg-card/60 p-4 space-y-3.5">
          <div className="flex items-center gap-2">
            <Landmark size={18} className="text-primary" />
            <span className="font-bold text-xs uppercase tracking-wider text-foreground">Bank & Identity Details</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Bank name"
              optional
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              placeholder="e.g. HDFC Bank"
            />

            <Input
              label="Account number"
              optional
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              placeholder="12-16 digits"
            />

            <Input
              label="IFSC code"
              optional
              value={ifscCode}
              onChange={(e) => setIfscCode(e.target.value)}
              placeholder="HDFC0001234"
            />

            <Input
              label="Branch"
              optional
              value={branchName}
              onChange={(e) => setBranchName(e.target.value)}
              placeholder="Indiranagar Branch"
            />

            <Input
              label="PAN number"
              optional
              value={panNumber}
              onChange={(e) => setPanNumber(e.target.value)}
              placeholder="ABCDE1234F"
            />

            <Input
              label="Aadhaar number"
              optional
              value={aadharNumber}
              onChange={(e) => setAadharNumber(e.target.value)}
              placeholder="12 digits"
            />
          </div>
        </div>

        {/* Address & Emergency Contact */}
        <Textarea
          label="Residential address"
          optional
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Permanent or current address"
          rows={2}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Input
            label="Emergency contact phone"
            optional
            value={emergencyContact}
            onChange={(e) => setEmergencyContact(e.target.value)}
            placeholder="Kin phone number"
          />

          <Select
            label="Account status"
            options={[
              { value: 'Active', label: 'Active (Can login)' },
              { value: 'Inactive', label: 'Inactive' },
              { value: 'Pending', label: 'Pending Onboarding' },
            ]}
            value={status}
            onChange={setStatus}
          />
        </div>
      </form>
    </BottomSheet>
  )
}
