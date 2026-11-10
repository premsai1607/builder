import { useState, useMemo } from 'react'
import {
  ArrowDownLeft,
  Building2,
  Calendar,
  CreditCard,
  Plus,
  Search,
  User,
  Wallet,
} from 'lucide-react'
import { toast } from 'sonner'
import { AddIncomeModal } from '@/components/modals/AddIncomeModal'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { DetailDrawer, DetailRow } from '@/components/ui/detail-drawer'
import { EmptyState, PageFrame } from '@/components/ui/empty-state'
import { Fab, PageHeader } from '@/components/ui/page-header'
import { RowMenu } from '@/components/ui/row-menu'
import { useData } from '@/context/DataContext'
import { formatInr } from '@/lib/format'
import type { Income, IncomeType } from '@/types'

export function IncomePage() {
  const { incomes, deleteIncome } = useData()

  const [query, setQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState<'All' | IncomeType>('All')
  const [selectedIncome, setSelectedIncome] = useState<Income | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Income | null>(null)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)

  const filtered = useMemo(() => {
    return incomes.filter((i) => {
      if (typeFilter !== 'All' && i.incomeType !== typeFilter) return false
      if (query.trim()) {
        const q = query.toLowerCase()
        const match =
          i.incomeCode.toLowerCase().includes(q) ||
          i.customerName.toLowerCase().includes(q) ||
          i.projectName.toLowerCase().includes(q) ||
          i.paymentMethod.toLowerCase().includes(q) ||
          i.receivedByName.toLowerCase().includes(q) ||
          i.description.toLowerCase().includes(q)
        if (!match) return false
      }
      return true
    })
  }, [incomes, typeFilter, query])

  const stats = useMemo(() => {
    const totalAmount = incomes.reduce((sum, i) => sum + (i.amount || 0), 0)
    const projectIncomeTotal = incomes
      .filter((i) => i.incomeType === 'Project Income')
      .reduce((sum, i) => sum + (i.amount || 0), 0)
    const bookingIncomeTotal = incomes
      .filter((i) => i.incomeType === 'Booking Income')
      .reduce((sum, i) => sum + (i.amount || 0), 0)

    return { totalAmount, projectIncomeTotal, bookingIncomeTotal }
  }, [incomes])

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return
    deleteIncome(deleteTarget.id)
    toast.success(`Income voucher ${deleteTarget.incomeCode} deleted.`)
    if (selectedIncome?.id === deleteTarget.id) {
      setSelectedIncome(null)
    }
    setDeleteTarget(null)
  }

  return (
    <PageFrame>
      <PageHeader
        title="Income & Collections"
        description="Monitor incoming receipts from customer booking advances, construction milestones, and project revenue."
      >
        <Button variant="primary" onClick={() => setIsAddModalOpen(true)}>
          <Plus size={16} className="mr-1.5" />
          Add Income
        </Button>
      </PageHeader>

      {/* KPI Cards */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium uppercase tracking-wider">Total Inflow</span>
            <ArrowDownLeft size={18} className="text-emerald-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {formatInr(stats.totalAmount)}
          </p>
          <span className="text-xs text-muted-foreground">{incomes.length} receipts recorded</span>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium uppercase tracking-wider">Project Incomes</span>
            <Building2 size={18} className="text-primary-dark" />
          </div>
          <p className="mt-2 text-2xl font-bold text-foreground">
            {formatInr(stats.projectIncomeTotal)}
          </p>
          <span className="text-xs text-muted-foreground">Milestones & progress billings</span>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium uppercase tracking-wider">Booking Advances</span>
            <Wallet size={18} className="text-blue-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-blue-600 dark:text-blue-400">
            {formatInr(stats.bookingIncomeTotal)}
          </p>
          <span className="text-xs text-muted-foreground">Unit booking tokens & deposits</span>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-muted/50 rounded-xl border border-border">
          {(['All', 'Project Income', 'Booking Income'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                typeFilter === t
                  ? 'bg-primary text-white shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {t} {t !== 'All' ? `(${incomes.filter((i) => i.incomeType === t).length})` : ''}
            </button>
          ))}
        </div>

        <div className="relative min-w-[260px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search income, customer, project..."
            className="w-full rounded-xl border border-border bg-card pl-9 pr-4 py-2 text-xs text-foreground placeholder-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
      </div>

      {/* List / Table */}
      {filtered.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No income records found"
            description={
              query || typeFilter !== 'All'
                ? 'Try adjusting your search criteria.'
                : 'No income transactions have been added yet.'
            }
            actionLabel="Add Income"
            onAction={() => setIsAddModalOpen(true)}
          />
        </div>
      ) : (
        <div className="mt-6 overflow-hidden rounded-xl border border-border bg-card shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Receipt # / Date</th>
                  <th className="px-4 py-3">Income Type</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Project Site</th>
                  <th className="px-4 py-3">Payment Method</th>
                  <th className="px-4 py-3">Received By</th>
                  <th className="px-4 py-3 text-right">Amount Received</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((inc) => (
                  <tr
                    key={inc.id}
                    onClick={() => setSelectedIncome(inc)}
                    className="cursor-pointer transition-colors hover:bg-muted/30"
                  >
                    <td className="px-4 py-3.5">
                      <div className="font-mono font-semibold text-foreground">{inc.incomeCode}</div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Calendar size={12} />
                        {inc.date}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                          inc.incomeType === 'Booking Income'
                            ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                            : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {inc.incomeType}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-foreground">
                      {inc.customerName}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Building2 size={12} />
                        {inc.projectName}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-foreground">
                      <span className="flex items-center gap-1.5">
                        <CreditCard size={13} className="text-primary" />
                        {inc.paymentMethod}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <User size={12} />
                        {inc.receivedByName}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold text-emerald-600 dark:text-emerald-400">
                      +{formatInr(inc.amount)}
                    </td>
                    <td className="px-4 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                      <RowMenu
                        label={`Actions for ${inc.incomeCode}`}
                        items={[
                          { label: 'View Receipt Details', onSelect: () => setSelectedIncome(inc) },
                          {
                            label: 'Delete Record',
                            destructive: true,
                            onSelect: () => setDeleteTarget(inc),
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
        open={Boolean(selectedIncome)}
        onClose={() => setSelectedIncome(null)}
        title={selectedIncome ? `${selectedIncome.incomeCode} • ${selectedIncome.incomeType}` : ''}
      >
        {selectedIncome && (
          <div className="space-y-6">
            <div className="rounded-xl border border-border bg-emerald-500/10 p-4">
              <span className="text-xs text-emerald-700 dark:text-emerald-300 font-semibold uppercase">
                Received Amount
              </span>
              <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
                {formatInr(selectedIncome.amount)}
              </p>
            </div>

            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Receipt Particulars
              </h4>
              <div className="rounded-xl border border-border bg-card p-4 space-y-2.5">
                <DetailRow label="Receipt Code" value={selectedIncome.incomeCode} />
                <DetailRow label="Income Category" value={selectedIncome.incomeType} />
                <DetailRow label="Customer" value={selectedIncome.customerName} />
                <DetailRow label="Project" value={selectedIncome.projectName} />
                <DetailRow label="Date of Receipt" value={selectedIncome.date} />
                <DetailRow label="Payment Mode" value={selectedIncome.paymentMethod} />
                <DetailRow label="Received By" value={selectedIncome.receivedByName} />
              </div>
            </div>

            {selectedIncome.description && (
              <div>
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Description / Justification
                </h4>
                <div className="rounded-xl border border-border bg-card p-4">
                  <p className="text-xs text-foreground leading-relaxed">
                    {selectedIncome.description}
                  </p>
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
              <Button variant="danger" onClick={() => setDeleteTarget(selectedIncome)}>
                Delete Receipt
              </Button>
            </div>
          </div>
        )}
      </DetailDrawer>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete Income Voucher ${deleteTarget?.incomeCode}?`}
        message={`Are you sure you want to delete this income entry of ${formatInr(deleteTarget?.amount || 0)} from ${deleteTarget?.customerName}?`}
        confirmLabel="Delete Record"
        onConfirm={handleDeleteConfirm}
        onClose={() => setDeleteTarget(null)}
      />

      <Fab label="Add income" onClick={() => setIsAddModalOpen(true)} />

      {/* Add Income Modal */}
      <AddIncomeModal open={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} />
    </PageFrame>
  )
}
