import { Command } from 'cmdk'
import { useMemo, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { sidebarGroups } from '@/components/layout/nav'
import { useData } from '@/context/DataContext'
import { soon } from '@/lib/soon'
import { useUi } from '@/stores/ui'

export function CommandPalette() {
  const open = useUi((state) => state.commandOpen)
  const setOpen = useUi((state) => state.setCommandOpen)
  const setTheme = useUi((state) => state.setTheme)
  const favorites = useUi((state) => state.favorites)
  const recent = useUi((state) => state.recent)
  const navigate = useNavigate()
  const { employees, projects, customers, bookings, workers, contractors, suppliers, items, purchaseRequests, stockEntries, stockIssues } = useData()

  const favoritePeople = useMemo(
    () => favorites.map((id) => employees.find((employee) => employee.id === id)).filter((employee) => employee != null),
    [employees, favorites],
  )
  const recentPeople = useMemo(
    () =>
      recent
        .filter((id) => !favorites.includes(id))
        .map((id) => employees.find((employee) => employee.id === id))
        .filter((employee) => employee != null),
    [employees, favorites, recent],
  )

  function go(to: string) {
    setOpen(false)
    navigate(to)
  }

  function run(action: () => void) {
    setOpen(false)
    action()
  }

  return (
    <Command.Dialog
      open={open}
      onOpenChange={setOpen}
      label="Command menu"
      vimBindings={false}
      overlayClassName="fixed inset-0 z-50 bg-overlay"
      contentClassName="fixed top-[12%] left-1/2 z-50 w-[min(36rem,calc(100%-2rem))] -translate-x-1/2 overflow-hidden rounded-xl border border-border bg-card shadow-popover"
    >
      <Command.Input
        placeholder="Search employees, projects, or actions"
        className="h-12 w-full border-b border-border bg-transparent px-4 text-sm outline-none placeholder:text-muted-foreground"
      />
      <Command.List className="max-h-[min(24rem,60vh)] overflow-auto p-2">
        <Command.Empty className="px-3 py-6 text-center text-sm text-muted-foreground">No matches. Try an employee, a project, or “Add”.</Command.Empty>
        <Command.Group heading="Actions" className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:tracking-wide [&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group-heading]]:uppercase">
          <PaletteItem value="Add employee" onSelect={() => go('/employees/new')}>Add employee</PaletteItem>
          <PaletteItem value="Add worker" onSelect={() => go('/workers/new')}>Add worker</PaletteItem>
          <PaletteItem value="Add contractor" onSelect={() => go('/contractors/new')}>Add contractor</PaletteItem>
          <PaletteItem value="Add supplier" onSelect={() => go('/suppliers/new')}>Add supplier</PaletteItem>
          <PaletteItem value="Add material item" onSelect={() => go('/items/new')}>Add material item</PaletteItem>
          <PaletteItem value="Record stock entry GRN inward" onSelect={() => go('/stock-entries/new')}>Record stock entry (GRN)</PaletteItem>
          <PaletteItem value="Issue stock material SIV" onSelect={() => go('/stock-issues/new')}>Issue stock (SIV)</PaletteItem>
          <PaletteItem value="Raise purchase request" onSelect={() => go('/purchase-requests/new')}>Raise purchase request</PaletteItem>
          <PaletteItem value="Add customer" onSelect={() => go('/customers/new')}>Add customer</PaletteItem>
          <PaletteItem value="New booking" onSelect={() => go('/bookings/new')}>New booking</PaletteItem>
          <PaletteItem value="Schedule follow-up" onSelect={() => go('/follow-ups')}>Schedule follow-up</PaletteItem>
          <PaletteItem value="Issue stock" onSelect={() => run(() => soon('Stock issue'))}>Issue stock</PaletteItem>
          <PaletteItem value="New project" onSelect={() => go('/projects/new')}>New project</PaletteItem>
          <PaletteItem value="Assign project" onSelect={() => go('/assign')}>Assign project</PaletteItem>
          <PaletteItem value="Light mode appearance" onSelect={() => run(() => setTheme('light'))}>Light appearance</PaletteItem>
          <PaletteItem value="Dark mode appearance" onSelect={() => run(() => setTheme('dark'))}>Dark appearance</PaletteItem>
          <PaletteItem value="System appearance" onSelect={() => run(() => setTheme('system'))}>Use system appearance</PaletteItem>
        </Command.Group>
        <Command.Group heading="Go to" className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:tracking-wide [&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group-heading]]:uppercase">
          {sidebarGroups.flatMap((group) =>
            group.items.map((item) =>
              item.to ? (
                <PaletteItem key={item.to} value={`Go to ${item.label} ${group.label}`} onSelect={() => go(item.to!)}>
                  {item.label}
                </PaletteItem>
              ) : (
                <PaletteItem key={item.label} value={`Go to ${item.label}`} onSelect={() => run(() => soon(item.label))}>
                  {item.label}
                </PaletteItem>
              ),
            ),
          )}
        </Command.Group>
        {favoritePeople.length ? (
          <Command.Group heading="Favorites" className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group-heading]]:uppercase">
            {favoritePeople.map((employee) => (
              <PaletteItem key={`fav-${employee.id}`} value={`Favorite ${employee.name} ${employee.employeeCode}`} onSelect={() => go(`/employees?open=${employee.id}`)}>
                {employee.name}
                <span className="ml-2 text-xs text-muted-foreground">{employee.employeeCode}</span>
              </PaletteItem>
            ))}
          </Command.Group>
        ) : null}
        {recentPeople.length ? (
          <Command.Group heading="Recent" className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group-heading]]:uppercase">
            {recentPeople.map((employee) => (
              <PaletteItem key={`recent-${employee.id}`} value={`Recent ${employee.name} ${employee.employeeCode}`} onSelect={() => go(`/employees?open=${employee.id}`)}>
                {employee.name}
                <span className="ml-2 text-xs text-muted-foreground">{employee.employeeCode}</span>
              </PaletteItem>
            ))}
          </Command.Group>
        ) : null}
        <Command.Group heading="Records" className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group-heading]]:uppercase">
          {projects.map((project) => (
            <PaletteItem key={project.id} value={`Project ${project.name} ${project.address}`} onSelect={() => go(`/projects/${project.id}`)}>
              {project.name}
            </PaletteItem>
          ))}
          {employees.map((employee) => (
            <PaletteItem key={employee.id} value={`Employee ${employee.name} ${employee.employeeCode} ${employee.department}`} onSelect={() => go(`/employees?open=${employee.id}`)}>
              {employee.name}
              <span className="ml-2 text-xs text-muted-foreground">{employee.employeeCode}</span>
            </PaletteItem>
          ))}
          {workers.map((worker) => (
            <PaletteItem
              key={worker.id}
              value={`Worker ${worker.name} ${worker.workerCode} ${worker.trade} ${worker.projectName || ''}`}
              onSelect={() => go(`/workers?open=${worker.id}`)}
            >
              {worker.name}
              <span className="ml-2 text-xs text-muted-foreground">{worker.workerCode} • {worker.trade}</span>
            </PaletteItem>
          ))}
          {contractors.map((contractor) => (
            <PaletteItem
              key={contractor.id}
              value={`Contractor ${contractor.companyName} ${contractor.contractorCode} ${contractor.contactPerson} ${contractor.category}`}
              onSelect={() => go(`/contractors?open=${contractor.id}`)}
            >
              {contractor.companyName}
              <span className="ml-2 text-xs text-muted-foreground">{contractor.contractorCode} • {contractor.category}</span>
            </PaletteItem>
          ))}
          {suppliers.map((supplier) => (
            <PaletteItem
              key={supplier.id}
              value={`Supplier ${supplier.vendorName} ${supplier.supplierCode} ${supplier.contactPerson} ${supplier.category}`}
              onSelect={() => go(`/suppliers?open=${supplier.id}`)}
            >
              {supplier.vendorName}
              <span className="ml-2 text-xs text-muted-foreground">{supplier.supplierCode} • {supplier.category}</span>
            </PaletteItem>
          ))}
          {items.map((item) => (
            <PaletteItem
              key={item.id}
              value={`Item ${item.name} ${item.itemCode} ${item.category} ${item.storageLocation}`}
              onSelect={() => go(`/items?open=${item.id}`)}
            >
              {item.name}
              <span className="ml-2 text-xs text-muted-foreground">{item.itemCode} • {item.currentStock} {item.uom}</span>
            </PaletteItem>
          ))}
          {customers.map((customer) => (
            <PaletteItem key={customer.id} value={`Customer ${customer.name} ${customer.customerCode} ${customer.city}`} onSelect={() => go(`/customers?open=${customer.id}`)}>
              {customer.name}
              <span className="ml-2 text-xs text-muted-foreground">{customer.customerCode} • {customer.city}</span>
            </PaletteItem>
          ))}
          {bookings.map((booking) => (
            <PaletteItem
              key={booking.id}
              value={`Booking ${booking.bookingCode} ${booking.unitNumber} ${booking.customerName} ${booking.projectName}`}
              onSelect={() => go(`/bookings?open=${booking.id}`)}
            >
              {booking.unitNumber}
              <span className="ml-2 text-xs text-muted-foreground">{booking.bookingCode} • {booking.customerName}</span>
            </PaletteItem>
          ))}
          {purchaseRequests.map((pr) => (
            <PaletteItem
              key={pr.id}
              value={`Purchase Request ${pr.requestCode} ${pr.itemName} ${pr.projectName} ${pr.requestedBy} ${pr.status} ${pr.priority}`}
              onSelect={() => go(`/purchase-requests?open=${pr.id}`)}
            >
              {pr.itemName}
              <span className="ml-2 text-xs text-muted-foreground">{pr.requestCode} • {pr.quantity} {pr.uom} ({pr.status})</span>
            </PaletteItem>
          ))}
          {stockEntries.map((se) => (
            <PaletteItem
              key={se.id}
              value={`Stock Entry GRN ${se.entryCode} ${se.itemName} ${se.itemCode} ${se.projectName} ${se.supplierName} ${se.challanNumber} ${se.vehicleNumber}`}
              onSelect={() => go(`/stock-entries?open=${se.id}`)}
            >
              {se.itemName}
              <span className="ml-2 text-xs text-muted-foreground">{se.entryCode} • +{se.acceptedQuantity} {se.uom} ({se.projectName})</span>
            </PaletteItem>
          ))}
          {stockIssues.map((si) => (
            <PaletteItem
              key={si.id}
              value={`Stock Issue SIV ${si.issueCode} ${si.itemName} ${si.itemCode} ${si.projectName} ${si.contractorName || ''} ${si.issuedToPerson} ${si.stage}`}
              onSelect={() => go(`/stock-issues?open=${si.id}`)}
            >
              {si.itemName}
              <span className="ml-2 text-xs text-muted-foreground">{si.issueCode} • -{si.issueQuantity} {si.uom} ({si.projectName})</span>
            </PaletteItem>
          ))}
        </Command.Group>
      </Command.List>
    </Command.Dialog>
  )
}

function PaletteItem({ value, onSelect, children }: { value: string; onSelect: () => void; children: ReactNode }) {
  return (
    <Command.Item
      value={value}
      onSelect={onSelect}
      className="flex min-h-11 cursor-pointer items-center rounded-lg px-3 text-sm data-[selected=true]:bg-muted"
    >
      {children}
    </Command.Item>
  )
}
