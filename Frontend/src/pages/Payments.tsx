import { useState, useMemo } from 'react'
import {
  Banknote,
  Building2,
  Calendar,
  CreditCard,
  HardHat,
  Package,
  Plus,
  Search,
  Users,
} from 'lucide-react'
import { toast } from 'sonner'
import { AddPaymentModal } from '@/components/modals/AddPaymentModal'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { DetailDrawer, DetailRow } from '@/components/ui/detail-drawer'
import { EmptyState, PageFrame } from '@/components/ui/empty-state'
import { Fab, PageHeader } from '@/components/ui/page-header'
import { RowMenu } from '@/components/ui/row-menu'
import { useData } from '@/context/DataContext'
import { formatInr } from '@/lib/format'
import type { Payment, PaymentType } from '@/types'

export function Payments() {
  const { payments, deletePayment } = useData()

  const [query, setQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState<'All' | PaymentType>('All')
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Payment | null>(null)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)

  // Filtered payments
  const filtered = useMemo(() => {
    return payments.filter((p) => {
      if (typeFilter !== 'All' && p.paymentType !== typeFilter) return false
      if (query.trim()) {
        const q = query.toLowerCase()
        const match =
          p.paymentCode.toLowerCase().includes(q) ||
          p.targetAccountName.toLowerCase().includes(q) ||
          p.budgetAllocation.toLowerCase().includes(q) ||
          p.paymentMethod.toLowerCase().includes(q) ||
          p.transactionNarrative.toLowerCase().includes(q)
        if (!match) return false
      }
      return true
    })
  }, [payments, typeFilter, query])

  // KPIs
  const stats = useMemo(() => {
    const totalAmount = payments.reduce((sum, p) => sum + (p.amount || 0), 0)
    const supplierTotal = payments
      .filter((p) => p.paymentType === 'Supplier')
      .reduce((sum, p) => sum + (p.amount || 0), 0)
    const contractorTotal = payments
      .filter((p) => p.paymentType === 'Contractor')
      .reduce((sum, p) => sum + (p.amount || 0), 0)
    const employeeTotal = payments
      .filter((p) => p.paymentType === 'Employee')
      .reduce((sum, p) => sum + (p.amount || 0), 0)

    return { totalAmount, supplierTotal, contractorTotal, employeeTotal }
  }, [payments])

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return
    deletePayment(deleteTarget.id)
    toast.success(`Payment voucher ${deleteTarget.paymentCode} deleted.`)
    if (selectedPayment?.id === deleteTarget.id) {
      setSelectedPayment(null)
    }
    setDeleteTarget(null)
  }

  return (
    <PageFrame>
      <PageHeader
        title="Payments (Disbursements)"
        description="Execute, track, and reconcile company disbursements across suppliers, sub-contractors, and employees."
      >
        <Button variant="primary" onClick={() => setIsAddModalOpen(true)}>
          <Plus size={16} className="mr-1.5" />
          Add Payment
        </Button>
      </PageHeader>

      {/* KPI Cards */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium uppercase tracking-wider">Total Disbursed</span>
            <Banknote size={18} className="text-primary-dark" />
          </div>
          <p className="mt-2 text-2xl font-bold text-foreground">{formatInr(stats.totalAmount)}</p>
          <span className="text-xs text-muted-foreground">{payments.length} transactions total</span>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium uppercase tracking-wider">Supplier Payouts</span>
            <Package size={18} className="text-blue-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-blue-600 dark:text-blue-400">
            {formatInr(stats.supplierTotal)}
          </p>
          <span className="text-xs text-muted-foreground">Material procurement bills</span>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium uppercase tracking-wider">Contractor Debits</span>
            <HardHat size={18} className="text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-amber-600 dark:text-amber-400">
            {formatInr(stats.contractorTotal)}
          </p>
          <span className="text-xs text-muted-foreground">Labor & execution contracts</span>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium uppercase tracking-wider">Payroll / Employees</span>
            <Users size={18} className="text-emerald-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {formatInr(stats.employeeTotal)}
          </p>
          <span className="text-xs text-muted-foreground">Salaries & staff claims</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-muted/50 rounded-xl border border-border">
          {(['All', 'Supplier', 'Employee', 'Contractor'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                typeFilter === t
                  ? 'bg-primary text-white shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {t} {t !== 'All' ? `(${payments.filter((p) => p.paymentType === t).length})` : ''}
            </button>
          ))}
        </div>

        <div className="relative min-w-[260px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search payments, payee, project..."
            className="w-full rounded-xl border border-border bg-card pl-9 pr-4 py-2 text-xs text-foreground placeholder-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
      </div>

      {/* Table / List View */}
      {filtered.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No payments found"
            description={
              query || typeFilter !== 'All'
                ? 'Try adjusting your search criteria.'
                : 'No payments have been recorded yet.'
            }
            actionLabel="Add Payment"
            onAction={() => setIsAddModalOpen(true)}
          />
        </div>
      ) : (
        <div className="mt-6 overflow-hidden rounded-xl border border-border bg-card shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Voucher # / Date</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Recipient Account</th>
                  <th className="px-4 py-3">Budget Allocation</th>
                  <th className="px-4 py-3">Payment Method</th>
                  <th className="px-4 py-3 text-right">Disbursed Amount</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((p) => (
                  <tr
                    key={p.id}
                    onClick={() => setSelectedPayment(p)}
                    className="cursor-pointer transition-colors hover:bg-muted/30"
                  >
                    <td className="px-4 py-3.5">
                      <div className="font-mono font-semibold text-foreground">{p.paymentCode}</div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Calendar size={12} />
                        {p.transactionDate}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                          p.paymentType === 'Supplier'
                            ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                            : p.paymentType === 'Contractor'
                              ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                              : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {p.paymentType}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-foreground">
                      {p.targetAccountName}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Building2 size={12} />
                        {p.budgetAllocation}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-foreground font-medium">
                      <span className="flex items-center gap-1.5">
                        <CreditCard size={13} className="text-primary" />
                        {p.paymentMethod}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold text-foreground">
                      {formatInr(p.amount)}
                    </td>
                    <td className="px-4 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                      <RowMenu
                        label={`Actions for ${p.paymentCode}`}
                        items={[
                          { label: 'View Voucher Details', onSelect: () => setSelectedPayment(p) },
                          {
                            label: 'Delete Voucher',
                            destructive: true,
                            onSelect: () => setDeleteTarget(p),
                          },
                        ]}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Slide-out Drawer */}
      <DetailDrawer
        open={Boolean(selectedPayment)}
        onClose={() => setSelectedPayment(null)}
        title={selectedPayment ? `${selectedPayment.paymentCode} • ${selectedPayment.paymentType} Payment` : ''}
      >
        {selectedPayment && (
          <div className="space-y-6">
            <div className="rounded-xl border border-border bg-muted/30 p-4">
              <span className="text-xs text-muted-foreground">Disbursed Amount</span>
              <p className="text-2xl font-black text-primary-dark mt-1">
                {formatInr(selectedPayment.amount)}
              </p>
            </div>

            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Transaction Particulars
              </h4>
              <div className="rounded-xl border border-border bg-card p-4 space-y-2.5">
                <DetailRow label="Voucher Code" value={selectedPayment.paymentCode} />
                <DetailRow label="Payment Category" value={selectedPayment.paymentType} />
                <DetailRow label="Recipient / Account" value={selectedPayment.targetAccountName} />
                <DetailRow label="Transaction Date" value={selectedPayment.transactionDate} />
                <DetailRow label="Budget Allocation" value={selectedPayment.budgetAllocation} />
                <DetailRow label="Payment Method" value={selectedPayment.paymentMethod} />
              </div>
            </div>

            {selectedPayment.transactionNarrative && (
              <div>
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Transaction Narrative & Notes
                </h4>
                <div className="rounded-xl border border-border bg-card p-4">
                  <p className="text-xs text-foreground leading-relaxed">
                    {selectedPayment.transactionNarrative}
                  </p>
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
              <Button variant="danger" onClick={() => setDeleteTarget(selectedPayment)}>
                Delete Payment Voucher
              </Button>
            </div>
          </div>
        )}
      </DetailDrawer>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete Payment Voucher ${deleteTarget?.paymentCode}?`}
        message={`Are you sure you want to delete this payment record of ${formatInr(deleteTarget?.amount || 0)} made to ${deleteTarget?.targetAccountName}?`}
        confirmLabel="Delete Voucher"
        onConfirm={handleDeleteConfirm}
        onClose={() => setDeleteTarget(null)}
      />

      <Fab label="Add payment" onClick={() => setIsAddModalOpen(true)} />

      {/* Add Payment Modal */}
      <AddPaymentModal open={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} />
    </PageFrame>
  )
}
