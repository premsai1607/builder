import { createContext, useContext, useMemo, useSyncExternalStore, type ReactNode } from 'react'
import dashboardJson from '@/data/dashboard.json'
import { db, getSnapshot, subscribe } from '@/lib/db'
import type { Assignment, Booking, Contractor, Customer, DashboardSeed, Employee, Expenditure, FollowUp, Income, Item, Payment, Project, PurchaseRequest, PurchaseRequestStatus, StockEntry, StockIssue, Supplier, Worker } from '@/types'

type DataValue = ReturnType<typeof getSnapshot> & {
  stats: DashboardSeed
  addStockEntry: (input: Omit<StockEntry, 'id' | 'entryCode' | 'createdAt'>) => StockEntry
  updateStockEntry: (id: string, input: Partial<Omit<StockEntry, 'id' | 'entryCode'>>) => void
  deleteStockEntry: (id: string) => void
  addStockIssue: (input: Omit<StockIssue, 'id' | 'issueCode' | 'createdAt'>) => StockIssue
  updateStockIssue: (id: string, input: Partial<Omit<StockIssue, 'id' | 'issueCode'>>) => void
  deleteStockIssue: (id: string) => void
  addPayment: (input: Omit<Payment, 'id' | 'paymentCode' | 'createdAt'>) => Payment
  deletePayment: (id: string) => void
  addIncome: (input: Omit<Income, 'id' | 'incomeCode' | 'createdAt'>) => Income
  deleteIncome: (id: string) => void
  addExpenditure: (input: Omit<Expenditure, 'id' | 'expenditureCode' | 'createdAt'>) => Expenditure
  deleteExpenditure: (id: string) => void
  addPurchaseRequest: (input: Omit<PurchaseRequest, 'id' | 'requestCode' | 'createdAt'>) => PurchaseRequest
  updatePurchaseRequest: (id: string, input: Partial<Omit<PurchaseRequest, 'id' | 'requestCode'>>) => void
  approvePurchaseRequest: (id: string, status?: PurchaseRequestStatus) => void
  deletePurchaseRequest: (id: string) => void
  addItem: (input: Omit<Item, 'id' | 'itemCode' | 'createdAt'>) => Item
  updateItem: (id: string, input: Partial<Omit<Item, 'id' | 'itemCode'>>) => void
  deleteItem: (id: string) => void
  addSupplier: (input: Omit<Supplier, 'id' | 'supplierCode' | 'createdAt'>) => Supplier
  updateSupplier: (id: string, input: Partial<Omit<Supplier, 'id' | 'supplierCode'>>) => void
  deleteSupplier: (id: string) => void
  addContractor: (input: Omit<Contractor, 'id' | 'contractorCode' | 'createdAt'>) => Contractor
  updateContractor: (id: string, input: Partial<Omit<Contractor, 'id' | 'contractorCode'>>) => void
  deleteContractor: (id: string) => void
  addCustomer: (input: Omit<Customer, 'id' | 'customerCode' | 'createdAt'>) => Customer
  updateCustomer: (id: string, input: Partial<Omit<Customer, 'id' | 'customerCode'>>) => void
  deleteCustomer: (id: string) => void
  addWorker: (input: Omit<Worker, 'id' | 'workerCode' | 'createdAt'>) => Worker
  updateWorker: (id: string, input: Partial<Omit<Worker, 'id' | 'workerCode'>>) => void
  deleteWorker: (id: string) => void
  addFollowUp: (input: Omit<FollowUp, 'id' | 'createdAt'>) => FollowUp
  updateFollowUp: (id: string, input: Partial<Omit<FollowUp, 'id'>>) => void
  completeFollowUp: (id: string, discussion?: string) => void
  deleteFollowUp: (id: string) => void
  addBooking: (input: Omit<Booking, 'id' | 'bookingCode' | 'createdAt'>) => Booking
  updateBooking: (id: string, input: Partial<Omit<Booking, 'id' | 'bookingCode'>>) => void
  deleteBooking: (id: string) => void
  addEmployee: (input: Omit<Employee, 'id' | 'employeeCode'>) => Employee
  updateEmployee: (id: string, input: Omit<Employee, 'id' | 'employeeCode'>) => void
  deleteEmployee: (id: string) => void
  addProject: (input: Omit<Project, 'id' | 'progress'>) => Project
  updateProject: (id: string, input: Omit<Project, 'id' | 'progress'>) => void
  deleteProject: (id: string) => void
  addAssignment: (input: Omit<Assignment, 'id'>) => Assignment
  updateAssignment: (id: string, input: Omit<Assignment, 'id'>) => void
  deleteAssignment: (id: string) => void
  addDepartment: (label: string) => void
  addDesignation: (label: string) => void
  addAmenity: (label: string) => void
  setProjectFilter: (id: string) => void
  markNotificationsRead: () => void
}

const DataContext = createContext<DataValue | null>(null)
const seedStats = dashboardJson as DashboardSeed

export function DataProvider({ children }: { children: ReactNode }) {
  const store = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)

  const value = useMemo<DataValue>(
    () => ({
      ...store,
      stats: seedStats,
      addStockEntry: (input) => db.addStockEntry(input),
      updateStockEntry: (id, input) => db.updateStockEntry(id, input),
      deleteStockEntry: (id) => db.deleteStockEntry(id),
      addStockIssue: (input) => db.addStockIssue(input),
      updateStockIssue: (id, input) => db.updateStockIssue(id, input),
      deleteStockIssue: (id) => db.deleteStockIssue(id),
      addPayment: (input) => db.addPayment(input),
      deletePayment: (id) => db.deletePayment(id),
      addIncome: (input) => db.addIncome(input),
      deleteIncome: (id) => db.deleteIncome(id),
      addExpenditure: (input) => db.addExpenditure(input),
      deleteExpenditure: (id) => db.deleteExpenditure(id),
      addPurchaseRequest: (input) => db.addPurchaseRequest(input),
      updatePurchaseRequest: (id, input) => db.updatePurchaseRequest(id, input),
      approvePurchaseRequest: (id, status) => db.approvePurchaseRequest(id, status),
      deletePurchaseRequest: (id) => db.deletePurchaseRequest(id),
      addItem: (input) => db.addItem(input),
      updateItem: (id, input) => db.updateItem(id, input),
      deleteItem: (id) => db.deleteItem(id),
      addSupplier: (input) => db.addSupplier(input),
      updateSupplier: (id, input) => db.updateSupplier(id, input),
      deleteSupplier: (id) => db.deleteSupplier(id),
      addContractor: (input) => db.addContractor(input),
      updateContractor: (id, input) => db.updateContractor(id, input),
      deleteContractor: (id) => db.deleteContractor(id),
      addCustomer: (input) => db.addCustomer(input),
      updateCustomer: (id, input) => db.updateCustomer(id, input),
      deleteCustomer: (id) => db.deleteCustomer(id),
      addWorker: (input) => db.addWorker(input),
      updateWorker: (id, input) => db.updateWorker(id, input),
      deleteWorker: (id) => db.deleteWorker(id),
      addFollowUp: (input) => db.addFollowUp(input),
      updateFollowUp: (id, input) => db.updateFollowUp(id, input),
      completeFollowUp: (id, discussion) => db.completeFollowUp(id, discussion),
      deleteFollowUp: (id) => db.deleteFollowUp(id),
      addBooking: (input) => db.addBooking(input),
      updateBooking: (id, input) => db.updateBooking(id, input),
      deleteBooking: (id) => db.deleteBooking(id),
      addEmployee: (input) => db.addEmployee(input),
      updateEmployee: (id, input) => {
        db.updateEmployee(id, input)
      },
      deleteEmployee: (id) => {
        db.removeEmployee(id)
      },
      addProject: (input) => db.addProject(input),
      updateProject: (id, input) => db.updateProject(id, input),
      deleteProject: (id) => db.deleteProject(id),
      addAssignment: (input) => db.addAssignment(input),
      updateAssignment: (id, input) => db.updateAssignment(id, input),
      deleteAssignment: (id) => db.deleteAssignment(id),
      addDepartment: (label) => db.addDepartment(label),
      addDesignation: (label) => db.addDesignation(label),
      addAmenity: (label) => db.addAmenity(label),
      setProjectFilter: (id) => db.setProjectFilter(id),
      markNotificationsRead: () => db.markNotificationsRead(),
    }),
    [store],
  )

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData() {
  const value = useContext(DataContext)
  if (!value) throw new Error('useData must be used inside DataProvider')
  return value
}
