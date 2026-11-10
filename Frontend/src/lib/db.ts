import assignmentsJson from '@/data/assignments.json'
import bookingsJson from '@/data/bookings.json'
import contractorsJson from '@/data/contractors.json'
import customersJson from '@/data/customers.json'
import dashboardJson from '@/data/dashboard.json'
import employeesJson from '@/data/employees.json'
import followUpsJson from '@/data/follow-ups.json'
import itemsJson from '@/data/items.json'
import lookupsJson from '@/data/lookups.json'
import projectsJson from '@/data/projects.json'
import purchaseRequestsJson from '@/data/purchase-requests.json'
import stockEntriesJson from '@/data/stock-entries.json'
import stockIssuesJson from '@/data/stock-issues.json'
import suppliersJson from '@/data/suppliers.json'
import workersJson from '@/data/workers.json'
import type { AppNotification, Assignment, Booking, Contractor, Customer, Employee, Expenditure, FollowUp, Income, Item, Payment, Project, PurchaseRequest, PurchaseRequestStatus, StockEntry, StockIssue, Supplier, Worker } from '@/types'

const STORAGE_KEY = 'buildpro.data.v1'

export type Store = {
  employees: Employee[]
  workers: Worker[]
  contractors: Contractor[]
  suppliers: Supplier[]
  items: Item[]
  purchaseRequests: PurchaseRequest[]
  stockEntries: StockEntry[]
  stockIssues: StockIssue[]
  payments: Payment[]
  incomes: Income[]
  expenditures: Expenditure[]
  customers: Customer[]
  followUps: FollowUp[]
  bookings: Booking[]
  projects: Project[]
  assignments: Assignment[]
  departments: string[]
  designations: string[]
  amenities: string[]
  notifications: AppNotification[]
  projectFilter: string
}

type RemovedEmployee = {
  employee: Employee
  assignments: Assignment[]
}

const initialPayments: Payment[] = [
  {
    id: 'pay-001',
    paymentCode: 'PAY-0001',
    paymentType: 'Supplier',
    targetAccountId: 'sup-001',
    targetAccountName: 'UltraTech Cement Ltd (Balaji Traders)',
    amount: 145000,
    transactionDate: '2026-11-04',
    budgetAllocation: 'Skyline Towers',
    paymentMethod: 'Bank Transfer',
    transactionNarrative: 'Advance payment for 500 bags OPC 53 grade cement delivery.',
    createdAt: '2026-11-04',
  },
  {
    id: 'pay-002',
    paymentCode: 'PAY-0002',
    paymentType: 'Contractor',
    targetAccountId: 'cnt-001',
    targetAccountName: 'Sri Sai Constructions (Ramesh Naidu)',
    amount: 85000,
    transactionDate: '2026-11-08',
    budgetAllocation: 'Green Valley Villas',
    paymentMethod: 'Bank Transfer',
    transactionNarrative: 'RA Bill #3 foundation masonry stage disbursement.',
    createdAt: '2026-11-08',
  },
  {
    id: 'pay-003',
    paymentCode: 'PAY-0003',
    paymentType: 'Employee',
    targetAccountId: 'emp-001',
    targetAccountName: 'Rajesh Kumar',
    amount: 45000,
    transactionDate: '2026-11-01',
    budgetAllocation: 'General Overhead',
    paymentMethod: 'Bank Transfer',
    transactionNarrative: 'Monthly salary disbursement for October 2026.',
    createdAt: '2026-11-01',
  },
]

const initialIncomes: Income[] = [
  {
    id: 'inc-001',
    incomeCode: 'INC-0001',
    incomeType: 'Booking Income',
    customerId: 'cust-001',
    customerName: 'Anand Sharma',
    projectId: 'proj-001',
    projectName: 'Skyline Towers',
    amount: 250000,
    paymentMethod: 'Bank Transfer',
    date: '2026-11-02',
    receivedById: 'emp-001',
    receivedByName: 'Rajesh Kumar',
    description: 'Booking token advance for Unit A-402, 3BHK luxury apartment.',
    createdAt: '2026-11-02',
  },
  {
    id: 'inc-002',
    incomeCode: 'INC-0002',
    incomeType: 'Project Income',
    customerId: 'cust-002',
    customerName: 'Pooja Reddy',
    projectId: 'proj-002',
    projectName: 'Green Valley Villas',
    amount: 500000,
    paymentMethod: 'Cheque',
    date: '2026-11-06',
    receivedById: 'emp-002',
    receivedByName: 'Suresh Patel',
    description: 'Plinth completion milestone payment for Villa #12.',
    createdAt: '2026-11-06',
  },
]

const initialExpenditures: Expenditure[] = [
  {
    id: 'exp-001',
    expenditureCode: 'EXP-0001',
    employeeId: 'emp-001',
    employeeName: 'Rajesh Kumar',
    projectId: 'proj-001',
    projectName: 'Skyline Towers',
    amount: 12500,
    date: '2026-11-05',
    description: 'Site petty cash expenses: local binding wire, worker hydration & diesel for generator.',
    createdAt: '2026-11-05',
  },
  {
    id: 'exp-002',
    expenditureCode: 'EXP-0002',
    employeeId: 'emp-002',
    employeeName: 'Suresh Patel',
    projectId: 'proj-002',
    projectName: 'Green Valley Villas',
    amount: 8200,
    date: '2026-11-07',
    description: 'Soil testing sample delivery and municipal survey team transport charges.',
    createdAt: '2026-11-07',
  },
]

function seedStore(): Store {
  return {
    employees: employeesJson as Employee[],
    workers: workersJson as Worker[],
    contractors: contractorsJson as Contractor[],
    suppliers: suppliersJson as Supplier[],
    items: itemsJson as Item[],
    purchaseRequests: purchaseRequestsJson as PurchaseRequest[],
    stockEntries: stockEntriesJson as StockEntry[],
    stockIssues: stockIssuesJson as StockIssue[],
    payments: initialPayments,
    incomes: initialIncomes,
    expenditures: initialExpenditures,
    customers: customersJson as Customer[],
    followUps: followUpsJson as FollowUp[],
    bookings: bookingsJson as Booking[],
    projects: projectsJson as Project[],
    assignments: assignmentsJson as Assignment[],
    departments: [...lookupsJson.departments],
    designations: [...lookupsJson.designations],
    amenities: [...lookupsJson.amenities],
    notifications: (dashboardJson.notifications as AppNotification[]).map((item) => ({ ...item, read: false })),
    projectFilter: 'all',
  }
}

function readStore(): Store {
  const seed = seedStore()
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return seed
    const parsed = JSON.parse(raw) as Partial<Store>
    return {
      employees: parsed.employees?.length ? parsed.employees : seed.employees,
      workers: parsed.workers?.length ? parsed.workers : seed.workers,
      contractors: parsed.contractors?.length ? parsed.contractors : seed.contractors,
      suppliers: parsed.suppliers?.length ? parsed.suppliers : seed.suppliers,
      items: parsed.items?.length ? parsed.items : seed.items,
      purchaseRequests: parsed.purchaseRequests?.length ? parsed.purchaseRequests : seed.purchaseRequests,
      stockEntries: parsed.stockEntries?.length ? parsed.stockEntries : seed.stockEntries,
      stockIssues: parsed.stockIssues?.length ? parsed.stockIssues : seed.stockIssues,
      payments: parsed.payments?.length ? parsed.payments : seed.payments,
      incomes: parsed.incomes?.length ? parsed.incomes : seed.incomes,
      expenditures: parsed.expenditures?.length ? parsed.expenditures : seed.expenditures,
      customers: parsed.customers?.length ? parsed.customers : seed.customers,
      followUps: parsed.followUps?.length ? parsed.followUps : seed.followUps,
      bookings: parsed.bookings?.length ? parsed.bookings : seed.bookings,
      projects: parsed.projects?.length ? parsed.projects : seed.projects,
      assignments: parsed.assignments ?? seed.assignments,
      departments: parsed.departments?.length ? parsed.departments : seed.departments,
      designations: parsed.designations?.length ? parsed.designations : seed.designations,
      amenities: parsed.amenities?.length ? parsed.amenities : seed.amenities,
      notifications: parsed.notifications ?? seed.notifications,
      projectFilter: parsed.projectFilter || 'all',
    }
  } catch {
    return seed
  }
}

function nextEmployeeCode(employees: Employee[]) {
  const numbers = employees.map((employee) => Number(employee.employeeCode.replace(/\D/g, '')) || 0)
  return `EMP-${Math.max(2400, ...numbers) + 1}`
}

function nextCustomerCode(customers: Customer[]) {
  const numbers = customers.map((customer) => Number(customer.customerCode.replace(/\D/g, '')) || 0)
  return `CUST-${Math.max(1000, ...numbers) + 1}`
}

function nextBookingCode(bookings: Booking[]) {
  const numbers = bookings.map((booking) => Number(booking.bookingCode.replace(/\D/g, '')) || 0)
  return `BKG-${Math.max(100, ...numbers) + 1}`
}

function nextWorkerCode(workers: Worker[]) {
  const numbers = workers.map((worker) => Number(worker.workerCode.replace(/\D/g, '')) || 0)
  return `WRK-${Math.max(200, ...numbers) + 1}`
}

function nextContractorCode(contractors: Contractor[]) {
  const numbers = contractors.map((c) => Number(c.contractorCode.replace(/\D/g, '')) || 0)
  return `CON-${String(Math.max(10, ...numbers) + 1).padStart(4, '0')}`
}

function nextSupplierCode(suppliers: Supplier[]) {
  const numbers = suppliers.map((s) => Number(s.supplierCode.replace(/\D/g, '')) || 0)
  return `SUP-${String(Math.max(10, ...numbers) + 1).padStart(4, '0')}`
}

function nextItemCode(items: Item[]) {
  const numbers = items.map((i) => Number(i.itemCode.replace(/\D/g, '')) || 0)
  return `ITM-${String(Math.max(10, ...numbers) + 1).padStart(4, '0')}`
}

function nextPurchaseRequestCode(purchaseRequests: PurchaseRequest[]) {
  const numbers = purchaseRequests.map((pr) => Number(pr.requestCode.replace(/\D/g, '')) || 0)
  return `PR-${String(Math.max(10, ...numbers) + 1).padStart(4, '0')}`
}

function nextStockEntryCode(stockEntries: StockEntry[]) {
  const numbers = stockEntries.map((se) => Number(se.entryCode.replace(/\D/g, '')) || 0)
  return `GRN-${String(Math.max(10, ...numbers) + 1).padStart(4, '0')}`
}

function nextStockIssueCode(stockIssues: StockIssue[]) {
  const numbers = stockIssues.map((si) => Number(si.issueCode.replace(/\D/g, '')) || 0)
  return `SIV-${String(Math.max(10, ...numbers) + 1).padStart(4, '0')}`
}

function nextPaymentCode(payments: Payment[]) {
  const numbers = payments.map((p) => Number(p.paymentCode.replace(/\D/g, '')) || 0)
  return `PAY-${String(Math.max(10, ...numbers) + 1).padStart(4, '0')}`
}

function nextIncomeCode(incomes: Income[]) {
  const numbers = incomes.map((i) => Number(i.incomeCode.replace(/\D/g, '')) || 0)
  return `INC-${String(Math.max(10, ...numbers) + 1).padStart(4, '0')}`
}

function nextExpenditureCode(expenditures: Expenditure[]) {
  const numbers = expenditures.map((e) => Number(e.expenditureCode.replace(/\D/g, '')) || 0)
  return `EXP-${String(Math.max(10, ...numbers) + 1).padStart(4, '0')}`
}

function uid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`
}

let state: Store = readStore()
const listeners = new Set<() => void>()

function emit() {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  listeners.forEach((listener) => listener())
}

function addLabel(key: 'departments' | 'designations' | 'amenities', label: string) {
  const clean = label.trim()
  if (!clean) return
  if (state[key].some((item) => item.toLowerCase() === clean.toLowerCase())) return
  state = { ...state, [key]: [...state[key], clean] }
  emit()
}

export function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function getSnapshot() {
  return state
}

export function peekEmployeeCode() {
  return nextEmployeeCode(state.employees)
}

export function peekCustomerCode() {
  return nextCustomerCode(state.customers)
}

export function peekBookingCode() {
  return nextBookingCode(state.bookings)
}

export function peekWorkerCode() {
  return nextWorkerCode(state.workers)
}

export function peekContractorCode() {
  return nextContractorCode(state.contractors)
}

export function peekSupplierCode() {
  return nextSupplierCode(state.suppliers)
}

export function peekItemCode() {
  return nextItemCode(state.items)
}

export function peekPurchaseRequestCode() {
  return nextPurchaseRequestCode(state.purchaseRequests)
}

export function peekStockEntryCode() {
  return nextStockEntryCode(state.stockEntries)
}

export function peekStockIssueCode() {
  return nextStockIssueCode(state.stockIssues)
}

export const db = {
  listEmployees: () => [...state.employees],
  listWorkers: () => [...state.workers],
  listContractors: () => [...state.contractors],
  listSuppliers: () => [...state.suppliers],
  listItems: () => [...state.items],
  listPurchaseRequests: () => [...state.purchaseRequests],
  listCustomers: () => [...state.customers],
  listBookings: () => [...state.bookings],
  addPurchaseRequest(input: Omit<PurchaseRequest, 'id' | 'requestCode' | 'createdAt'>) {
    const pr: PurchaseRequest = {
      ...input,
      id: uid('pr'),
      requestCode: nextPurchaseRequestCode(state.purchaseRequests),
      createdAt: new Date().toISOString().slice(0, 10),
    }
    state = { ...state, purchaseRequests: [pr, ...state.purchaseRequests] }
    emit()
    return pr
  },
  updatePurchaseRequest(id: string, patch: Partial<Omit<PurchaseRequest, 'id' | 'requestCode'>>) {
    const current = state.purchaseRequests.find((item) => item.id === id)
    if (!current) return null
    const next: PurchaseRequest = { ...current, ...patch, id, requestCode: current.requestCode }
    state = {
      ...state,
      purchaseRequests: state.purchaseRequests.map((item) => (item.id === id ? next : item)),
    }
    emit()
    return next
  },
  approvePurchaseRequest(id: string, status: PurchaseRequestStatus = 'Approved') {
    const current = state.purchaseRequests.find((item) => item.id === id)
    if (!current) return null
    const next: PurchaseRequest = { ...current, status, id }
    state = {
      ...state,
      purchaseRequests: state.purchaseRequests.map((item) => (item.id === id ? next : item)),
    }
    emit()
    return next
  },
  deletePurchaseRequest(id: string) {
    state = {
      ...state,
      purchaseRequests: state.purchaseRequests.filter((item) => item.id !== id),
    }
    emit()
  },
  listStockEntries: () => [...state.stockEntries],
  addStockEntry(input: Omit<StockEntry, 'id' | 'entryCode' | 'createdAt'>) {
    const se: StockEntry = {
      ...input,
      id: uid('se'),
      entryCode: nextStockEntryCode(state.stockEntries),
      createdAt: new Date().toISOString().slice(0, 10),
    }
    const updatedItems = state.items.map((item) => {
      const matchInList = input.itemsList?.find((it) => it.itemId === item.id)
      if (matchInList) {
        return {
          ...item,
          currentStock: Math.max(0, item.currentStock + matchInList.quantity),
          standardRate: matchInList.pricePerUnit > 0 ? matchInList.pricePerUnit : item.standardRate,
        }
      }
      if (item.id === input.itemId) {
        return {
          ...item,
          currentStock: Math.max(0, item.currentStock + input.acceptedQuantity),
          standardRate: input.unitRate > 0 ? input.unitRate : item.standardRate,
        }
      }
      return item
    })
    state = {
      ...state,
      stockEntries: [se, ...state.stockEntries],
      items: updatedItems,
    }
    emit()
    return se
  },
  updateStockEntry(id: string, patch: Partial<Omit<StockEntry, 'id' | 'entryCode'>>) {
    const current = state.stockEntries.find((item) => item.id === id)
    if (!current) return null
    const next: StockEntry = { ...current, ...patch, id, entryCode: current.entryCode }
    let updatedItems = state.items
    const oldQty = current.acceptedQuantity || 0
    const newQty = next.acceptedQuantity || 0
    const diff = newQty - oldQty
    if (diff !== 0) {
      updatedItems = updatedItems.map((item) => {
        if (item.id === next.itemId) {
          return {
            ...item,
            currentStock: Math.max(0, item.currentStock + diff),
          }
        }
        return item
      })
    }
    state = {
      ...state,
      stockEntries: state.stockEntries.map((item) => (item.id === id ? next : item)),
      items: updatedItems,
    }
    emit()
    return next
  },
  deleteStockEntry(id: string) {
    const current = state.stockEntries.find((item) => item.id === id)
    let updatedItems = state.items
    if (current) {
      updatedItems = updatedItems.map((item) => {
        if (item.id === current.itemId) {
          return {
            ...item,
            currentStock: Math.max(0, item.currentStock - current.acceptedQuantity),
          }
        }
        return item
      })
    }
    state = {
      ...state,
      stockEntries: state.stockEntries.filter((item) => item.id !== id),
      items: updatedItems,
    }
    emit()
  },
  listStockIssues: () => [...state.stockIssues],
  addStockIssue(input: Omit<StockIssue, 'id' | 'issueCode' | 'createdAt'>) {
    const si: StockIssue = {
      ...input,
      id: uid('si'),
      issueCode: nextStockIssueCode(state.stockIssues),
      createdAt: new Date().toISOString().slice(0, 10),
    }
    let updatedItems = state.items
    if (input.allocatedMaterials && input.allocatedMaterials.length > 0) {
      updatedItems = updatedItems.map((item) => {
        const mat = input.allocatedMaterials?.find((m) => m.itemId === item.id)
        if (mat) {
          return {
            ...item,
            currentStock: Math.max(0, item.currentStock - mat.quantity),
          }
        }
        return item
      })
    } else {
      updatedItems = updatedItems.map((item) => {
        if (item.id === input.itemId) {
          return {
            ...item,
            currentStock: Math.max(0, item.currentStock - input.issueQuantity),
          }
        }
        return item
      })
    }
    state = {
      ...state,
      stockIssues: [si, ...state.stockIssues],
      items: updatedItems,
    }
    emit()
    return si
  },
  updateStockIssue(id: string, patch: Partial<Omit<StockIssue, 'id' | 'issueCode'>>) {
    const current = state.stockIssues.find((item) => item.id === id)
    if (!current) return null
    const next: StockIssue = { ...current, ...patch, id, issueCode: current.issueCode }
    let updatedItems = state.items

    // Handle inventory adjustment
    if (next.allocatedMaterials && next.allocatedMaterials.length > 0) {
      // Restore previous allocated materials
      if (current.allocatedMaterials && current.allocatedMaterials.length > 0) {
        updatedItems = updatedItems.map((item) => {
          const oldMat = current.allocatedMaterials?.find((m) => m.itemId === item.id)
          if (oldMat) {
            return { ...item, currentStock: item.currentStock + oldMat.quantity }
          }
          return item
        })
      } else {
        updatedItems = updatedItems.map((item) => {
          if (item.id === current.itemId) {
            return { ...item, currentStock: item.currentStock + (current.issueQuantity || 0) }
          }
          return item
        })
      }
      // Deduct new allocated materials
      updatedItems = updatedItems.map((item) => {
        const newMat = next.allocatedMaterials?.find((m) => m.itemId === item.id)
        if (newMat) {
          return { ...item, currentStock: Math.max(0, item.currentStock - newMat.quantity) }
        }
        return item
      })
    } else {
      const oldQty = current.issueQuantity || 0
      const newQty = next.issueQuantity || 0
      const diff = newQty - oldQty
      if (diff !== 0) {
        updatedItems = updatedItems.map((item) => {
          if (item.id === next.itemId) {
            return {
              ...item,
              currentStock: Math.max(0, item.currentStock - diff),
            }
          }
          return item
        })
      }
    }

    state = {
      ...state,
      stockIssues: state.stockIssues.map((item) => (item.id === id ? next : item)),
      items: updatedItems,
    }
    emit()
    return next
  },
  deleteStockIssue(id: string) {
    const current = state.stockIssues.find((item) => item.id === id)
    let updatedItems = state.items
    if (current) {
      if (current.allocatedMaterials && current.allocatedMaterials.length > 0) {
        updatedItems = updatedItems.map((item) => {
          const mat = current.allocatedMaterials?.find((m) => m.itemId === item.id)
          if (mat) {
            return {
              ...item,
              currentStock: item.currentStock + mat.quantity,
            }
          }
          return item
        })
      } else {
        updatedItems = updatedItems.map((item) => {
          if (item.id === current.itemId) {
            return {
              ...item,
              currentStock: Math.max(0, item.currentStock + current.issueQuantity),
            }
          }
          return item
        })
      }
    }
    state = {
      ...state,
      stockIssues: state.stockIssues.filter((item) => item.id !== id),
      items: updatedItems,
    }
    emit()
  },
  listPayments: () => [...state.payments],
  addPayment(input: Omit<Payment, 'id' | 'paymentCode' | 'createdAt'>) {
    const payment: Payment = {
      ...input,
      id: uid('pay'),
      paymentCode: nextPaymentCode(state.payments),
      createdAt: new Date().toISOString().slice(0, 10),
    }
    state = {
      ...state,
      payments: [payment, ...state.payments],
    }
    emit()
    return payment
  },
  deletePayment(id: string) {
    state = {
      ...state,
      payments: state.payments.filter((p) => p.id !== id),
    }
    emit()
  },
  listIncomes: () => [...state.incomes],
  addIncome(input: Omit<Income, 'id' | 'incomeCode' | 'createdAt'>) {
    const income: Income = {
      ...input,
      id: uid('inc'),
      incomeCode: nextIncomeCode(state.incomes),
      createdAt: new Date().toISOString().slice(0, 10),
    }
    state = {
      ...state,
      incomes: [income, ...state.incomes],
    }
    emit()
    return income
  },
  deleteIncome(id: string) {
    state = {
      ...state,
      incomes: state.incomes.filter((i) => i.id !== id),
    }
    emit()
  },
  listExpenditures: () => [...state.expenditures],
  addExpenditure(input: Omit<Expenditure, 'id' | 'expenditureCode' | 'createdAt'>) {
    const exp: Expenditure = {
      ...input,
      id: uid('exp'),
      expenditureCode: nextExpenditureCode(state.expenditures),
      createdAt: new Date().toISOString().slice(0, 10),
    }
    state = {
      ...state,
      expenditures: [exp, ...state.expenditures],
    }
    emit()
    return exp
  },
  deleteExpenditure(id: string) {
    state = {
      ...state,
      expenditures: state.expenditures.filter((e) => e.id !== id),
    }
    emit()
  },
  addItem(input: Omit<Item, 'id' | 'itemCode' | 'createdAt'>) {
    const item: Item = {
      ...input,
      id: uid('itm'),
      itemCode: nextItemCode(state.items),
      createdAt: new Date().toISOString().slice(0, 10),
    }
    state = { ...state, items: [item, ...state.items] }
    emit()
    return item
  },
  updateItem(id: string, patch: Partial<Omit<Item, 'id' | 'itemCode'>>) {
    const current = state.items.find((item) => item.id === id)
    if (!current) return null
    const next: Item = { ...current, ...patch, id, itemCode: current.itemCode }
    state = {
      ...state,
      items: state.items.map((item) => (item.id === id ? next : item)),
    }
    emit()
    return next
  },
  deleteItem(id: string) {
    state = {
      ...state,
      items: state.items.filter((item) => item.id !== id),
    }
    emit()
  },
  addSupplier(input: Omit<Supplier, 'id' | 'supplierCode' | 'createdAt'>) {
    const supplier: Supplier = {
      ...input,
      id: uid('sup'),
      supplierCode: nextSupplierCode(state.suppliers),
      createdAt: new Date().toISOString().slice(0, 10),
    }
    state = { ...state, suppliers: [supplier, ...state.suppliers] }
    emit()
    return supplier
  },
  updateSupplier(id: string, patch: Partial<Omit<Supplier, 'id' | 'supplierCode'>>) {
    const current = state.suppliers.find((item) => item.id === id)
    if (!current) return null
    const next: Supplier = { ...current, ...patch, id, supplierCode: current.supplierCode }
    state = {
      ...state,
      suppliers: state.suppliers.map((item) => (item.id === id ? next : item)),
    }
    emit()
    return next
  },
  deleteSupplier(id: string) {
    state = {
      ...state,
      suppliers: state.suppliers.filter((item) => item.id !== id),
    }
    emit()
  },
  addContractor(input: Omit<Contractor, 'id' | 'contractorCode' | 'createdAt'>) {
    const contractor: Contractor = {
      ...input,
      id: uid('con'),
      contractorCode: nextContractorCode(state.contractors),
      createdAt: new Date().toISOString().slice(0, 10),
    }
    state = { ...state, contractors: [contractor, ...state.contractors] }
    emit()
    return contractor
  },
  updateContractor(id: string, patch: Partial<Omit<Contractor, 'id' | 'contractorCode'>>) {
    const current = state.contractors.find((item) => item.id === id)
    if (!current) return null
    const next: Contractor = { ...current, ...patch, id, contractorCode: current.contractorCode }
    state = {
      ...state,
      contractors: state.contractors.map((item) => (item.id === id ? next : item)),
    }
    emit()
    return next
  },
  deleteContractor(id: string) {
    state = {
      ...state,
      contractors: state.contractors.filter((item) => item.id !== id),
    }
    emit()
  },
  addWorker(input: Omit<Worker, 'id' | 'workerCode' | 'createdAt'>) {
    const worker: Worker = {
      ...input,
      id: uid('wrk'),
      workerCode: nextWorkerCode(state.workers),
      createdAt: new Date().toISOString().slice(0, 10),
    }
    state = { ...state, workers: [worker, ...state.workers] }
    emit()
    return worker
  },
  updateWorker(id: string, patch: Partial<Omit<Worker, 'id' | 'workerCode'>>) {
    const current = state.workers.find((item) => item.id === id)
    if (!current) return null
    const next: Worker = { ...current, ...patch, id, workerCode: current.workerCode }
    state = {
      ...state,
      workers: state.workers.map((item) => (item.id === id ? next : item)),
    }
    emit()
    return next
  },
  deleteWorker(id: string) {
    state = {
      ...state,
      workers: state.workers.filter((item) => item.id !== id),
    }
    emit()
  },
  addBooking(input: Omit<Booking, 'id' | 'bookingCode' | 'createdAt'>) {
    const booking: Booking = {
      ...input,
      id: uid('bkg'),
      bookingCode: nextBookingCode(state.bookings),
      createdAt: new Date().toISOString().slice(0, 10),
    }
    state = { ...state, bookings: [booking, ...state.bookings] }
    emit()
    return booking
  },
  updateBooking(id: string, patch: Partial<Omit<Booking, 'id' | 'bookingCode'>>) {
    const current = state.bookings.find((item) => item.id === id)
    if (!current) return null
    const next: Booking = { ...current, ...patch, id, bookingCode: current.bookingCode }
    state = {
      ...state,
      bookings: state.bookings.map((item) => (item.id === id ? next : item)),
    }
    emit()
    return next
  },
  deleteBooking(id: string) {
    state = {
      ...state,
      bookings: state.bookings.filter((item) => item.id !== id),
    }
    emit()
  },
  addCustomer(input: Omit<Customer, 'id' | 'customerCode' | 'createdAt'>) {
    const customer: Customer = {
      ...input,
      id: uid('cust'),
      customerCode: nextCustomerCode(state.customers),
      createdAt: new Date().toISOString().slice(0, 10),
    }
    state = { ...state, customers: [customer, ...state.customers] }
    emit()
    return customer
  },
  updateCustomer(id: string, patch: Partial<Omit<Customer, 'id' | 'customerCode'>>) {
    const current = state.customers.find((customer) => customer.id === id)
    if (!current) return null
    const next: Customer = { ...current, ...patch, id, customerCode: current.customerCode }
    state = {
      ...state,
      customers: state.customers.map((customer) => (customer.id === id ? next : customer)),
    }
    emit()
    return next
  },
  deleteCustomer(id: string) {
    state = {
      ...state,
      customers: state.customers.filter((customer) => customer.id !== id),
      followUps: state.followUps.filter((f) => f.customerId !== id),
      bookings: state.bookings.filter((b) => b.customerId !== id),
    }
    emit()
  },
  listFollowUps: () => [...state.followUps],
  addFollowUp(input: Omit<FollowUp, 'id' | 'createdAt'>) {
    const followUp: FollowUp = {
      ...input,
      id: uid('flw'),
      createdAt: new Date().toISOString().slice(0, 10),
    }
    state = { ...state, followUps: [followUp, ...state.followUps] }
    emit()
    return followUp
  },
  updateFollowUp(id: string, patch: Partial<Omit<FollowUp, 'id'>>) {
    const current = state.followUps.find((item) => item.id === id)
    if (!current) return null
    const next: FollowUp = { ...current, ...patch, id }
    state = {
      ...state,
      followUps: state.followUps.map((item) => (item.id === id ? next : item)),
    }
    emit()
    return next
  },
  completeFollowUp(id: string, discussion?: string) {
    const current = state.followUps.find((item) => item.id === id)
    if (!current) return null
    const next: FollowUp = {
      ...current,
      status: 'Completed',
      discussion: discussion ? `${current.discussion}\n[Completed]: ${discussion}`.trim() : current.discussion,
    }
    state = {
      ...state,
      followUps: state.followUps.map((item) => (item.id === id ? next : item)),
    }
    emit()
    return next
  },
  deleteFollowUp(id: string) {
    state = {
      ...state,
      followUps: state.followUps.filter((item) => item.id !== id),
    }
    emit()
  },
  addEmployee(input: Omit<Employee, 'id' | 'employeeCode'>) {
    const employee: Employee = {
      ...input,
      id: uid('emp'),
      employeeCode: nextEmployeeCode(state.employees),
    }
    state = { ...state, employees: [employee, ...state.employees] }
    emit()
    return employee
  },
  updateEmployee(id: string, patch: Partial<Omit<Employee, 'id' | 'employeeCode'>>) {
    const current = state.employees.find((employee) => employee.id === id)
    if (!current) return null
    const next: Employee = { ...current, ...patch, id, employeeCode: current.employeeCode }
    state = {
      ...state,
      employees: state.employees.map((employee) => (employee.id === id ? next : employee)),
    }
    emit()
    return next
  },
  removeEmployee(id: string): RemovedEmployee | null {
    const employee = state.employees.find((item) => item.id === id)
    if (!employee) return null
    const assignments = state.assignments.filter((item) => item.employeeId === id)
    state = {
      ...state,
      employees: state.employees.filter((item) => item.id !== id),
      assignments: state.assignments.filter((item) => item.employeeId !== id),
    }
    emit()
    return { employee, assignments }
  },
  restoreEmployee(employee: Employee, assignments: Assignment[]) {
    state = {
      ...state,
      employees: [employee, ...state.employees.filter((item) => item.id !== employee.id)],
      assignments: [...assignments, ...state.assignments.filter((item) => item.employeeId !== employee.id)],
    }
    emit()
  },
  addProject(input: Omit<Project, 'id' | 'progress'>) {
    const project: Project = { ...input, id: uid('prj'), progress: 0 }
    state = { ...state, projects: [project, ...state.projects] }
    emit()
    return project
  },
  updateProject(id: string, input: Omit<Project, 'id' | 'progress'>) {
    state = {
      ...state,
      projects: state.projects.map((project) =>
        project.id === id ? { ...project, ...input, id, progress: project.progress } : project,
      ),
    }
    emit()
  },
  deleteProject(id: string) {
    state = {
      ...state,
      projects: state.projects.filter((project) => project.id !== id),
      assignments: state.assignments.filter((assignment) => assignment.projectId !== id),
      bookings: state.bookings.filter((booking) => booking.projectId !== id),
      workers: state.workers.map((w) => (w.projectId === id ? { ...w, projectId: '', projectName: 'Unassigned' } : w)),
      contractors: state.contractors.map((c) => (c.projectId === id ? { ...c, projectId: '', projectName: 'Unassigned' } : c)),
      suppliers: state.suppliers.map((s) => (s.projectId === id ? { ...s, projectId: '', projectName: 'Unassigned' } : s)),
      purchaseRequests: state.purchaseRequests.filter((pr) => pr.projectId !== id),
      stockEntries: state.stockEntries.filter((se) => se.projectId !== id),
      stockIssues: state.stockIssues.filter((si) => si.projectId !== id),
      projectFilter: state.projectFilter === id ? 'all' : state.projectFilter,
    }
    emit()
  },
  addAssignment(input: Omit<Assignment, 'id'>) {
    const assignment: Assignment = { ...input, id: uid('asg') }
    state = { ...state, assignments: [assignment, ...state.assignments] }
    emit()
    return assignment
  },
  updateAssignment(id: string, input: Omit<Assignment, 'id'>) {
    state = {
      ...state,
      assignments: state.assignments.map((assignment) =>
        assignment.id === id ? { ...assignment, ...input, id } : assignment,
      ),
    }
    emit()
  },
  deleteAssignment(id: string) {
    state = {
      ...state,
      assignments: state.assignments.filter((assignment) => assignment.id !== id),
    }
    emit()
  },
  addDepartment: (label: string) => addLabel('departments', label),
  addDesignation: (label: string) => addLabel('designations', label),
  addAmenity: (label: string) => addLabel('amenities', label),
  setProjectFilter(id: string) {
    state = { ...state, projectFilter: id }
    emit()
  },
  markNotificationsRead() {
    state = {
      ...state,
      notifications: state.notifications.map((item) => ({ ...item, read: true })),
    }
    emit()
  },
}
