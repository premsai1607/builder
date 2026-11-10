import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Building2,
  Calendar,
  Truck,
  User,
  Receipt,
  Plus,
  Trash2,
  CheckCircle2,
  Layers,
  ArrowLeft
} from 'lucide-react';
import { ErrorState, PageFrame } from '@/components/ui/empty-state';
import { useData } from '@/context/DataContext';
import { useAuth } from '@/context/AuthContext';
import { peekStockEntryCode } from '@/lib/db';
import { formatInr } from '@/lib/format';

interface ItemRow {
  id: string;
  itemId: string;
  itemName: string;
  quantity: string;
  pricePerUnit: string;
  unit: string;
}

export function StockEntryForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { stockEntries, projects, suppliers, employees, items, addStockEntry, updateStockEntry } = useData();

  const existing = id ? stockEntries.find((se) => se.id === id) : undefined;

  const [warehouse, setWarehouse] = useState(existing?.projectId || '');
  const [receivedDate, setReceivedDate] = useState(existing?.entryDate || new Date().toISOString().slice(0, 10));
  const [supplierId, setSupplierId] = useState(existing?.supplierId || '');
  const [receivedBy, setReceivedBy] = useState(existing?.receivedBy || user?.name || '');
  const [billNumber, setBillNumber] = useState(existing?.invoiceNumber || existing?.challanNumber || '');
  const [notes, setNotes] = useState(existing?.remarks || '');

  const [itemRows, setItemRows] = useState<ItemRow[]>(() => {
    if (existing?.itemsList && existing.itemsList.length > 0) {
      return existing.itemsList.map((it, idx) => ({
        id: `item-loaded-${idx}`,
        itemId: it.itemId,
        itemName: it.itemName,
        quantity: String(it.quantity),
        pricePerUnit: String(it.pricePerUnit),
        unit: 'Unit'
      }));
    }
    if (existing) {
      return [
        {
          id: 'item-existing-1',
          itemId: existing.itemId || '',
          itemName: existing.itemName || '',
          quantity: String(existing.acceptedQuantity || existing.receivedQuantity || '1'),
          pricePerUnit: String(existing.unitRate || '0'),
          unit: existing.uom || 'Unit'
        }
      ];
    }
    return [
      {
        id: 'item-1',
        itemId: '',
        itemName: '',
        quantity: '1',
        pricePerUnit: '0',
        unit: 'Unit'
      }
    ];
  });

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (existing) {
      setWarehouse(existing.projectId || '');
      setReceivedDate(existing.entryDate || '');
      setSupplierId(existing.supplierId || '');
      setReceivedBy(existing.receivedBy || '');
      setBillNumber(existing.invoiceNumber || existing.challanNumber || '');
      setNotes(existing.remarks || '');
    }
  }, [existing]);

  // Grand total calculation
  const totalBillAmount = useMemo(() => {
    return itemRows.reduce((acc, row) => {
      const q = parseFloat(row.quantity) || 0;
      const p = parseFloat(row.pricePerUnit) || 0;
      return acc + q * p;
    }, 0);
  }, [itemRows]);

  if (isEdit && !existing) {
    return (
      <PageFrame>
        <ErrorState
          title="Stock Entry not found"
          description="The material inward goods receipt note you are trying to view does not exist."
          onRetry={() => navigate('/stock-entries')}
        />
      </PageFrame>
    );
  }

  const handleAddMoreItems = () => {
    setItemRows((prev) => [
      ...prev,
      {
        id: `item-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        itemId: '',
        itemName: '',
        quantity: '1',
        pricePerUnit: '0',
        unit: 'Unit'
      }
    ]);
  };

  const handleRemoveItem = (rowId: string) => {
    if (itemRows.length <= 1) return;
    setItemRows((prev) => prev.filter((r) => r.id !== rowId));
  };

  const handleItemChange = (rowId: string, field: keyof ItemRow, value: string) => {
    setItemRows((prev) =>
      prev.map((r) => {
        if (r.id !== rowId) return r;
        if (field === 'itemId') {
          const matchedItem = items.find((i) => i.id === value);
          return {
            ...r,
            itemId: value,
            itemName: matchedItem ? matchedItem.name : value,
            unit: matchedItem?.uom || r.unit,
            pricePerUnit: matchedItem?.standardRate ? String(matchedItem.standardRate) : r.pricePerUnit
          };
        }
        return { ...r, [field]: value };
      })
    );
  };

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!warehouse) {
      setError('Warehouse / Project location is required');
      toast.error('Please choose a Warehouse / Project Site');
      return;
    }

    if (!receivedDate) {
      setError('Received Date is required');
      toast.error('Please specify the Received Date');
      return;
    }

    if (!supplierId) {
      setError('Supplier is required');
      toast.error('Please select a Supplier');
      return;
    }

    if (!receivedBy.trim()) {
      setError('Received By is required');
      toast.error('Please specify who received the goods');
      return;
    }

    const validItems = itemRows.filter((r) => r.itemId || r.itemName.trim());
    if (validItems.length === 0) {
      setError('Please add at least one product in the items list');
      toast.error('Please select at least one product item');
      return;
    }

    const selectedProject = projects.find((p) => p.id === warehouse);
    const selectedSupplier = suppliers.find((s) => s.id === supplierId);
    const firstItem = validItems[0];
    const parsedQty = parseFloat(firstItem.quantity) || 1;
    const parsedRate = parseFloat(firstItem.pricePerUnit) || 0;

    const payload = {
      entryDate: receivedDate,
      entryType: existing ? existing.entryType : ('Purchase Receipt' as const),
      projectId: selectedProject ? selectedProject.id : 'wh-central',
      projectName: selectedProject ? selectedProject.name : warehouse,
      storageLocation: selectedProject ? `${selectedProject.name} Storage Bay` : warehouse,
      supplierId,
      supplierName: selectedSupplier ? (selectedSupplier.vendorName || selectedSupplier.contactPerson) : 'General Vendor',
      purchaseOrderRef: existing ? existing.purchaseOrderRef : (billNumber.trim() ? `PO-${billNumber.trim()}` : 'PO-DIRECT'),
      challanNumber: billNumber.trim() || (existing ? existing.challanNumber : `CH-${Date.now().toString().slice(-6)}`),
      challanDate: receivedDate,
      invoiceNumber: billNumber.trim() || (existing ? existing.invoiceNumber : `INV-${Date.now().toString().slice(-6)}`),
      invoiceDate: receivedDate,
      vehicleNumber: existing?.vehicleNumber || '',
      driverName: existing?.driverName || '',
      driverPhone: existing?.driverPhone || '',
      gatePassNumber: existing?.gatePassNumber || `GP-${Date.now().toString().slice(-4)}`,
      itemId: firstItem.itemId || 'itm-custom',
      itemName: firstItem.itemName || 'Direct Material Inward',
      itemCode: firstItem.itemId || 'ITM-NEW',
      category: 'Materials',
      uom: firstItem.unit || 'Unit',
      challanQuantity: parsedQty,
      receivedQuantity: parsedQty,
      rejectedQuantity: 0,
      acceptedQuantity: parsedQty,
      unitRate: parsedRate,
      taxPercent: 0,
      taxAmount: 0,
      totalAmount: totalBillAmount || parsedQty * parsedRate,
      qualityCheckStatus: existing ? existing.qualityCheckStatus : ('Passed / Accepted' as const),
      testCertificateAttached: existing ? existing.testCertificateAttached : false,
      inspectedBy: receivedBy.trim(),
      receivedBy: receivedBy.trim(),
      remarks: notes.trim() || (billNumber ? `Bill #: ${billNumber.trim()}` : 'Goods received at warehouse'),
      itemsList: validItems.map((r) => ({
        itemId: r.itemId || 'itm-custom',
        itemName: r.itemName,
        quantity: parseFloat(r.quantity) || 1,
        pricePerUnit: parseFloat(r.pricePerUnit) || 0,
        total: (parseFloat(r.quantity) || 1) * (parseFloat(r.pricePerUnit) || 0)
      }))
    };

    if (existing) {
      updateStockEntry(existing.id, payload);
      toast.success(`Stock Entry ${existing.entryCode} updated successfully.`);
    } else {
      const created = addStockEntry(payload);
      toast.success(`Stock Entry ${created.entryCode} recorded! Total: ${formatInr(totalBillAmount)}`);
    }

    navigate('/stock-entries');
  }

  const codePreview = existing ? existing.entryCode : peekStockEntryCode();

  return (
    <PageFrame>
      <div className="mx-auto max-w-2xl py-4 sm:py-8 px-2 sm:px-0">
        {/* Back Link */}
        <button
          type="button"
          onClick={() => navigate('/stock-entries')}
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground mb-4 transition cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Stock Entries
        </button>

        {/* Modal-style Form Container matching user design */}
        <div className="bg-[#101216] border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden text-neutral-100 font-sans">
          {/* Header */}
          <div className="px-6 py-5 border-b border-neutral-800/80 flex items-center justify-between">
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white">
                {isEdit ? `Edit Stock Entry • ${codePreview}` : 'Add Stock Entry'}
              </h1>
              <p className="text-[10px] font-mono tracking-widest text-neutral-400 uppercase mt-0.5">
                RECORD NEW ITEMS RECEIVED FROM YOUR SUPPLIER
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/stock-entries')}
              className="text-xs text-neutral-400 hover:text-white transition cursor-pointer px-3 py-1.5 rounded-lg hover:bg-neutral-800"
            >
              Cancel
            </button>
          </div>

          {/* Form Body */}
          <form onSubmit={handleSave} className="p-6 space-y-5">
            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-400">
                {error}
              </div>
            )}

            {/* ROW 1: SELECT WAREHOUSE & RECEIVED DATE */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* SELECT WAREHOUSE */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold tracking-wider text-neutral-300 uppercase">
                  SELECT WAREHOUSE *
                </label>
                <div className="relative flex items-center bg-[#17191e] border border-neutral-800 rounded-xl px-3.5 py-2.5 focus-within:border-orange-500 transition">
                  <Building2 className="w-4 h-4 text-orange-500 shrink-0 mr-2.5" />
                  <select
                    value={warehouse}
                    onChange={(e) => setWarehouse(e.target.value)}
                    required
                    className="w-full bg-transparent text-xs text-white focus:outline-none cursor-pointer appearance-none"
                  >
                    <option value="" className="bg-[#17191e] text-neutral-400">
                      Choose Warehouse...
                    </option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id} className="bg-[#17191e] text-white">
                        {p.name} Site Yard
                      </option>
                    ))}
                    <option value="Central Storage Warehouse Bay" className="bg-[#17191e] text-white">
                      Central Storage Warehouse Bay
                    </option>
                    <option value="Main Yard Depot" className="bg-[#17191e] text-white">
                      Main Yard Depot
                    </option>
                  </select>
                </div>
              </div>

              {/* RECEIVED DATE */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold tracking-wider text-neutral-300 uppercase">
                  RECEIVED DATE *
                </label>
                <div className="relative flex items-center bg-[#17191e] border border-neutral-800 rounded-xl px-3.5 py-2.5 focus-within:border-orange-500 transition">
                  <Calendar className="w-4 h-4 text-orange-500 shrink-0 mr-2.5" />
                  <input
                    type="date"
                    value={receivedDate}
                    onChange={(e) => setReceivedDate(e.target.value)}
                    required
                    className="w-full bg-transparent text-xs text-white focus:outline-none [color-scheme:dark]"
                  />
                </div>
              </div>
            </div>

            {/* ROW 2: SELECT SUPPLIER & RECEIVED BY */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* SELECT SUPPLIER */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold tracking-wider text-neutral-300 uppercase">
                  SELECT SUPPLIER *
                </label>
                <div className="relative flex items-center bg-[#17191e] border border-neutral-800 rounded-xl px-3.5 py-2.5 focus-within:border-orange-500 transition">
                  <Truck className="w-4 h-4 text-orange-500 shrink-0 mr-2.5" />
                  <select
                    value={supplierId}
                    onChange={(e) => setSupplierId(e.target.value)}
                    required
                    className="w-full bg-transparent text-xs text-white focus:outline-none cursor-pointer appearance-none"
                  >
                    <option value="" className="bg-[#17191e] text-neutral-400">
                      Choose Supplier...
                    </option>
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id} className="bg-[#17191e] text-white">
                        {s.vendorName} ({s.category || 'Vendor'})
                      </option>
                    ))}
                    <option value="sup-direct" className="bg-[#17191e] text-white">
                      Direct Cash Vendor / Local Market
                    </option>
                  </select>
                </div>
              </div>

              {/* RECEIVED BY */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold tracking-wider text-neutral-300 uppercase">
                  RECEIVED BY *
                </label>
                <div className="relative flex items-center bg-[#17191e] border border-neutral-800 rounded-xl px-3.5 py-2.5 focus-within:border-orange-500 transition">
                  <User className="w-4 h-4 text-orange-500 shrink-0 mr-2.5" />
                  {employees && employees.length > 0 ? (
                    <select
                      value={receivedBy}
                      onChange={(e) => setReceivedBy(e.target.value)}
                      required
                      className="w-full bg-transparent text-xs text-white focus:outline-none cursor-pointer appearance-none"
                    >
                      <option value="" className="bg-[#17191e] text-neutral-400">
                        Choose Employee...
                      </option>
                      {employees.map((emp) => (
                        <option key={emp.id} value={emp.name} className="bg-[#17191e] text-white">
                          {emp.name} ({emp.designation || 'Store Staff'})
                        </option>
                      ))}
                      {user?.name && !employees.some((e) => e.name === user.name) && (
                        <option value={user.name} className="bg-[#17191e] text-white">
                          {user.name} (Current Admin)
                        </option>
                      )}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={receivedBy}
                      onChange={(e) => setReceivedBy(e.target.value)}
                      placeholder="Choose Employee or Type Name..."
                      required
                      className="w-full bg-transparent text-xs text-white placeholder:text-neutral-500 focus:outline-none"
                    />
                  )}
                </div>
              </div>
            </div>

            {/* ROW 3: BILL OR INVOICE NUMBER */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold tracking-wider text-neutral-300 uppercase">
                BILL OR INVOICE NUMBER
              </label>
              <div className="relative flex items-center bg-[#17191e] border border-neutral-800 rounded-xl px-3.5 py-2.5 focus-within:border-orange-500 transition">
                <Receipt className="w-4 h-4 text-orange-500 shrink-0 mr-2.5" />
                <input
                  type="text"
                  value={billNumber}
                  onChange={(e) => setBillNumber(e.target.value)}
                  placeholder="ENTER BILL NUMBER HERE"
                  className="w-full bg-transparent text-xs text-white placeholder:text-neutral-600 focus:outline-none uppercase font-mono tracking-wide"
                />
              </div>
            </div>

            {/* ITEMS LIST SECTION */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between border-t border-neutral-800/80 pt-4">
                <div className="text-[11px] font-bold tracking-widest text-neutral-400 uppercase">
                  ITEMS LIST
                </div>
                <button
                  type="button"
                  onClick={handleAddMoreItems}
                  className="px-3.5 py-1.5 rounded-full bg-neutral-900 border border-neutral-800 text-orange-500 hover:text-orange-400 text-[11px] font-bold tracking-wider uppercase transition flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  ADD MORE ITEMS
                </button>
              </div>

              {/* Item Rows */}
              <div className="space-y-3">
                {itemRows.map((row) => {
                  const q = parseFloat(row.quantity) || 0;
                  const p = parseFloat(row.pricePerUnit) || 0;
                  const itemTotal = q * p;

                  return (
                    <div
                      key={row.id}
                      className="bg-[#16181d] border border-neutral-800 rounded-xl p-4 space-y-3"
                    >
                      {/* 3 Columns Input Row */}
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                        {/* Product Selector (6 cols) */}
                        <div className="sm:col-span-6 space-y-1">
                          <label className="block text-[10px] font-bold tracking-wider text-neutral-400 uppercase">
                            SELECT PRODUCT
                          </label>
                          <select
                            value={row.itemId}
                            onChange={(e) => handleItemChange(row.id, 'itemId', e.target.value)}
                            className="w-full bg-[#111216] border border-neutral-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-orange-500 transition cursor-pointer"
                          >
                            <option value="">Choose product...</option>
                            {items.map((i) => (
                              <option key={i.id} value={i.id}>
                                {i.name} ({i.uom})
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Quantity (3 cols) */}
                        <div className="sm:col-span-3 space-y-1">
                          <label className="block text-[10px] font-bold tracking-wider text-neutral-400 uppercase">
                            QUANTITY
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="any"
                            value={row.quantity}
                            onChange={(e) => handleItemChange(row.id, 'quantity', e.target.value)}
                            placeholder="0"
                            className="w-full bg-[#111216] border border-neutral-800 rounded-lg px-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-orange-500 transition font-mono"
                          />
                        </div>

                        {/* Price Per Unit (3 cols) */}
                        <div className="sm:col-span-3 space-y-1">
                          <div className="flex items-center justify-between">
                            <label className="block text-[10px] font-bold tracking-wider text-neutral-400 uppercase">
                              PRICE PER UNIT
                            </label>
                            {itemRows.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveItem(row.id)}
                                className="text-neutral-500 hover:text-red-400 transition cursor-pointer p-0.5"
                                title="Delete Item"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                          <div className="relative flex items-center">
                            <span className="absolute left-2.5 text-xs text-neutral-500 font-medium">₹</span>
                            <input
                              type="number"
                              min="0"
                              step="any"
                              value={row.pricePerUnit}
                              onChange={(e) => handleItemChange(row.id, 'pricePerUnit', e.target.value)}
                              placeholder="0"
                              className="w-full bg-[#111216] border border-neutral-800 rounded-lg pl-7 pr-3 py-2 text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-orange-500 transition font-mono"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Divider & Total for this item */}
                      <div className="border-t border-neutral-800/80 pt-2.5 flex items-center justify-between">
                        <span className="text-[11px] font-bold italic tracking-wider text-orange-500 uppercase">
                          TOTAL FOR THIS ITEM
                        </span>
                        <span className="text-xs font-mono font-bold text-white">
                          {formatInr(itemTotal)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* NOTES SECTION */}
            <div className="space-y-1.5 pt-2">
              <label className="block text-[11px] font-bold tracking-wider text-neutral-300 uppercase">
                NOTES
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder="Enter any additional notes here..."
                className="w-full bg-[#16181d] border border-neutral-800 rounded-xl p-3 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-orange-500 transition resize-none font-sans"
              />
            </div>

            {/* TOTAL BILL AMOUNT BOX */}
            <div className="bg-[#16181d] border border-neutral-800 rounded-xl p-4 flex items-center justify-between shadow-xs">
              <div>
                <div className="text-[10px] font-bold tracking-widest text-neutral-400 uppercase">
                  TOTAL BILL AMOUNT
                </div>
                <div className="text-2xl font-black text-orange-500 font-mono tracking-tight mt-0.5">
                  {formatInr(totalBillAmount)}
                </div>
              </div>
              <div className="p-3 bg-neutral-900 border border-neutral-800 rounded-xl text-neutral-600">
                <Layers className="w-6 h-6 text-orange-500/70" />
              </div>
            </div>

            {/* FOOTER ACTIONS */}
            <div className="pt-4 border-t border-neutral-800/80 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => navigate('/stock-entries')}
                className="px-6 py-2.5 rounded-xl bg-neutral-900 border border-neutral-800 text-xs font-semibold text-neutral-300 hover:text-white hover:bg-neutral-800 transition cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-[#ff5500] hover:bg-[#e04b00] text-white text-xs font-bold uppercase tracking-wider transition cursor-pointer flex items-center gap-2 shadow-lg shadow-orange-600/25 active:scale-98"
              >
                <CheckCircle2 className="w-4 h-4" />
                {isEdit ? 'UPDATE ENTRY' : 'CONFIRM RECEIPT'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </PageFrame>
  );
}
