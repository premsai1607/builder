import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import { AppShell } from '@/components/layout/AppShell'
import { ListSkeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/context/AuthContext'

const Login = lazy(() => import('@/pages/Login').then((module) => ({ default: module.Login })))
const Dashboard = lazy(() => import('@/pages/Dashboard').then((module) => ({ default: module.Dashboard })))
const Employees = lazy(() => import('@/pages/Employees').then((module) => ({ default: module.Employees })))
const EmployeeForm = lazy(() => import('@/pages/EmployeeForm').then((module) => ({ default: module.EmployeeForm })))
const Projects = lazy(() => import('@/pages/Projects').then((module) => ({ default: module.Projects })))
const ProjectForm = lazy(() => import('@/pages/ProjectForm').then((module) => ({ default: module.ProjectForm })))
const AssignProject = lazy(() => import('@/pages/AssignProject').then((module) => ({ default: module.AssignProject })))
const Customers = lazy(() => import('@/pages/Customers').then((module) => ({ default: module.Customers })))
const CustomerForm = lazy(() => import('@/pages/CustomerForm').then((module) => ({ default: module.CustomerForm })))
const FollowUps = lazy(() => import('@/pages/FollowUps').then((module) => ({ default: module.FollowUps })))
const Bookings = lazy(() => import('@/pages/Bookings').then((module) => ({ default: module.Bookings })))
const BookingForm = lazy(() => import('@/pages/BookingForm').then((module) => ({ default: module.BookingForm })))
const Workers = lazy(() => import('@/pages/Workers').then((module) => ({ default: module.Workers })))
const WorkerForm = lazy(() => import('@/pages/WorkerForm').then((module) => ({ default: module.WorkerForm })))
const Contractors = lazy(() => import('@/pages/Contractors').then((module) => ({ default: module.Contractors })))
const ContractorForm = lazy(() => import('@/pages/ContractorForm').then((module) => ({ default: module.ContractorForm })))
const Suppliers = lazy(() => import('@/pages/Suppliers').then((module) => ({ default: module.Suppliers })))
const SupplierForm = lazy(() => import('@/pages/SupplierForm').then((module) => ({ default: module.SupplierForm })))
const Items = lazy(() => import('@/pages/Items').then((module) => ({ default: module.Items })))
const ItemForm = lazy(() => import('@/pages/ItemForm').then((module) => ({ default: module.ItemForm })))
const PurchaseRequests = lazy(() => import('@/pages/PurchaseRequests').then((module) => ({ default: module.PurchaseRequests })))
const PurchaseRequestForm = lazy(() => import('@/pages/PurchaseRequestForm').then((module) => ({ default: module.PurchaseRequestForm })))
const StockEntries = lazy(() => import('@/pages/StockEntries').then((module) => ({ default: module.StockEntries })))
const StockEntryForm = lazy(() => import('@/pages/StockEntryForm').then((module) => ({ default: module.StockEntryForm })))
const StockIssues = lazy(() => import('@/pages/StockIssues').then((module) => ({ default: module.StockIssues })))
const StockIssueForm = lazy(() => import('@/pages/StockIssueForm').then((module) => ({ default: module.StockIssueForm })))
const Payments = lazy(() => import('@/pages/Payments').then((module) => ({ default: module.Payments })))
const Income = lazy(() => import('@/pages/Income').then((module) => ({ default: module.IncomePage })))
const Expenditure = lazy(() => import('@/pages/Expenditure').then((module) => ({ default: module.ExpenditurePage })))
const Reports = lazy(() => import('@/pages/Reports').then((module) => ({ default: module.Reports })))
const SiteLogs = lazy(() => import('@/pages/SiteLogs').then((module) => ({ default: module.SiteLogs })))
const SiteLogForm = lazy(() => import('@/pages/SiteLogForm').then((module) => ({ default: module.SiteLogForm })))
const Machinery = lazy(() => import('@/pages/Machinery').then((module) => ({ default: module.Machinery })))
const MachineryForm = lazy(() => import('@/pages/MachineryForm').then((module) => ({ default: module.MachineryForm })))
const WorkerAttendance = lazy(() => import('@/pages/WorkerAttendance').then((module) => ({ default: module.WorkerAttendance })))
const DesignSystem = lazy(() => import('@/pages/DesignSystem').then((module) => ({ default: module.DesignSystem })))
const SuperAdminLogin = lazy(() => import('@/pages/superadmin/SuperAdminLogin').then((module) => ({ default: module.SuperAdminLogin })))
const SuperAdminDashboard = lazy(() => import('@/pages/superadmin/SuperAdminDashboard').then((module) => ({ default: module.SuperAdminDashboard })))
const CompanyAdmins = lazy(() => import('@/pages/CompanyAdmins').then((module) => ({ default: module.CompanyAdmins })))
const Profile = lazy(() => import('@/pages/Profile').then((module) => ({ default: module.Profile })))

function RequireAuth() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  return <AppShell />
}

export default function App() {
  return (
    <>
      <Toaster
        position="top-center"
        toastOptions={{
          classNames: {
            toast: 'bg-foreground text-background border-0',
            actionButton: 'bg-primary text-primary-foreground',
          },
        }}
      />
      <Suspense
        fallback={
          <div className="mx-auto max-w-6xl px-4 py-8">
            <ListSkeleton />
          </div>
        }
      >
        <Routes>
          {/* Super Admin Routes */}
          <Route path="/superadmin/login" element={<SuperAdminLogin />} />
          <Route path="/superadmin" element={<SuperAdminDashboard />} />

          {/* Tenant Routes */}
          <Route path="/login" element={<Login />} />
          <Route element={<RequireAuth />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/company-admins" element={<CompanyAdmins />} />
            <Route path="/design" element={<DesignSystem />} />
            <Route path="/employees" element={<Employees />} />
            <Route path="/employees/new" element={<EmployeeForm />} />
            <Route path="/employees/:id" element={<EmployeeForm />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/new" element={<ProjectForm />} />
            <Route path="/projects/:id" element={<ProjectForm />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/customers/new" element={<CustomerForm />} />
            <Route path="/customers/:id" element={<CustomerForm />} />
            <Route path="/follow-ups" element={<FollowUps />} />
            <Route path="/bookings" element={<Bookings />} />
            <Route path="/bookings/new" element={<BookingForm />} />
            <Route path="/bookings/:id" element={<BookingForm />} />
            <Route path="/workers" element={<Workers />} />
            <Route path="/workers/new" element={<WorkerForm />} />
            <Route path="/workers/:id" element={<WorkerForm />} />
            <Route path="/contractors" element={<Contractors />} />
            <Route path="/contractors/new" element={<ContractorForm />} />
            <Route path="/contractors/:id" element={<ContractorForm />} />
            <Route path="/suppliers" element={<Suppliers />} />
            <Route path="/suppliers/new" element={<SupplierForm />} />
            <Route path="/suppliers/:id" element={<SupplierForm />} />
            <Route path="/items" element={<Items />} />
            <Route path="/items/new" element={<ItemForm />} />
            <Route path="/items/:id" element={<ItemForm />} />
            <Route path="/purchase-requests" element={<PurchaseRequests />} />
            <Route path="/purchase-requests/new" element={<PurchaseRequestForm />} />
            <Route path="/purchase-requests/:id" element={<PurchaseRequestForm />} />
            <Route path="/stock-entries" element={<StockEntries />} />
            <Route path="/stock-entries/new" element={<StockEntryForm />} />
            <Route path="/stock-entries/:id" element={<StockEntryForm />} />
            <Route path="/stock-issues" element={<StockIssues />} />
            <Route path="/stock-issues/new" element={<StockIssueForm />} />
            <Route path="/stock-issues/:id" element={<StockIssueForm />} />
            <Route path="/payments" element={<Payments />} />
            <Route path="/income" element={<Income />} />
            <Route path="/expenditure" element={<Expenditure />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/site-logs" element={<SiteLogs />} />
            <Route path="/site-logs/new" element={<SiteLogForm />} />
            <Route path="/site-logs/:id" element={<SiteLogForm />} />
            <Route path="/machinery" element={<Machinery />} />
            <Route path="/machinery/new" element={<MachineryForm />} />
            <Route path="/machinery/:id" element={<MachineryForm />} />
            <Route path="/attendance" element={<WorkerAttendance />} />
            <Route path="/assign" element={<AssignProject />} />
            <Route path="/profile" element={<Profile />} />
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Suspense>
    </>
  )
}
