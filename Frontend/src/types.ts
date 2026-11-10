export type RoleName = 'Admin' | 'Project Manager'

export type CustomerStatus = 'Lead' | 'Prospect' | 'Active' | 'Inactive'

export type Customer = {
  id: string
  customerCode: string
  name: string
  email: string
  phone: string
  address: string
  city: string
  referredBy: string
  referredPhone: string
  additionalNotes: string
  status: CustomerStatus
  createdAt: string
}

export type FollowUpType = 'Call' | 'Meeting' | 'Site Visit' | 'WhatsApp' | 'Email'
export type FollowUpStatus = 'Scheduled' | 'Completed' | 'Overdue' | 'Cancelled'

export type FollowUp = {
  id: string
  customerId: string
  customerName: string
  customerPhone: string
  date: string
  time: string
  type: FollowUpType
  status: FollowUpStatus
  discussion: string
  nextAction: string
  createdAt: string
}

export type BookingStatus = 'Token Paid' | 'Confirmed' | 'Agreement Done' | 'Cancelled'
export type PaymentMode = 'Bank Transfer' | 'Cheque' | 'UPI' | 'Cash'

export type Booking = {
  id: string
  bookingCode: string
  customerId: string
  customerName: string
  customerPhone: string
  projectId: string
  projectName: string
  unitNumber: string
  bookingDate: string
  areaSqft: number
  ratePerSqft: number
  totalAmount: number
  bookingAmount: number
  paymentMode: PaymentMode
  status: BookingStatus
  handoverDate: string
  notes: string
  createdAt: string
}

export type WorkerTrade =
  | 'Mason'
  | 'Carpenter'
  | 'Painter'
  | 'Bar Bender'
  | 'Electrician'
  | 'Plumber'
  | 'Welder'
  | 'Tile Layer'
  | 'General Helper'

export type WorkerStatus = 'Active' | 'Inactive' | 'On Leave'

export type Worker = {
  id: string
  workerCode: string
  name: string
  phone: string
  trade: WorkerTrade
  dailyWage: number
  projectId: string
  projectName: string
  aadhaar: string
  emergencyContact: string
  emergencyPhone: string
  address: string
  status: WorkerStatus
  joiningDate: string
  createdAt: string
}

export type ContractorCategory =
  | 'Civil / RCC Structure'
  | 'Shuttering & Scaffolding'
  | 'Electrical & Wiring'
  | 'Plumbing & Sanitation'
  | 'Painting & Finishing'
  | 'Fabrication & Welding'
  | 'Flooring & Tiling'
  | 'Waterproofing'
  | 'HVAC & Firefighting'
  | 'Earthwork & Excavation'

export type ContractorStatus = 'Active' | 'Under Review' | 'Completed' | 'Inactive'

export type Contractor = {
  id: string
  contractorCode: string
  companyName: string
  contactPerson: string
  phone: string
  email: string
  category: ContractorCategory
  projectId: string
  projectName: string
  contractValue: number
  amountPaid: number
  gstin: string
  pan: string
  laborStrength: number
  paymentTerms: string
  address: string
  city: string
  status: ContractorStatus
  startDate: string
  completionDate: string
  notes: string
  createdAt: string
}

export type SupplierCategory =
  | 'Cement & RMC'
  | 'TMT Steel & Rebars'
  | 'Sand & Aggregates'
  | 'Bricks & AAC Blocks'
  | 'Plumbing & Sanitary'
  | 'Electrical & Lighting'
  | 'Paints & Chemicals'
  | 'Tiles & Marble'
  | 'Wood & Hardware'
  | 'Glass & Aluminium'

export type SupplierStatus = 'Active' | 'Preferred' | 'Under Review' | 'Blocked'

export type Supplier = {
  id: string
  supplierCode: string
  vendorName: string
  contactPerson: string
  phone: string
  email: string
  category: SupplierCategory
  projectId: string
  projectName: string
  creditPeriodDays: number
  creditLimit: number
  totalBilled: number
  amountPaid: number
  gstin: string
  pan: string
  bankName: string
  accountNumber: string
  ifsc: string
  address: string
  city: string
  status: SupplierStatus
  rating: number
  notes: string
  createdAt: string
}

export type ItemCategory =
  | 'Cement & Concrete'
  | 'Structural Steel & Rebars'
  | 'Aggregates & Sand'
  | 'Masonry & Blocks'
  | 'Plumbing & Piping'
  | 'Electrical & Wiring'
  | 'Paints & Surface Finish'
  | 'Flooring & Tiles'
  | 'Hardware & Fasteners'
  | 'Timber & Shuttering'

export type ItemUom = 'Bags' | 'MT' | 'CFT' | 'Cum' | 'Nos' | 'Bundles' | 'Litres' | 'Sqft' | 'Kg'

export type ItemStatus = 'In Stock' | 'Low Stock' | 'Out of Stock' | 'Discontinued'

export type Item = {
  id: string
  itemCode: string
  name: string
  category: ItemCategory
  uom: ItemUom
  standardRate: number
  currentStock: number
  reorderLevel: number
  hsnCode: string
  gstRate: number
  supplierId: string
  supplierName: string
  storageLocation: string
  status: ItemStatus
  specifications: string
  notes: string
  createdAt: string
}

export type PurchaseRequestPriority = 'Low' | 'Medium' | 'High' | 'Urgent'

export type PurchaseRequestStatus =
  | 'Pending Approval'
  | 'Approved'
  | 'PO Issued'
  | 'Partially Received'
  | 'Completed'
  | 'Rejected'

export type PurchaseRequest = {
  id: string
  requestCode: string
  projectId: string
  projectName: string
  requestedBy: string
  requestDate: string
  requiredByDate: string
  priority: PurchaseRequestPriority
  itemId: string
  itemName: string
  uom: string
  quantity: number
  estimatedRate: number
  estimatedCost: number
  purpose: string
  suggestedSupplierId: string
  suggestedSupplierName: string
  deliveryLocation: string
  status: PurchaseRequestStatus
  remarks: string
  createdAt: string
  department?: string
  specifications?: string
  resources?: Array<{
    itemId: string
    itemName: string
    quantity: number
    unit: string
    specifications?: string
  }>
}

export type StockEntryType =
  | 'Purchase Receipt'
  | 'Site Transfer Inward'
  | 'Opening Stock'
  | 'Contractor Return'

export type QualityCheckStatus =
  | 'Passed / Accepted'
  | 'Accepted with Deviation'
  | 'Under Inspection'
  | 'Rejected'

export type StockEntry = {
  id: string
  entryCode: string
  entryDate: string
  entryType: StockEntryType
  projectId: string
  projectName: string
  storageLocation: string
  supplierId: string
  supplierName: string
  purchaseOrderRef: string
  challanNumber: string
  challanDate: string
  invoiceNumber: string
  invoiceDate: string
  vehicleNumber: string
  driverName: string
  driverPhone: string
  gatePassNumber: string
  itemId: string
  itemName: string
  itemCode: string
  category: string
  uom: string
  challanQuantity: number
  receivedQuantity: number
  rejectedQuantity: number
  acceptedQuantity: number
  unitRate: number
  taxPercent: number
  taxAmount: number
  totalAmount: number
  qualityCheckStatus: QualityCheckStatus
  testCertificateAttached: boolean
  inspectedBy: string
  receivedBy: string
  remarks: string
  createdAt: string
  itemsList?: Array<{
    itemId: string
    itemName: string
    quantity: number
    pricePerUnit: number
    total: number
  }>
}

export type StockIssueType =
  | 'Contractor Issue'
  | 'Direct Site Execution'
  | 'Inter-Site Transfer Outward'
  | 'Plant & Equipment Maintenance'
  | 'Scrap / Wastage Write-off'

export type ChargeableStatus =
  | 'Free Issue (Builder Scope)'
  | 'Chargeable to Contractor'
  | 'Recovery on Excess Consumption'

export type AllocatedMaterial = {
  itemId: string
  itemName: string
  itemCode: string
  quantity: number
  unit?: string
  availableStock?: number
}

export type StockIssue = {
  id: string
  issueCode: string
  issueDate: string
  issueType: StockIssueType
  projectId: string
  projectName: string
  destinationProjectId?: string
  destinationProjectName?: string
  storageLocation: string
  issueToType: 'Contractor' | 'Worker / Gang' | 'Departmental Team'
  contractorId?: string
  contractorName?: string
  workOrderRef: string
  issuedToPerson: string
  issuedToPhone: string
  stage: string
  blockOrTower: string
  indentRef: string
  itemId: string
  itemName: string
  itemCode: string
  category: string
  uom: string
  availableStock: number
  issueQuantity: number
  unitRate: number
  totalCost: number
  chargeableStatus: ChargeableStatus
  theoreticalConsumption?: number
  gatePassNumber: string
  authorizedBy: string
  issuedBy: string
  remarks: string
  allocatedMaterials?: AllocatedMaterial[]
  purpose?: string
  createdAt: string
}


export type UserAccount = {
  id: string
  name: string
  email: string
  password: string
  role: RoleName
  phone: string
  designation: string
}

export type EmployeeStatus = 'Active' | 'Inactive' | 'Pending'

export type Employee = {
  id: string
  employeeCode: string
  name: string
  email: string
  password: string
  phone: string
  address: string
  designation: string
  department: string
  joiningDate: string
  experience: number
  salary: number
  status: EmployeeStatus
  bankName: string
  accountNumber: string
  branch: string
  pan: string
  aadhaar: string
  emergencyName: string
  emergencyPhone: string
  qualifications: string
}

export type ProjectStatus = 'Active' | 'In Progress' | 'Pending' | 'Completed' | 'Cancelled'

export type ProjectType = 'internal' | 'client'

export type Project = {
  id: string
  type: ProjectType
  name: string
  about: string
  status: ProjectStatus
  expectedBudget: number
  pricePerSqft: number
  startDate: string
  address: string
  amenities: string[]
  progress: number
}

export type AssignmentStatus = 'Active' | 'Pending' | 'Completed'

export type Assignment = {
  id: string
  employeeId: string
  projectId: string
  effectiveDate: string
  status: AssignmentStatus
}

export type StockAlert = {
  id: string
  item: string
  projectId: string
  onHand: string
  reorder: string
}

export type AppNotification = {
  id: string
  title: string
  body: string
  time: string
  read?: boolean
}

export type CashPoint = {
  month: string
  inflow: number
  outflow: number
}

export type TaskItem = {
  id: string
  title: string
  detail: string
}

export type DueBill = {
  id: string
  vendor: string
  project: string
  amount: number
  due: string
}

export type DashboardSeed = {
  followUpsToday: number
  pendingPurchaseRequests: number
  paymentsDue: number
  paymentsDueAmount: number
  lowStock: StockAlert[]
  notifications: AppNotification[]
  trends: {
    projects: number[]
    followUps: number[]
    purchases: number[]
    payments: number[]
  }
  cashflow: CashPoint[]
  tasks: TaskItem[]
  dueBills: DueBill[]
}

export type PaymentType = 'Supplier' | 'Employee' | 'Contractor'

export type Payment = {
  id: string
  paymentCode: string
  paymentType: PaymentType
  targetAccountId: string
  targetAccountName: string
  amount: number
  transactionDate: string
  budgetAllocation: string
  paymentMethod: string
  transactionNarrative: string
  createdAt: string
}

export type IncomeType = 'Project Income' | 'Booking Income'

export type Income = {
  id: string
  incomeCode: string
  incomeType: IncomeType
  customerId: string
  customerName: string
  projectId: string
  projectName: string
  amount: number
  paymentMethod: string
  date: string
  receivedById: string
  receivedByName: string
  description: string
  createdAt: string
}

export type Expenditure = {
  id: string
  expenditureCode: string
  employeeId: string
  employeeName: string
  projectId: string
  projectName: string
  amount: number
  date: string
  description: string
  createdAt: string
}
