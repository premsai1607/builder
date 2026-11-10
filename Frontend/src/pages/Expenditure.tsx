import { useState, useMemo } from 'react'
import {
  ArrowUpRight,
  Building2,
  Calendar,
  Plus,
  Receipt,
  Search,
  User,
} from 'lucide-react'
import { toast } from 'sonner'
import { AddExpenditureModal } from '@/components/modals/AddExpenditureModal'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { DetailDrawer, DetailRow } from '@/components/ui/detail-drawer'
import { EmptyState, PageFrame } from '@/components/ui/empty-state'
import { Fab, PageHeader } from '@/components/ui/page-header'
import { RowMenu } from '@/components/ui/row-menu'
import { useData } from '@/context/DataContext'
import { formatInr } from '@/lib/format'
import type { Expenditure } from '@/types'

export function ExpenditurePage() {
  const { expenditures, deleteExpenditure } = useData()

  const [query, setQuery] = useState('')
  const [selectedExpenditure, setSelectedExpenditure] = useState<Expenditure | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Expenditure | null>(null)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)

  const filtered = useMemo(() => {
    return expenditures.filter((e) => {
      if (query.trim()) {
        const q = query.toLowerCase()
        const match =
          e.expenditureCode.toLowerCase().includes(q) ||
          e.employeeName.toLowerCase().includes(q) ||
          e.projectName.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q)
        if (!match) return false
      }
      return true
    })
  }, [expenditures, query])

  const stats = useMemo(() => {
    const totalAmount = expenditures.reduce((sum, e) => sum + (e.amount || 0), 0)
    return { totalAmount, count: expenditures.length }
  }, [expenditures])

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return
    deleteExpenditure(deleteTarget.id)
    toast.success(`Expenditure voucher ${deleteTarget.expenditureCode} deleted.`)
    if (selectedExpenditure?.id === deleteTarget.id) {
      setSelectedExpenditure(null)
    }
    setDeleteTarget(null)
  }

  return (
    <PageFrame>
      <PageHeader
        title="Expenditure & Petty Cash"
        description="Record and audit field petty expenses, staff claims, and operational overheads across construction sites."
      >
        <Button variant="primary" onClick={() => setIsAddModalOpen(true)}>
          <Plus size={16} className="mr-1.5" />
          Add Expenditure
        </Button>
      </PageHeader>

      {/* KPI Cards */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium uppercase tracking-wider">Total Expenses</span>
            <ArrowUpRight size={18} className="text-red-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-red-600 dark:text-red-400">
            {formatInr(stats.totalAmount)}
          </p>
          <span className="text-xs text-muted-foreground">{stats.count} claims recorded</span>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium uppercase tracking-wider">Active Expense Vouchers</span>
            <Receipt size={18} className="text-primary-dark" />
          </div>
          <p className="mt-2 text-2xl font-bold text-foreground">{stats.count}</p>
          <span className="text-xs text-muted-foreground">Across all site operations</span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mt-6 flex items-center justify-between">
        <div className="relative min-w-[280px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search expenditure, employee, project..."
            className="w-full rounded-xl border border-border bg-card pl-9 pr-4 py-2 text-xs text-foreground placeholder-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
      </div>

      {/* List / Table */}
      {filtered.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No expenditures found"
            description={
              query
                ? 'Try adjusting your search criteria.'
                : 'No expenditure transactions have been recorded yet.'
            }
            actionLabel="Add Expenditure"
            onAction={() => setIsAddModalOpen(true)}
          />
        </div>
      ) : (
        <div className="mt-6 overflow-hidden rounded-xl border border-border bg-card shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Expense # / Date</th>
                  <th className="px-4 py-3">Employee</th>
                  <th className="px-4 py-3">Project Site</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((exp) => (
                  <tr
                    key={exp.id}
                    onClick={() => setSelectedExpenditure(exp)}
                    className="cursor-pointer transition-colors hover:bg-muted/30"
                  >
                    <td className="px-4 py-3.5">
                      <div className="font-mono font-semibold text-foreground">{exp.expenditureCode}</div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Calendar size={12} />
                        {exp.date}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-foreground">
                      <span className="flex items-center gap-1.5">
                        <User size={13} className="text-primary" />
                        {exp.employeeName}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Building2 size={12} />
                        {exp.projectName}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground max-w-xs truncate">
                      {exp.description || 'General expenditure'}
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold text-red-600 dark:text-red-400">
                      -{formatInr(exp.amount)}
                    </td>
                    <td className="px-4 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                      <RowMenu
                        label={`Actions for ${exp.expenditureCode}`}
                        items={[
                          { label: 'View Expense Details', onSelect: () => setSelectedExpenditure(exp) },
                          {
                            label: 'Delete Voucher',
                            destructive: true,
                            onSelect: () => setDeleteTarget(exp),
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
        open={Boolean(selectedExpenditure)}
        onClose={() => setSelectedExpenditure(null)}
        title={selectedExpenditure ? `${selectedExpenditure.expenditureCode} • Expenditure Claim` : ''}
      >
        {selectedExpenditure && (
          <div className="space-y-6">
            <div className="rounded-xl border border-border bg-red-500/10 p-4">
              <span className="text-xs text-red-700 dark:text-red-300 font-semibold uppercase">
                Expense Total
              </span>
              <p className="text-2xl font-black text-red-600 dark:text-red-400 mt-1">
                {formatInr(selectedExpenditure.amount)}
              </p>
            </div>

            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Expense Particulars
              </h4>
              <div className="rounded-xl border border-border bg-card p-4 space-y-2.5">
                <DetailRow label="Expense Voucher" value={selectedExpenditure.expenditureCode} />
                <DetailRow label="Claimed By (Employee)" value={selectedExpenditure.employeeName} />
                <DetailRow label="Target Project" value={selectedExpenditure.projectName} />
                <DetailRow label="Date Incurred" value={selectedExpenditure.date} />
              </div>
            </div>

            {selectedExpenditure.description && (
              <div>
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Description & Justification
                </h4>
                <div className="rounded-xl border border-border bg-card p-4">
                  <p className="text-xs text-foreground leading-relaxed">
                    {selectedExpenditure.description}
                  </p>
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
              <Button variant="danger" onClick={() => setDeleteTarget(selectedExpenditure)}>
                Delete Expense Voucher
              </Button>
            </div>
          </div>
        )}
      </DetailDrawer>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete Expenditure ${deleteTarget?.expenditureCode}?`}
        message={`Are you sure you want to delete this expense claim of ${formatInr(deleteTarget?.amount || 0)} for ${deleteTarget?.employeeName}?`}
        confirmLabel="Delete Voucher"
        onConfirm={handleDeleteConfirm}
        onClose={() => setDeleteTarget(null)}
      />

      <Fab label="Add expenditure" onClick={() => setIsAddModalOpen(true)} />

      {/* Add Expenditure Modal */}
      <AddExpenditureModal open={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} />
    </PageFrame>
  )
}
