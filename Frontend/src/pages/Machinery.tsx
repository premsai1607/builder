import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader } from '@/components/ui/page-header'
import { Button } from '@/components/ui/button'
import { Plus, Wrench, Fuel, User, Building2 } from 'lucide-react'

export interface Machine {
  id: string
  assetCode: string
  name: string
  category: string
  model: string
  regNo: string
  assignedProject: string
  operator: string
  status: 'Active On-Site' | 'Available' | 'Under Maintenance'
  fuelType: string
  dailyRate: number
  nextServiceDate: string
}

export const initialMachinery: Machine[] = [
  {
    id: 'mch-001',
    assetCode: 'EQ-010',
    name: 'JCB 3DX Super Backhoe Loader',
    category: 'Earthmoving',
    model: 'JCB 2024 EcoMax',
    regNo: 'KA-05-MH-8812',
    assignedProject: 'Skyline Residency',
    operator: 'Ramesh Gowda',
    status: 'Active On-Site',
    fuelType: 'Diesel',
    dailyRate: 8500,
    nextServiceDate: '2026-12-15',
  },
  {
    id: 'mch-002',
    assetCode: 'EQ-011',
    name: 'Schwing Stetter Transit Mixer 6m³',
    category: 'Concrete Equipment',
    model: 'AM 6 FHC',
    regNo: 'KA-01-AB-4501',
    assignedProject: 'Green Meadows Villa',
    operator: 'Suresh Patil',
    status: 'Active On-Site',
    fuelType: 'Diesel',
    dailyRate: 12000,
    nextServiceDate: '2026-12-05',
  },
  {
    id: 'mch-003',
    assetCode: 'EQ-012',
    name: 'Kirloskar 125 kVA Silent DG Set',
    category: 'Power & Generator',
    model: 'KG1-125WS',
    regNo: 'ASSET-GEN-04',
    assignedProject: 'Skyline Residency',
    operator: 'Anand Kumar',
    status: 'Available',
    fuelType: 'Diesel',
    dailyRate: 4500,
    nextServiceDate: '2027-01-10',
  },
]

export function Machinery() {
  const navigate = useNavigate()
  const [machines] = useState<Machine[]>(initialMachinery)
  const [search, setSearch] = useState('')

  const filtered = machines.filter(
    (m) =>
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.assetCode.toLowerCase().includes(search.toLowerCase()) ||
      m.regNo.toLowerCase().includes(search.toLowerCase()) ||
      m.assignedProject.toLowerCase().includes(search.toLowerCase()),
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Machinery & Fleet"
        description="Manage heavy construction equipment, fleet deployment, operators, and maintenance"
      >
        <Button onClick={() => navigate('/machinery/new')} className="gap-1.5 text-xs h-9 rounded-xl">
          <Plus size={16} />
          <span>Add Equipment</span>
        </Button>
      </PageHeader>

      {/* Filter and Stats */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <input
          type="text"
          placeholder="Search by equipment, registration no, or site..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:w-80 h-10 rounded-xl border border-input bg-background px-3 text-xs shadow-xs focus:ring-1 focus:ring-primary"
        />
        <div className="text-xs text-muted-foreground">
          Total Fleet: <span className="font-semibold text-foreground">{machines.length} Units</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((m) => (
          <div
            key={m.id}
            onClick={() => navigate(`/machinery/${m.id}`)}
            className="rounded-2xl border border-border bg-card p-5 shadow-xs hover:border-primary/50 transition cursor-pointer space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-md">
                {m.assetCode}
              </span>
              <span
                className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                  m.status === 'Active On-Site'
                    ? 'bg-emerald-500/10 text-emerald-600'
                    : m.status === 'Available'
                    ? 'bg-blue-500/10 text-blue-600'
                    : 'bg-amber-500/10 text-amber-600'
                }`}
              >
                {m.status}
              </span>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-foreground line-clamp-1">{m.name}</h3>
              <p className="text-xs text-muted-foreground mt-0.5 font-mono">{m.regNo} · {m.category}</p>
            </div>

            <div className="space-y-1.5 text-xs text-muted-foreground pt-1">
              <div className="flex items-center gap-1.5">
                <Building2 size={13} className="text-primary shrink-0" />
                <span className="truncate">{m.assignedProject}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <User size={13} className="text-primary shrink-0" />
                <span>Operator: {m.operator}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Fuel size={13} className="text-primary shrink-0" />
                <span>{m.fuelType} · Rate: ₹{m.dailyRate.toLocaleString('en-IN')}/day</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-border/80 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1">
                <Wrench size={12} className="text-muted-foreground" />
                Service Due: {m.nextServiceDate}
              </span>
              <span className="text-primary font-medium">Edit &rarr;</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
