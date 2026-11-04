import {
  Calendar,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  PhoneCall,
  Plus,
  Users,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { EmptyState, PageFrame } from '@/components/ui/empty-state'
import { DateField, Input, TextArea } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { Fab, PageHeader } from '@/components/ui/page-header'
import { RowMenu } from '@/components/ui/row-menu'
import { Select } from '@/components/ui/select'
import { StatusChip } from '@/components/ui/status-chip'
import { useData } from '@/context/DataContext'
import { formatDate, formatPhone } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { FollowUp, FollowUpStatus, FollowUpType } from '@/types'

const typeIcons: Record<FollowUpType, typeof Phone> = {
  Call: PhoneCall,
  Meeting: Users,
  'Site Visit': MapPin,
  WhatsApp: MessageSquare,
  Email: Mail,
}

const followUpTypes: { value: FollowUpType; label: string }[] = [
  { value: 'Call', label: 'Call' },
  { value: 'Meeting', label: 'Meeting' },
  { value: 'Site Visit', label: 'Site Visit' },
  { value: 'WhatsApp', label: 'WhatsApp' },
  { value: 'Email', label: 'Email' },
]

export function FollowUps() {
  const navigate = useNavigate()
  const { customers, followUps, addFollowUp, updateFollowUp, completeFollowUp, deleteFollowUp } = useData()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [customerFilter, setCustomerFilter] = useState<string>('all')

  // Modals state
  const [modalOpen, setModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<FollowUp | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  // Follow-up modal form state
  const [formCustomerId, setFormCustomerId] = useState('')
  const [formDate, setFormDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [formTime, setFormTime] = useState('11:00 AM')
  const [formType, setFormType] = useState<FollowUpType>('Call')
  const [formStatus, setFormStatus] = useState<FollowUpStatus>('Scheduled')
  const [formDiscussion, setFormDiscussion] = useState('')
  const [formNextAction, setFormNextAction] = useState('')
  const [formTouched, setFormTouched] = useState(false)

  const todayStr = new Date().toISOString().slice(0, 10)

  // Stats calculation
  const stats = useMemo(() => {
    const today = followUps.filter((f) => f.date === todayStr && f.status !== 'Cancelled').length
    const scheduled = followUps.filter((f) => f.status === 'Scheduled').length
    const overdue = followUps.filter((f) => f.status === 'Overdue' || (f.status === 'Scheduled' && f.date < todayStr)).length
    const completed = followUps.filter((f) => f.status === 'Completed').length
    return { today, scheduled, overdue, completed }
  }, [followUps, todayStr])

  // Filtered follow-ups
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return followUps.filter((f) => {
      if (statusFilter !== 'all' && f.status !== statusFilter) return false
      if (typeFilter !== 'all' && f.type !== typeFilter) return false
      if (customerFilter !== 'all' && f.customerId !== customerFilter) return false
      if (!q) return true
      return (
        f.customerName.toLowerCase().includes(q) ||
        f.customerPhone.includes(q) ||
        f.discussion.toLowerCase().includes(q) ||
        f.nextAction.toLowerCase().includes(q) ||
        f.type.toLowerCase().includes(q)
      )
    })
  }, [followUps, search, statusFilter, typeFilter, customerFilter])

  function openCreateModal(initialCustomerId?: string) {
    setEditingItem(null)
    setFormCustomerId(initialCustomerId || (customers[0]?.id ?? ''))
    setFormDate(new Date().toISOString().slice(0, 10))
    setFormTime('11:00 AM')
    setFormType('Call')
    setFormStatus('Scheduled')
    setFormDiscussion('')
    setFormNextAction('')
    setFormTouched(false)
    setModalOpen(true)
  }

  function openEditModal(item: FollowUp) {
    setEditingItem(item)
    setFormCustomerId(item.customerId)
    setFormDate(item.date)
    setFormTime(item.time)
    setFormType(item.type)
    setFormStatus(item.status)
    setFormDiscussion(item.discussion)
    setFormNextAction(item.nextAction)
    setFormTouched(false)
    setModalOpen(true)
  }

  function handleSaveFollowUp() {
    setFormTouched(true)
    if (!formCustomerId || !formDate) return

    const cust = customers.find((c) => c.id === formCustomerId)
    const custName = cust ? cust.name : 'Customer'
    const custPhone = cust ? cust.phone : ''

    if (editingItem) {
      updateFollowUp(editingItem.id, {
        customerId: formCustomerId,
        customerName: custName,
        customerPhone: custPhone,
        date: formDate,
        time: formTime.trim() || '11:00 AM',
        type: formType,
        status: formStatus,
        discussion: formDiscussion.trim(),
        nextAction: formNextAction.trim(),
      })
      toast.success('Follow-up updated')
    } else {
      addFollowUp({
        customerId: formCustomerId,
        customerName: custName,
        customerPhone: custPhone,
        date: formDate,
        time: formTime.trim() || '11:00 AM',
        type: formType,
        status: formStatus,
        discussion: formDiscussion.trim() || 'Scheduled customer follow-up',
        nextAction: formNextAction.trim(),
      })
      toast.success('Follow-up scheduled')
    }

    setModalOpen(false)
  }

  function handleComplete(id: string) {
    completeFollowUp(id, 'Completed on ' + new Date().toLocaleDateString('en-IN'))
    toast.success('Follow-up marked as completed')
  }

  function handleDelete() {
    if (!deleteId) return
    deleteFollowUp(deleteId)
    toast.success('Follow-up removed')
    setDeleteId(null)
  }

  const customerOptions = useMemo(
    () => [
      { value: 'all', label: 'All customers' },
      ...customers.map((c) => ({ value: c.id, label: `${c.name} (${c.customerCode})` })),
    ],
    [customers],
  )

  const activeFilters = Boolean(search || statusFilter !== 'all' || typeFilter !== 'all' || customerFilter !== 'all')

  return (
    <PageFrame>
      <PageHeader
        title="Customer Follow-ups"
        description="Track customer interactions, schedule calls and site visits, and manage lead engagement."
      >
        <Button onClick={() => openCreateModal()}>
          <Plus size={16} className="mr-1.5" />
          Schedule follow-up
        </Button>
      </PageHeader>

      {/* Metric Cards Banner */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl sm:rounded-3xl border border-border/80 bg-card p-4 shadow-xs">
          <p className="text-xs font-medium tracking-wide text-primary-dark uppercase">Today's Due</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-primary-dark">{stats.today}</span>
            <Calendar className="size-5 text-primary" />
          </div>
        </div>

        <div className="rounded-2xl sm:rounded-3xl border border-border/80 bg-card p-4 shadow-xs">
          <p className="text-xs font-medium tracking-wide text-info uppercase">Scheduled</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-info">{stats.scheduled}</span>
            <Clock className="size-5 text-info" />
          </div>
        </div>

        <div className="rounded-2xl sm:rounded-3xl border border-border/80 bg-card p-4 shadow-xs">
          <p className="text-xs font-medium tracking-wide text-danger uppercase">Overdue</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-danger">{stats.overdue}</span>
            <Clock className="size-5 text-danger" />
          </div>
        </div>

        <div className="rounded-2xl sm:rounded-3xl border border-border/80 bg-card p-4 shadow-xs">
          <p className="text-xs font-medium tracking-wide text-success uppercase">Completed</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-success">{stats.completed}</span>
            <CheckCircle2 className="size-5 text-success" />
          </div>
        </div>
      </div>

      {/* Filter and Search Controls */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Input
          label="Search"
          name="search"
          placeholder="Customer, phone, notes, action..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <Select
          label="Status"
          value={statusFilter}
          options={[
            { value: 'all', label: 'All statuses' },
            { value: 'Scheduled', label: 'Scheduled' },
            { value: 'Completed', label: 'Completed' },
            { value: 'Overdue', label: 'Overdue' },
            { value: 'Cancelled', label: 'Cancelled' },
          ]}
          onChange={setStatusFilter}
        />

        <Select
          label="Interaction Type"
          value={typeFilter}
          options={[{ value: 'all', label: 'All types' }, ...followUpTypes]}
          onChange={setTypeFilter}
        />

        <Select
          label="Customer"
          value={customerFilter}
          options={customerOptions}
          onChange={setCustomerFilter}
        />
      </div>

      {/* List / Feed of Follow-ups */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No follow-ups found"
          description={activeFilters ? 'No follow-up matches current filters.' : 'No customer follow-ups have been logged yet.'}
          actionLabel={activeFilters ? 'Clear filters' : 'Schedule follow-up'}
          onAction={() => {
            if (activeFilters) {
              setSearch('')
              setStatusFilter('all')
              setTypeFilter('all')
              setCustomerFilter('all')
              return
            }
            openCreateModal()
          }}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const Icon = typeIcons[item.type] || Phone
            const isToday = item.date === todayStr
            const isPast = item.date < todayStr && item.status === 'Scheduled'
            const currentStatus = isPast ? 'Overdue' : item.status

            return (
              <div
                key={item.id}
                className={cn(
                  'group flex flex-col justify-between rounded-xl border bg-card p-5 shadow-xs transition-all sm:flex-row sm:items-start gap-4',
                  isPast ? 'border-danger/40 bg-danger/5' : isToday ? 'border-primary/50' : 'border-border',
                )}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={cn(
                      'flex size-11 shrink-0 items-center justify-center rounded-xl',
                      item.status === 'Completed'
                        ? 'bg-success-soft text-success'
                        : isPast
                          ? 'bg-danger-soft text-danger'
                          : 'bg-primary-soft text-primary-dark',
                    )}
                  >
                    <Icon size={20} />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        className="text-base font-semibold text-foreground hover:text-primary transition-colors text-left"
                        onClick={() => navigate(`/customers?open=${item.customerId}`)}
                      >
                        {item.customerName}
                      </button>
                      <StatusChip status={currentStatus} />
                      <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                        {item.type}
                      </span>
                      {isToday ? (
                        <span className="rounded-md bg-primary-soft px-2 py-0.5 text-xs font-bold text-primary-dark animate-pulse">
                          Today
                        </span>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <Calendar size={13} className="text-foreground/70" />
                        <span>{formatDate(item.date)}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock size={13} className="text-foreground/70" />
                        <span>{item.time}</span>
                      </div>
                      {item.customerPhone ? (
                        <div className="flex items-center gap-1.5">
                          <Phone size={13} className="text-foreground/70" />
                          <a
                            href={`tel:${item.customerPhone}`}
                            className="font-medium hover:text-primary hover:underline"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {formatPhone(item.customerPhone)}
                          </a>
                        </div>
                      ) : null}
                    </div>

                    {/* Discussion & Next Action */}
                    <div className="mt-2 text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed">
                      {item.discussion}
                    </div>

                    {item.nextAction ? (
                      <div className="mt-2 flex items-center gap-2 rounded-lg bg-muted/60 px-3 py-2 text-xs">
                        <span className="font-semibold text-primary-dark shrink-0">Next Action:</span>
                        <span className="text-foreground/80">{item.nextAction}</span>
                      </div>
                    ) : null}
                  </div>
                </div>

                {/* Right Action buttons */}
                <div className="flex items-center justify-end gap-2 shrink-0 border-t border-border pt-3 sm:border-0 sm:pt-0">
                  {item.status !== 'Completed' ? (
                    <Button
                      variant="secondary"
                      className="text-xs h-9 px-3 text-success hover:bg-success-soft hover:border-success/30"
                      onClick={() => handleComplete(item.id)}
                    >
                      <CheckCircle2 size={14} className="mr-1" />
                      Mark Done
                    </Button>
                  ) : null}

                  <Button
                    variant="secondary"
                    className="text-xs h-9 px-3"
                    onClick={() => openEditModal(item)}
                  >
                    Edit
                  </Button>

                  <RowMenu
                    label={`Options for follow-up with ${item.customerName}`}
                    items={[
                      { label: 'Edit follow-up', onSelect: () => openEditModal(item) },
                      {
                        label: 'View customer profile',
                        onSelect: () => navigate(`/customers?open=${item.customerId}`),
                      },
                      {
                        label: 'Delete follow-up',
                        onSelect: () => setDeleteId(item.id),
                        destructive: true,
                      },
                    ]}
                  />
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Schedule / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Edit Follow-up' : 'Schedule Customer Follow-up'}
      >
        <div className="space-y-4 pt-1">
          <Select
            label="Customer"
            value={formCustomerId}
            options={customers.map((c) => ({ value: c.id, label: `${c.name} (${c.customerCode})` }))}
            onChange={setFormCustomerId}
            error={formTouched && !formCustomerId ? 'Choose a customer' : undefined}
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <DateField
              label="Follow-up Date"
              value={formDate}
              onChange={setFormDate}
              error={formTouched && !formDate ? 'Select a date' : undefined}
              required
            />

            <Input
              label="Time"
              name="formTime"
              placeholder="e.g. 11:30 AM"
              value={formTime}
              onChange={(e) => setFormTime(e.target.value)}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Select
              label="Interaction Type"
              value={formType}
              options={followUpTypes}
              onChange={(v) => setFormType(v as FollowUpType)}
            />

            <Select
              label="Status"
              value={formStatus}
              options={[
                { value: 'Scheduled', label: 'Scheduled' },
                { value: 'Completed', label: 'Completed' },
                { value: 'Overdue', label: 'Overdue' },
                { value: 'Cancelled', label: 'Cancelled' },
              ]}
              onChange={(v) => setFormStatus(v as FollowUpStatus)}
            />
          </div>

          <Input
            label="Next Action / Deliverable"
            name="formNextAction"
            placeholder="e.g. Send updated quotation, share floor plan PDF"
            value={formNextAction}
            onChange={(e) => setFormNextAction(e.target.value)}
          />

          <TextArea
            label="Discussion Summary / Agenda"
            name="formDiscussion"
            placeholder="Key discussion points, customer questions, or notes..."
            value={formDiscussion}
            onChange={(e) => setFormDiscussion(e.target.value)}
            rows={3}
          />

          <div className="mt-5 flex items-center justify-end gap-2 border-t border-border pt-4">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveFollowUp}>
              {editingItem ? 'Save Changes' : 'Schedule Follow-up'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Follow-up"
        message="Are you sure you want to remove this follow-up record? This action cannot be undone."
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onClose={() => setDeleteId(null)}
      />

      {/* Floating Action Button */}
      <Fab label="Schedule follow-up" onClick={() => openCreateModal()} />
    </PageFrame>
  )
}
