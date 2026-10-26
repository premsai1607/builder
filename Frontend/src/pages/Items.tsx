import {
  AlertTriangle,
  IndianRupee,
  Layers,
  LayoutGrid,
  List,
  Package,
  Plus,
  ShieldCheck,
  Truck,
  Warehouse,
} from 'lucide-react'
import { useMemo, useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { DetailDrawer, DetailRow } from '@/components/ui/detail-drawer'
import { EmptyState, PageFrame } from '@/components/ui/empty-state'
import { Input } from '@/components/ui/input'
import { Fab, PageHeader } from '@/components/ui/page-header'
import { RowMenu } from '@/components/ui/row-menu'
import { Select } from '@/components/ui/select'
import { StatusChip } from '@/components/ui/status-chip'
import { useData } from '@/context/DataContext'
import { formatDate, formatInr } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Item, ItemCategory } from '@/types'
import { useAuth } from '@/context/AuthContext'
import { tenantApi } from '@/services/tenantApi'
import { AddItemModal } from '@/components/modals/AddItemModal'

const pageSize = 6

const categoryBadges: Record<ItemCategory, string> = {
  'Cement & Concrete': 'bg-stone-500/10 text-stone-700 dark:text-stone-400 border-stone-500/20',
  'Structural Steel & Rebars': 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20',
  'Aggregates & Sand': 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20',
  'Masonry & Blocks': 'bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20',
  'Plumbing & Piping': 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border-cyan-500/20',
  'Electrical & Wiring': 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/20',
  'Paints & Surface Finish': 'bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20',
  'Flooring & Tiles': 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20',
  'Hardware & Fasteners': 'bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20',
  'Timber & Shuttering': 'bg-teal-500/10 text-teal-700 dark:text-teal-400 border-teal-500/20',
}

export function Items() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const { isTenantUser, tenantSlug, tenantToken } = useAuth()
  const { items, deleteItem } = useData()

  const [mode, setMode] = useState<'grid' | 'list'>('grid')
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [uomFilter, setUomFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)

  // Tenant State
  const [tenantItems, setTenantItems] = useState<Item[]>([])
  const [tenantLoading, setTenantLoading] = useState(false)

  const loadTenantItems = async () => {
    if (!tenantSlug || !tenantToken) return
    setTenantLoading(true)
    try {
      const list = await tenantApi.listItems(tenantSlug, tenantToken)
      const mapped: Item[] = list.map((i) => ({
        id: i.id || '',
        itemCode: (i.id || 'ITM').slice(0, 8).toUpperCase(),
        name: i.name,
        category: 'Cement & Concrete',
        uom: (i.stockUnit as any) || 'Nos',
        standardRate: 0,
        currentStock: 0,
        reorderLevel: i.reorderLevel || 0,
        hsnCode: '',
        gstRate: 18,
        supplierId: '',
        supplierName: '',
        storageLocation: 'Site Store',
        status: 'In Stock',
        specifications: i.description || '',
        notes: i.description || '',
        createdAt: i.createdAt || new Date().toISOString()
      }))
      setTenantItems(mapped)
    } catch (err: any) {
      toast.error(err.message || 'Failed to load items')
    } finally {
      setTenantLoading(false)
    }
  }

  useEffect(() => {
    if (isTenantUser) {
      loadTenantItems()
    }
  }, [isTenantUser, tenantSlug, tenantToken])

  const activeItems = isTenantUser ? tenantItems : items

  useEffect(() => {
    const open = params.get('open')
    if (open && activeItems.some((i) => i.id === open)) {
      setSelectedId(open)
    }
  }, [params, activeItems])

  function handleSelectItem(id: string | null) {
    setSelectedId(id)
    if (id) {
      setParams((prev) => {
        const next = new URLSearchParams(prev)
        next.set('open', id)
        return next
      })
    } else {
      setParams((prev) => {
        const next = new URLSearchParams(prev)
        next.delete('open')
        return next
      })
    }
  }

  // Filter items list
  const filtered = useMemo(() => {
    return activeItems.filter((item) => {
      const q = search.trim().toLowerCase()
      const matchSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.itemCode.toLowerCase().includes(q) ||
        (item.hsnCode && item.hsnCode.toLowerCase().includes(q)) ||
        (item.storageLocation && item.storageLocation.toLowerCase().includes(q)) ||
        (item.supplierName && item.supplierName.toLowerCase().includes(q))

      const matchCategory = categoryFilter === 'all' || item.category === categoryFilter
      const matchUom = uomFilter === 'all' || item.uom === uomFilter
      const matchStatus = statusFilter === 'all' || item.status === statusFilter

      return matchSearch && matchCategory && matchUom && matchStatus
    })
  }, [activeItems, search, categoryFilter, uomFilter, statusFilter])

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const rows = useMemo(() => {
    const start = (page - 1) * pageSize
    return filtered.slice(start, start + pageSize)
  }, [filtered, page])

  useEffect(() => {
    if (page > totalPages) setPage(1)
  }, [totalPages, page])

  // KPIs
  const stats = useMemo(() => {
    const totalCount = activeItems.length
    const totalInventoryValue = activeItems.reduce((acc, i) => acc + (i.currentStock || 0) * (i.standardRate || 0), 0)
    const lowStockCount = activeItems.filter((i) => (i.currentStock || 0) <= (i.reorderLevel || 0) && (i.currentStock || 0) > 0).length
    const outOfStockCount = activeItems.filter((i) => (i.currentStock || 0) === 0).length

    return {
      totalCount,
      totalInventoryValue,
      lowStockCount,
      outOfStockCount,
    }
  }, [activeItems])

  const selectedItem = activeItems.find((i) => i.id === selectedId)
  const activeFilters = search !== '' || categoryFilter !== 'all' || uomFilter !== 'all' || statusFilter !== 'all'

  return (
    <PageFrame>
      <PageHeader
        title="Items & Inventory Master"
        description="Catalog construction materials, manage current stock on site, safety reorder levels, and unit rates"
      >
        <Button onClick={() => setIsAddModalOpen(true)} className="gap-2">
          <Plus size={16} />
          Add material item
        </Button>
      </PageHeader>

      <Fab label="Add item" onClick={() => setIsAddModalOpen(true)} />

      {/* KPI Highlights */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Catalog SKUs</span>
            <div className="rounded-lg bg-primary/10 p-2 text-primary">
              <Layers size={18} />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-foreground">{stats.totalCount}</div>
          <p className="mt-1 text-xs text-muted-foreground">Active construction material types</p>
        </div>

        <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Inventory Holding Value</span>
            <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-600">
              <IndianRupee size={18} />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-foreground">{formatInr(stats.totalInventoryValue)}</div>
          <p className="mt-1 text-xs text-muted-foreground">Total value at current standard rates</p>
        </div>

        <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Low Stock Warnings</span>
            <div className="rounded-lg bg-amber-500/10 p-2 text-amber-600">
              <AlertTriangle size={18} />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-foreground">{stats.lowStockCount}</div>
          <p className="mt-1 text-xs text-muted-foreground">Items below safety reorder threshold</p>
        </div>

        <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Out of Stock</span>
            <div className="rounded-lg bg-red-500/10 p-2 text-red-600">
              <Package size={18} />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-foreground">{stats.outOfStockCount}</div>
          <p className="mt-1 text-xs text-muted-foreground">Zero balance / Purchase request needed</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Input
          label="Search"
          placeholder="Material, HSN, location..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
        />

        <Select
          label="Material Category"
          value={categoryFilter}
          onChange={(v) => {
            setCategoryFilter(v)
            setPage(1)
          }}
          options={[
            { value: 'all', label: 'All Categories' },
            { value: 'Cement & Concrete', label: 'Cement & Concrete' },
            { value: 'Structural Steel & Rebars', label: 'Structural Steel & Rebars' },
            { value: 'Aggregates & Sand', label: 'Aggregates & Sand' },
            { value: 'Masonry & Blocks', label: 'Masonry & Blocks' },
            { value: 'Plumbing & Piping', label: 'Plumbing & Piping' },
            { value: 'Electrical & Wiring', label: 'Electrical & Wiring' },
            { value: 'Paints & Surface Finish', label: 'Paints & Surface Finish' },
            { value: 'Flooring & Tiles', label: 'Flooring & Tiles' },
            { value: 'Hardware & Fasteners', label: 'Hardware & Fasteners' },
            { value: 'Timber & Shuttering', label: 'Timber & Shuttering' },
          ]}
        />

        <Select
          label="Unit of Measure"
          value={uomFilter}
          onChange={(v) => {
            setUomFilter(v)
            setPage(1)
          }}
          options={[
            { value: 'all', label: 'All Units (UOM)' },
            { value: 'Bags', label: 'Bags' },
            { value: 'MT', label: 'MT (Tonnes)' },
            { value: 'CFT', label: 'CFT' },
            { value: 'Cum', label: 'Cum' },
            { value: 'Nos', label: 'Nos / Pieces' },
            { value: 'Bundles', label: 'Bundles' },
            { value: 'Litres', label: 'Litres' },
            { value: 'Sqft', label: 'Sqft' },
            { value: 'Kg', label: 'Kg' },
          ]}
        />

        <Select
          label="Inventory Status"
          value={statusFilter}
          onChange={(v) => {
            setStatusFilter(v)
            setPage(1)
          }}
          options={[
            { value: 'all', label: 'All Stock Statuses' },
            { value: 'In Stock', label: 'In Stock' },
            { value: 'Low Stock', label: 'Low Stock Alerts' },
            { value: 'Out of Stock', label: 'Out of Stock' },
            { value: 'Discontinued', label: 'Discontinued' },
          ]}
        />

        <div className="flex items-end gap-2">
          {activeFilters && (
            <Button
              variant="secondary"
              className="h-12"
              onClick={() => {
                setSearch('')
                setCategoryFilter('all')
                setUomFilter('all')
                setStatusFilter('all')
                setPage(1)
              }}
            >
              Reset
            </Button>
          )}

          <div className="flex items-center gap-1 rounded-lg border border-border bg-card p-1">
            <button
              type="button"
              className={cn(
                'flex h-10 w-10 items-center justify-center rounded-md transition-colors',
                mode === 'grid' ? 'bg-primary-soft text-primary-dark font-medium' : 'text-muted-foreground hover:bg-muted',
              )}
              onClick={() => setMode('grid')}
              aria-label="Grid view"
            >
              <LayoutGrid size={18} />
            </button>
            <button
              type="button"
              className={cn(
                'flex h-10 w-10 items-center justify-center rounded-md transition-colors',
                mode === 'list' ? 'bg-primary-soft text-primary-dark font-medium' : 'text-muted-foreground hover:bg-muted',
              )}
              onClick={() => setMode('list')}
              aria-label="Table view"
            >
              <List size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Content Area */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No materials found"
          description={
            activeFilters
              ? 'No items match your search or filter criteria. Try resetting filters.'
              : 'No material items added to the inventory catalog yet.'
          }
          actionLabel={activeFilters ? 'Clear filters' : 'Add material item'}
          onAction={() => {
            if (activeFilters) {
              setSearch('')
              setCategoryFilter('all')
              setUomFilter('all')
              setStatusFilter('all')
              return
            }
            setIsAddModalOpen(true)
          }}
        />
      ) : mode === 'grid' ? (
        /* Grid Mode */
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map((item) => {
              const holdingValue = (item.currentStock || 0) * (item.standardRate || 0)
              const isLow = item.currentStock <= item.reorderLevel && item.currentStock > 0
              const isZero = item.currentStock === 0

              return (
                <div
                  key={item.id}
                  className={cn(
                    'group relative flex flex-col justify-between rounded-xl border bg-card p-5 shadow-xs transition-all hover:shadow-md',
                    isZero
                      ? 'border-red-500/40 hover:border-red-500'
                      : isLow
                        ? 'border-amber-500/40 hover:border-amber-500'
                        : 'border-border hover:border-primary/40',
                  )}
                >
                  <div>
                    {/* Top Row: Code, Status, RowMenu */}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="font-mono text-xs font-semibold text-muted-foreground">
                          {item.itemCode}
                        </span>
                        <h3
                          className="font-bold text-base text-foreground hover:text-primary transition-colors cursor-pointer mt-0.5 line-clamp-1"
                          onClick={() => handleSelectItem(item.id)}
                        >
                          {item.name}
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          HSN: <span className="font-mono text-foreground">{item.hsnCode || '—'}</span> • GST {item.gstRate}%
                        </p>
                      </div>

                      <RowMenu
                        label={`Actions for ${item.name}`}
                        items={[
                          { label: 'View details', onSelect: () => handleSelectItem(item.id) },
                          { label: 'Edit item', onSelect: () => navigate(`/items/${item.id}`) },
                          { label: 'Delete item', onSelect: () => setDeleteId(item.id), destructive: true },
                        ]}
                      />
                    </div>

                    {/* Category Tag */}
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium',
                          categoryBadges[item.category] ?? 'bg-muted text-muted-foreground',
                        )}
                      >
                        <Package size={12} />
                        {item.category}
                      </span>
                      <StatusChip status={item.status} />
                    </div>

                    {/* Big Stock Quantity Display */}
                    <div className="mt-4 rounded-lg border border-border/70 bg-muted/30 p-3">
                      <div className="flex items-baseline justify-between">
                        <div>
                          <span className="text-xs text-muted-foreground">Current Stock</span>
                          <div className="text-2xl font-bold text-foreground">
                            {item.currentStock.toLocaleString('en-IN')}{' '}
                            <span className="text-xs font-semibold text-muted-foreground uppercase">{item.uom}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-xs text-muted-foreground">Standard Rate</span>
                          <div className="text-sm font-semibold text-foreground">
                            {formatInr(item.standardRate)} / {item.uom}
                          </div>
                        </div>
                      </div>

                      <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground border-t border-border/50 pt-1.5">
                        <span>Reorder Level: {item.reorderLevel} {item.uom}</span>
                        <span className="font-semibold text-foreground">
                          Val: {formatInr(holdingValue)}
                        </span>
                      </div>
                    </div>

                    {/* Location & Supplier */}
                    <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1.5 truncate">
                        <Warehouse size={13} className="shrink-0 text-primary" />
                        <span className="truncate">{item.storageLocation || 'General Yard'}</span>
                      </div>
                      <div className="flex items-center gap-1.5 truncate">
                        <Truck size={13} className="shrink-0 text-muted-foreground" />
                        <span className="truncate">Vendor: {item.supplierName || 'Open Procurement'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Card Bottom CTA */}
                  <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs">
                    <span className="text-xs text-muted-foreground">
                      {isZero ? (
                        <span className="font-semibold text-red-600">Stock Exhausted</span>
                      ) : isLow ? (
                        <span className="font-semibold text-amber-600">Reorder Required</span>
                      ) : (
                        <span className="text-emerald-600 font-medium">Stock Healthy</span>
                      )}
                    </span>

                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs text-primary"
                      onClick={() => handleSelectItem(item.id)}
                    >
                      View Details
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-border pt-4">
              <span className="text-xs text-muted-foreground">
                Showing {(page - 1) * pageSize + 1} to {Math.min(filtered.length, page * pageSize)} of {filtered.length} items
              </span>
              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
                  Previous
                </Button>
                <span className="text-xs font-medium">
                  {page} / {totalPages}
                </span>
                <Button variant="secondary" size="sm" disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}>
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Table View */
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Material Item</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">UOM</th>
                  <th className="px-4 py-3 text-right">Standard Rate</th>
                  <th className="px-4 py-3 text-right">Current Stock</th>
                  <th className="px-4 py-3 text-right">Reorder Level</th>
                  <th className="px-4 py-3 text-right">Total Value</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((item) => {
                  const holdingValue = (item.currentStock || 0) * (item.standardRate || 0)
                  return (
                    <tr
                      key={item.id}
                      className="cursor-pointer hover:bg-muted/30 transition-colors"
                      onClick={() => handleSelectItem(item.id)}
                    >
                      <td className="px-4 py-3">
                        <div className="font-semibold text-foreground">{item.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {item.itemCode} • HSN: {item.hsnCode || '—'}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium',
                            categoryBadges[item.category] ?? 'bg-muted text-muted-foreground',
                          )}
                        >
                          {item.category}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-muted-foreground font-semibold">
                        {item.uom}
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-foreground">
                        {formatInr(item.standardRate)}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-foreground">
                        {item.currentStock.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3 text-right text-muted-foreground">
                        {item.reorderLevel.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-foreground">
                        {formatInr(holdingValue)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusChip status={item.status} />
                      </td>
                      <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                        <RowMenu
                          label={`Actions for ${item.name}`}
                          items={[
                            { label: 'View details', onSelect: () => handleSelectItem(item.id) },
                            { label: 'Edit item', onSelect: () => navigate(`/items/${item.id}`) },
                            { label: 'Delete item', onSelect: () => setDeleteId(item.id), destructive: true },
                          ]}
                        />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-border p-4">
              <span className="text-xs text-muted-foreground">
                Showing {(page - 1) * pageSize + 1} to {Math.min(filtered.length, page * pageSize)} of {filtered.length} items
              </span>
              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
                  Previous
                </Button>
                <span className="text-xs font-medium">
                  {page} / {totalPages}
                </span>
                <Button variant="secondary" size="sm" disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}>
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Detail Drawer */}
      <DetailDrawer
        open={Boolean(selectedItem)}
        onClose={() => handleSelectItem(null)}
        title={selectedItem ? `${selectedItem.name} (${selectedItem.itemCode})` : 'Material Details'}
      >
        {selectedItem && (
          <div className="space-y-6">
            {/* Stock & Valuation Overview */}
            <div className="rounded-lg border border-border p-4 bg-card space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <Layers size={14} />
                Current Inventory Balance & Valuation
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <span className="text-xs text-muted-foreground">Current Stock on Hand</span>
                  <p className="text-xl font-bold text-foreground">
                    {selectedItem.currentStock.toLocaleString('en-IN')} {selectedItem.uom}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Total Holding Value</span>
                  <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                    {formatInr((selectedItem.currentStock || 0) * (selectedItem.standardRate || 0))}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Standard Purchase Rate</span>
                  <p className="text-sm font-semibold text-foreground">
                    {formatInr(selectedItem.standardRate)} / {selectedItem.uom}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Minimum Reorder Level</span>
                  <p className="text-sm font-semibold text-foreground">
                    {selectedItem.reorderLevel} {selectedItem.uom}
                  </p>
                </div>
              </div>

              <div className="border-t border-border pt-2 flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Stock Status:</span>
                <StatusChip status={selectedItem.status} />
              </div>
            </div>

            {/* Classification & Supplier */}
            <div className="space-y-1">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Classification & Procurement
              </h4>
              <DetailRow label="Category" value={selectedItem.category} />
              <DetailRow label="Unit of Measure (UOM)" value={selectedItem.uom} />
              <DetailRow label="Default / Preferred Supplier" value={selectedItem.supplierName || 'General Market'} />
              <DetailRow label="Storage Location" value={selectedItem.storageLocation || 'General Yard'} />
            </div>

            {/* Tax Compliance */}
            <div className="space-y-1">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <ShieldCheck size={14} />
                Taxation & HSN Coding
              </h4>
              <DetailRow label="HSN / SAC Code" value={selectedItem.hsnCode || '—'} />
              <DetailRow label="Applicable GST Rate" value={`${selectedItem.gstRate}%`} />
            </div>

            {/* Specifications & Notes */}
            {selectedItem.specifications && (
              <div className="rounded-lg border border-border bg-muted/30 p-3 text-xs space-y-1">
                <span className="font-semibold text-muted-foreground">Technical Specifications:</span>
                <p className="text-foreground whitespace-pre-wrap">{selectedItem.specifications}</p>
              </div>
            )}

            {selectedItem.notes && (
              <div className="rounded-lg border border-border bg-muted/30 p-3 text-xs space-y-1">
                <span className="font-semibold text-muted-foreground">Handling & Storage Notes:</span>
                <p className="text-foreground whitespace-pre-wrap">{selectedItem.notes}</p>
              </div>
            )}

            <div className="text-xs text-muted-foreground">
              Catalog entry created on: {formatDate(selectedItem.createdAt)}
            </div>

            {/* Drawer Actions */}
            <div className="flex items-center gap-2 pt-4 border-t border-border">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => {
                  handleSelectItem(null)
                  navigate(`/items/${selectedItem.id}`)
                }}
              >
                Edit Item
              </Button>
              <Button
                variant="danger"
                onClick={() => setDeleteId(selectedItem.id)}
              >
                Delete
              </Button>
            </div>
          </div>
        )}
      </DetailDrawer>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Material Item"
        message="Are you sure you want to remove this item from the catalog? This will affect material issue and stock entry records."
        confirmLabel="Delete Item"
        onConfirm={async () => {
          if (deleteId) {
            if (isTenantUser && tenantSlug && tenantToken) {
              try {
                await tenantApi.deleteItem(tenantSlug, tenantToken, deleteId)
                toast.success('Material item removed from catalog.')
                loadTenantItems()
              } catch (err: any) {
                toast.error(err.message || 'Failed to delete item')
              }
            } else {
              deleteItem(deleteId)
              toast.success('Material item removed from catalog.')
            }
            if (selectedId === deleteId) handleSelectItem(null)
            setDeleteId(null)
          }
        }}
        onClose={() => setDeleteId(null)}
      />

      <AddItemModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={loadTenantItems}
      />
    </PageFrame>
  )
}
