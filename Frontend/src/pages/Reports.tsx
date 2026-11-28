import { useState } from 'react'
import { PageHeader } from '@/components/ui/page-header'
import { Button } from '@/components/ui/button'
import { useData } from '@/context/DataContext'
import type { Project, Income, Expenditure, Item, Worker } from '@/types'
import { BarChart3, Download, FileSpreadsheet, Filter } from 'lucide-react'
import { toast } from 'sonner'

export function Reports() {
  const [reportType, setReportType] = useState('financial')
  const [projectId, setProjectId] = useState('ALL')
  const [startDate, setStartDate] = useState('2026-11-01')
  const [endDate, setEndDate] = useState('2026-11-28')

  const { projects, incomes, expenditures, items, workers } = useData()

  const totalIncome = incomes.reduce((sum: number, item: Income) => sum + item.amount, 0)
  const totalExpense = expenditures.reduce((sum: number, item: Expenditure) => sum + item.amount, 0)
  const netMargin = totalIncome - totalExpense

  const handleExport = (format: 'pdf' | 'excel') => {
    toast.success(`Exporting ${reportType.toUpperCase()} report as ${format.toUpperCase()}...`)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Analytics"
        description="Generate and export comprehensive operational, financial, and inventory summaries"
      />

      {/* Filter / Inputs Form */}
      <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <Filter size={14} className="text-primary" />
          <span>Report Configuration & Inputs</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground">Report Type</label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full h-10 rounded-xl border border-input bg-background px-3 text-xs shadow-xs focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="financial">Financial Summary (P&L)</option>
              <option value="inventory">Material & Inventory Stock</option>
              <option value="workforce">Workforce & Wages</option>
              <option value="projects">Project Milestones & Status</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground">Project</label>
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="w-full h-10 rounded-xl border border-input bg-background px-3 text-xs shadow-xs focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="ALL">All Projects</option>
              {projects.map((p: Project) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground">From Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full h-10 rounded-xl border border-input bg-background px-3 text-xs shadow-xs focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground">To Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full h-10 rounded-xl border border-input bg-background px-3 text-xs shadow-xs focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border">
          <div className="text-xs text-muted-foreground">
            Showing records from <span className="font-medium text-foreground">{startDate}</span> to{' '}
            <span className="font-medium text-foreground">{endDate}</span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleExport('excel')}
              className="gap-1.5 text-xs h-9 rounded-xl"
            >
              <FileSpreadsheet size={14} className="text-emerald-600" />
              <span>Export Excel</span>
            </Button>
            <Button
              size="sm"
              onClick={() => handleExport('pdf')}
              className="gap-1.5 text-xs h-9 rounded-xl"
            >
              <Download size={14} />
              <span>Export PDF</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
          <p className="text-xs font-medium text-muted-foreground">Total Income</p>
          <p className="mt-1 text-xl font-bold text-foreground">₹{totalIncome.toLocaleString('en-IN')}</p>
          <p className="text-[11px] text-emerald-600 mt-1 font-medium">{incomes.length} logged entries</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
          <p className="text-xs font-medium text-muted-foreground">Total Expenditure</p>
          <p className="mt-1 text-xl font-bold text-foreground">₹{totalExpense.toLocaleString('en-IN')}</p>
          <p className="text-[11px] text-destructive mt-1 font-medium">{expenditures.length} logged payments</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
          <p className="text-xs font-medium text-muted-foreground">Net Cashflow / Balance</p>
          <p className={`mt-1 text-xl font-bold ${netMargin >= 0 ? 'text-emerald-600' : 'text-destructive'}`}>
            ₹{netMargin.toLocaleString('en-IN')}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1 font-medium">Operating margin</p>
        </div>
      </div>

      {/* Report Data Preview Table */}
      <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 size={16} className="text-primary" />
            <h3 className="text-sm font-semibold text-foreground capitalize">{reportType} Breakdown</h3>
          </div>
          <span className="text-xs text-muted-foreground">Live Data Preview</span>
        </div>

        {reportType === 'financial' && (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="border-b border-border text-muted-foreground">
                <tr>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Customer / Source</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {incomes.slice(0, 5).map((inc: Income) => (
                  <tr key={inc.id} className="hover:bg-muted/40">
                    <td className="py-2 px-3">{inc.date}</td>
                    <td className="py-2 px-3 font-medium">{inc.incomeType}</td>
                    <td className="py-2 px-3">{inc.customerName || inc.projectName}</td>
                    <td className="py-2 px-3 text-emerald-600 font-medium">Income</td>
                    <td className="py-2 px-3 text-right font-semibold text-emerald-600">
                      +₹{inc.amount.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
                {expenditures.slice(0, 5).map((exp: Expenditure) => (
                  <tr key={exp.id} className="hover:bg-muted/40">
                    <td className="py-2 px-3">{exp.date}</td>
                    <td className="py-2 px-3 font-medium">{exp.expenditureCode}</td>
                    <td className="py-2 px-3">{exp.employeeName || exp.projectName}</td>
                    <td className="py-2 px-3 text-destructive font-medium">Expense</td>
                    <td className="py-2 px-3 text-right font-semibold text-destructive">
                      -₹{exp.amount.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {reportType === 'inventory' && (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="border-b border-border text-muted-foreground">
                <tr>
                  <th className="py-2.5 px-3">Item Code</th>
                  <th className="py-2.5 px-3">Item Name</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Current Stock</th>
                  <th className="py-2.5 px-3">Reorder Level</th>
                  <th className="py-2.5 px-3 text-right">Unit Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {items.map((item: Item) => (
                  <tr key={item.id} className="hover:bg-muted/40">
                    <td className="py-2 px-3 font-mono text-[11px]">{item.itemCode}</td>
                    <td className="py-2 px-3 font-medium">{item.name}</td>
                    <td className="py-2 px-3">{item.category}</td>
                    <td className="py-2 px-3 font-semibold">{item.currentStock} {item.uom}</td>
                    <td className="py-2 px-3 text-muted-foreground">{item.reorderLevel} {item.uom}</td>
                    <td className="py-2 px-3 text-right font-medium">₹{item.standardRate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {reportType === 'workforce' && (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="border-b border-border text-muted-foreground">
                <tr>
                  <th className="py-2.5 px-3">Worker ID</th>
                  <th className="py-2.5 px-3">Name</th>
                  <th className="py-2.5 px-3">Trade / Skill</th>
                  <th className="py-2.5 px-3">Phone</th>
                  <th className="py-2.5 px-3 text-right">Daily Wage</th>
                  <th className="py-2.5 px-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {workers.map((w: Worker) => (
                  <tr key={w.id} className="hover:bg-muted/40">
                    <td className="py-2 px-3 font-mono text-[11px]">{w.workerCode}</td>
                    <td className="py-2 px-3 font-medium">{w.name}</td>
                    <td className="py-2 px-3">{w.trade}</td>
                    <td className="py-2 px-3 text-muted-foreground">{w.phone}</td>
                    <td className="py-2 px-3 text-right font-semibold">₹{w.dailyWage}</td>
                    <td className="py-2 px-3 text-right">
                      <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-500/10 text-emerald-600 font-medium">
                        {w.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {reportType === 'projects' && (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="border-b border-border text-muted-foreground">
                <tr>
                  <th className="py-2.5 px-3">Project ID</th>
                  <th className="py-2.5 px-3">Project Name</th>
                  <th className="py-2.5 px-3">Address</th>
                  <th className="py-2.5 px-3">Start Date</th>
                  <th className="py-2.5 px-3 text-right">Budget</th>
                  <th className="py-2.5 px-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {projects.map((proj: Project) => (
                  <tr key={proj.id} className="hover:bg-muted/40">
                    <td className="py-2 px-3 font-mono text-[11px]">{proj.id}</td>
                    <td className="py-2 px-3 font-medium">{proj.name}</td>
                    <td className="py-2 px-3 text-muted-foreground">{proj.address}</td>
                    <td className="py-2 px-3">{proj.startDate}</td>
                    <td className="py-2 px-3 text-right font-semibold">₹{proj.expectedBudget?.toLocaleString('en-IN') || 0}</td>
                    <td className="py-2 px-3 text-right">
                      <span className="px-2 py-0.5 rounded-full text-[10px] bg-primary/10 text-primary font-medium">
                        {proj.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
