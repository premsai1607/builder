import { useState } from 'react'
import {
  Calendar,
  Check,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import { useData } from '@/context/DataContext'
import type { IncomeType } from '@/types'

interface AddIncomeModalProps {
  open: boolean
  onClose: () => void
}

const INCOME_TYPES: IncomeType[] = ['Project Income', 'Booking Income']
const PAYMENT_METHODS = ['Cash', 'Bank Transfer', 'Cheque', 'UPI / Online']

export function AddIncomeModal({ open, onClose }: AddIncomeModalProps) {
  const { customers, projects, employees, addIncome } = useData()

  const [incomeType, setIncomeType] = useState<IncomeType>('Project Income')
  const [customerId, setCustomerId] = useState('')
  const [projectId, setProjectId] = useState('')
  const [amount, setAmount] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('Cash')
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [receivedById, setReceivedById] = useState('')
  const [description, setDescription] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!open) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const parsedAmount = parseFloat(amount)
    if (!parsedAmount || parsedAmount <= 0) {
      toast.error('Please enter a valid amount')
      return
    }

    const selectedCust = customers.find((c) => c.id === customerId)
    const selectedProj = projects.find((p) => p.id === projectId)
    const selectedEmp = employees.find((e) => e.id === receivedById)

    setIsSubmitting(true)

    try {
      const newIncome = addIncome({
        incomeType,
        customerId,
        customerName: selectedCust ? (selectedCust.name || selectedCust.customerCode) : 'Client',
        projectId,
        projectName: selectedProj ? selectedProj.name : 'General Project',
        amount: parsedAmount,
        paymentMethod,
        date,
        receivedById,
        receivedByName: selectedEmp ? selectedEmp.name : 'Accounts Team',
        description: description.trim(),
      })

      toast.success(`Income voucher ${newIncome.incomeCode} for ₹${parsedAmount.toLocaleString('en-IN')} added!`)
      onClose()
    } catch {
      toast.error('Failed to add income record')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-[#0e1015] border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-800/80 bg-[#12141a]">
          <div>
            <h2 className="text-base font-bold text-white tracking-wide">Add Income</h2>
            <p className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mt-0.5">
              PLEASE FILL IN THE DETAILS BELOW
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* Row 1: Income Type & Customer */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold tracking-wider text-neutral-300 uppercase">
                INCOME TYPE *
              </label>
              <div className="relative flex items-center bg-[#17191e] border border-neutral-800 rounded-xl px-3.5 py-2.5 focus-within:border-orange-500 transition">
                <select
                  value={incomeType}
                  onChange={(e) => setIncomeType(e.target.value as IncomeType)}
                  required
                  className="w-full bg-transparent text-xs text-white focus:outline-none cursor-pointer appearance-none font-medium"
                >
                  {INCOME_TYPES.map((t) => (
                    <option key={t} value={t} className="bg-[#17191e] text-white">
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold tracking-wider text-neutral-300 uppercase">
                CUSTOMER *
              </label>
              <div className="relative flex items-center bg-[#17191e] border border-neutral-800 rounded-xl px-3.5 py-2.5 focus-within:border-orange-500 transition">
                <select
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  required
                  className="w-full bg-transparent text-xs text-white focus:outline-none cursor-pointer appearance-none"
                >
                  <option value="" className="bg-[#17191e] text-neutral-400">
                    Select Customer...
                  </option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id} className="bg-[#17191e] text-white">
                      {c.name} ({c.phone || c.customerCode})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Row 2: Project */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold tracking-wider text-neutral-300 uppercase">
              PROJECT *
            </label>
            <div className="relative flex items-center bg-[#17191e] border border-neutral-800 rounded-xl px-3.5 py-2.5 focus-within:border-orange-500 transition">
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

          {/* Row 3: Amount, Payment Method, Date */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold tracking-wider text-neutral-300 uppercase">
                AMOUNT (₹) *
              </label>
              <div className="relative flex items-center bg-[#17191e] border border-neutral-800 rounded-xl px-3 py-2.5 focus-within:border-orange-500 transition">
                <span className="text-neutral-500 text-xs mr-1 font-bold">₹</span>
                <input
                  type="number"
                  min="0.01"
                  step="any"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  required
                  className="w-full bg-transparent text-xs text-white placeholder-neutral-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold tracking-wider text-neutral-300 uppercase">
                PAYMENT METHOD *
              </label>
              <div className="relative flex items-center bg-[#17191e] border border-neutral-800 rounded-xl px-3 py-2.5 focus-within:border-orange-500 transition">
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  required
                  className="w-full bg-transparent text-xs text-white focus:outline-none cursor-pointer appearance-none font-medium"
                >
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m} value={m} className="bg-[#17191e] text-white">
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold tracking-wider text-neutral-300 uppercase">
                DATE *
              </label>
              <div className="relative flex items-center bg-[#17191e] border border-neutral-800 rounded-xl px-3 py-2.5 focus-within:border-orange-500 transition">
                <Calendar className="w-4 h-4 text-neutral-400 shrink-0 mr-1.5" />
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="w-full bg-transparent text-xs text-white focus:outline-none [color-scheme:dark]"
                />
              </div>
            </div>
          </div>

          {/* Row 4: Received By */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold tracking-wider text-neutral-300 uppercase">
              RECEIVED BY
            </label>
            <div className="relative flex items-center bg-[#17191e] border border-neutral-800 rounded-xl px-3.5 py-2.5 focus-within:border-orange-500 transition">
              <select
                value={receivedById}
                onChange={(e) => setReceivedById(e.target.value)}
                className="w-full bg-transparent text-xs text-white focus:outline-none cursor-pointer appearance-none"
              >
                <option value="" className="bg-[#17191e] text-neutral-400">
                  Select Employee...
                </option>
                {employees.map((e) => (
                  <option key={e.id} value={e.id} className="bg-[#17191e] text-white">
                    {e.name} ({e.designation || 'Staff'})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 5: Description */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold tracking-wider text-neutral-300 uppercase">
              DESCRIPTION
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter description..."
              className="w-full bg-[#17191e] border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-orange-500 transition"
            />
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-800">
            <button
              type="button"
              onClick={onClose}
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
              Add Income
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
