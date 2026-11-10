import { useState, useEffect } from 'react'
import {
  Banknote,
  Calendar,
  Check,
  CreditCard,
  GitFork,
  User,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import { useData } from '@/context/DataContext'
import type { PaymentType } from '@/types'

interface AddPaymentModalProps {
  open: boolean
  onClose: () => void
}

const PAYMENT_METHODS = [
  'BANK TRANSFER',
  'CASH',
  'CHEQUE',
  'UPI / ONLINE',
]

export function AddPaymentModal({ open, onClose }: AddPaymentModalProps) {
  const { suppliers, employees, contractors, projects, addPayment } = useData()

  const [paymentType, setPaymentType] = useState<PaymentType>('Supplier')
  const [targetAccountId, setTargetAccountId] = useState('')
  const [amount, setAmount] = useState('')
  const [transactionDate, setTransactionDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [budgetAllocation, setBudgetAllocation] = useState('General Overhead')
  const [paymentMethod, setPaymentMethod] = useState('BANK TRANSFER')
  const [transactionNarrative, setTransactionNarrative] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Reset target account when payment type changes
  useEffect(() => {
    if (paymentType === 'Supplier') {
      setTargetAccountId(suppliers[0]?.id || '')
    } else if (paymentType === 'Employee') {
      setTargetAccountId(employees[0]?.id || '')
    } else if (paymentType === 'Contractor') {
      setTargetAccountId(contractors[0]?.id || '')
    }
  }, [paymentType, suppliers, employees, contractors])

  if (!open) return null

  const getRecipientName = () => {
    if (paymentType === 'Supplier') {
      const sup = suppliers.find((s) => s.id === targetAccountId)
      return sup ? (sup.vendorName || sup.contactPerson) : 'Supplier'
    }
    if (paymentType === 'Employee') {
      const emp = employees.find((e) => e.id === targetAccountId)
      return emp ? emp.name : 'Employee'
    }
    if (paymentType === 'Contractor') {
      const cnt = contractors.find((c) => c.id === targetAccountId)
      return cnt ? (cnt.companyName || cnt.contactPerson) : 'Contractor'
    }
    return 'Recipient'
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const parsedAmount = parseFloat(amount)
    if (!parsedAmount || parsedAmount <= 0) {
      toast.error('Please enter a valid disbursement amount')
      return
    }

    if (!targetAccountId) {
      toast.error(`Please select a target ${paymentType.toLowerCase()} account`)
      return
    }

    setIsSubmitting(true)

    try {
      const targetAccountName = getRecipientName()
      const newPayment = addPayment({
        paymentType,
        targetAccountId,
        targetAccountName,
        amount: parsedAmount,
        transactionDate,
        budgetAllocation,
        paymentMethod,
        transactionNarrative: transactionNarrative.trim(),
      })

      toast.success(`Payment voucher ${newPayment.paymentCode} for ₹${parsedAmount.toLocaleString('en-IN')} added successfully!`)
      onClose()
    } catch {
      toast.error('Failed to record financial disbursement')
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
            <h2 className="text-base font-bold text-white tracking-wide">Add Payment</h2>
            <p className="text-[11px] font-semibold text-orange-500 uppercase tracking-wider mt-0.5">
              EXECUTE A NEW FINANCIAL TRANSACTION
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
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Payment Type Selector Pills */}
          <div className="flex items-center p-1 bg-[#17191e] border border-neutral-800 rounded-full max-w-md mx-auto">
            {(['Supplier', 'Employee', 'Contractor'] as PaymentType[]).map((type) => {
              const active = paymentType === type
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setPaymentType(type)}
                  className={`flex-1 py-2 px-3 text-xs font-bold uppercase tracking-wider rounded-full transition-all text-center ${
                    active
                      ? 'bg-[#ff5500] text-white shadow-md shadow-orange-500/30'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  {type}
                </button>
              )
            })}
          </div>

          {/* Target Account Selector */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold tracking-wider text-neutral-300 uppercase">
              TARGET ACCOUNT *
            </label>
            <div className="relative flex items-center bg-[#17191e] border border-neutral-800 rounded-xl px-3.5 py-2.5 focus-within:border-orange-500 transition">
              <User className="w-4 h-4 text-orange-500 shrink-0 mr-2.5" />
              <select
                value={targetAccountId}
                onChange={(e) => setTargetAccountId(e.target.value)}
                required
                className="w-full bg-transparent text-xs text-white focus:outline-none cursor-pointer appearance-none"
              >
                <option value="" className="bg-[#17191e] text-neutral-400">
                  Select Recipient...
                </option>
                {paymentType === 'Supplier' &&
                  suppliers.map((s) => (
                    <option key={s.id} value={s.id} className="bg-[#17191e] text-white">
                      {s.vendorName} ({s.category || 'Supplier'})
                    </option>
                  ))}
                {paymentType === 'Employee' &&
                  employees.map((e) => (
                    <option key={e.id} value={e.id} className="bg-[#17191e] text-white">
                      {e.name} ({e.designation || 'Staff'})
                    </option>
                  ))}
                {paymentType === 'Contractor' &&
                  contractors.map((c) => (
                    <option key={c.id} value={c.id} className="bg-[#17191e] text-white">
                      {c.companyName} - {c.contactPerson} ({c.category || 'Contractor'})
                    </option>
                  ))}
              </select>
            </div>
          </div>

          {/* Amount & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold tracking-wider text-neutral-300 uppercase">
                AMOUNT (₹) *
              </label>
              <div className="relative flex items-center bg-[#17191e] border border-neutral-800 rounded-xl px-3.5 py-2.5 focus-within:border-orange-500 transition">
                <Banknote className="w-4 h-4 text-orange-500 shrink-0 mr-2.5" />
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
                TRANSACTION DATE *
              </label>
              <div className="relative flex items-center bg-[#17191e] border border-neutral-800 rounded-xl px-3.5 py-2.5 focus-within:border-orange-500 transition">
                <Calendar className="w-4 h-4 text-orange-500 shrink-0 mr-2.5" />
                <input
                  type="date"
                  value={transactionDate}
                  onChange={(e) => setTransactionDate(e.target.value)}
                  required
                  className="w-full bg-transparent text-xs text-white focus:outline-none [color-scheme:dark]"
                />
              </div>
            </div>
          </div>

          {/* Budget Allocation & Payment Method */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold tracking-wider text-neutral-300 uppercase">
                BUDGET ALLOCATION
              </label>
              <div className="relative flex items-center bg-[#17191e] border border-neutral-800 rounded-xl px-3.5 py-2.5 focus-within:border-orange-500 transition">
                <GitFork className="w-4 h-4 text-orange-500 shrink-0 mr-2.5" />
                <select
                  value={budgetAllocation}
                  onChange={(e) => setBudgetAllocation(e.target.value)}
                  className="w-full bg-transparent text-xs text-white focus:outline-none cursor-pointer appearance-none"
                >
                  <option value="General Overhead" className="bg-[#17191e] text-white">
                    General Overhead
                  </option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.name} className="bg-[#17191e] text-white">
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold tracking-wider text-neutral-300 uppercase">
                PAYMENT METHOD *
              </label>
              <div className="relative flex items-center bg-[#17191e] border border-neutral-800 rounded-xl px-3.5 py-2.5 focus-within:border-orange-500 transition">
                <CreditCard className="w-4 h-4 text-orange-500 shrink-0 mr-2.5" />
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  required
                  className="w-full bg-transparent text-xs text-white focus:outline-none cursor-pointer appearance-none font-bold"
                >
                  {PAYMENT_METHODS.map((method) => (
                    <option key={method} value={method} className="bg-[#17191e] text-white">
                      {method}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Transaction Narrative */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold tracking-wider text-neutral-300 uppercase">
              TRANSACTION NARRATIVE
            </label>
            <textarea
              rows={3}
              value={transactionNarrative}
              onChange={(e) => setTransactionNarrative(e.target.value)}
              placeholder="Describe the purpose of this financial disbursement..."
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
              ADD PAYMENT
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
