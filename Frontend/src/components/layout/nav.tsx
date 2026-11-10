import {
  Building2,
  ClipboardList,
  Contact,
  HardHat,
  LayoutDashboard,
  Package,
  Palette,
  Settings,
  Shield,
  Truck,
  UserPlus,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react'

export type NavLink = {
  label: string
  to?: string
  icon: LucideIcon
}

export const sidebarGroups: { label: string; items: NavLink[] }[] = [
  { label: 'Dashboard', items: [{ label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard }] },
  {
    label: 'Projects',
    items: [
      { label: 'Projects', to: '/projects', icon: Building2 },
      { label: 'Assign project', to: '/assign', icon: UserPlus },
    ],
  },
  {
    label: 'Sales',
    items: [
      { label: 'Customers', to: '/customers', icon: Contact },
      { label: 'Follow-ups', to: '/follow-ups', icon: ClipboardList },
      { label: 'Bookings', to: '/bookings', icon: Building2 },
    ],
  },
  {
    label: 'People',
    items: [
      { label: 'Company Admins', to: '/company-admins', icon: Shield },
      { label: 'Employees', to: '/employees', icon: Users },
      { label: 'Workers', to: '/workers', icon: HardHat },
      { label: 'Contractors', to: '/contractors', icon: Truck },
      { label: 'Suppliers', to: '/suppliers', icon: Package },
    ],
  },
  {
    label: 'Materials',
    items: [
      { label: 'Items', to: '/items', icon: Package },
      { label: 'Purchase request', to: '/purchase-requests', icon: ClipboardList },
      { label: 'Stock entry', to: '/stock-entries', icon: Package },
      { label: 'Stock issue', to: '/stock-issues', icon: Truck },
    ],
  },
  {
    label: 'Finance',
    items: [
      { label: 'Income', to: '/income', icon: Wallet },
      { label: 'Expenditure', to: '/expenditure', icon: Wallet },
      { label: 'Advance', icon: Wallet },
      { label: 'Borrowing', icon: Wallet },
      { label: 'Payments', to: '/payments', icon: Wallet },
    ],
  },
  { label: 'Settings', items: [
    { label: 'Design system', to: '/design', icon: Palette },
    { label: 'Permissions', icon: Settings },
  ] },
]

export const salesLinks = sidebarGroups.find((group) => group.label === 'Sales')?.items ?? []
export const materialLinks = sidebarGroups.find((group) => group.label === 'Materials')?.items ?? []
export const moreLinks = sidebarGroups.filter((group) => !['Dashboard', 'Sales', 'Materials'].includes(group.label) && group.label !== 'Projects')
