import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Cpu, MapPin, Search, X } from 'lucide-react';
import { useCampus } from '../context/CampusContext';
import { LabEquipment } from '../types/campus';

const COND_BADGE: Record<LabEquipment['condition'], string> = {
  Excellent: 'bg-[#E6F7F0] text-[#0D6B4E]',
  Good: 'bg-[#EBF0FF] text-[#3548C9]',
  Maintenance: 'bg-[#FFF1E3] text-[#A34B0B]',
};

export const EquipmentPage: React.FC = () => {
  const { equipment, equipmentRequests, requestEquipment } = useCampus();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [activeEq, setActiveEq] = useState<LabEquipment | null>(null);

  const [qty, setQty] = useState(1);
  const [purpose, setPurpose] = useState('');
  const [pickupDate, setPickupDate] = useState('2026-12-27');
  const [returnDate, setReturnDate] = useState('2026-12-29');
  const [submitting, setSubmitting] = useState(false);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(equipment.map((e) => e.category)))],
    [equipment]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return equipment.filter((e) => {
      if (category !== 'All' && e.category !== category) return false;
      if (!q) return true;
      return `${e.name} ${e.code} ${e.lab_room} ${e.category}`.toLowerCase().includes(q);
    });
  }, [equipment, search, category]);

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEq || !purpose.trim()) return;
    setSubmitting(true);
    try {
      await requestEquipment({
        equipment_id: activeEq.id,
        quantity: qty,
        purpose,
        pickup_date: pickupDate,
        return_date: returnDate,
      });
      setActiveEq(null);
      setPurpose('');
      setQty(1);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[30px] sm:text-[34px] font-extrabold tracking-tight text-[#14182B]">
          Laboratory equipment
        </h1>
        <p className="text-[15px] text-[#5F657A] mt-0.5">
          Browse available kits and submit borrowing requests to lab supervisors.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#7B8299] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by equipment name, code or lab room"
            className="cf-input pl-11 pr-4 py-2.5 text-sm"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border whitespace-nowrap transition-colors ${
                category === c
                  ? 'bg-[#5B3CE6] text-white border-[#5B3CE6]'
                  : 'bg-white text-[#14182B] border-[#E6E8F0] hover:bg-[#F7F8FC]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filtered.map((eq) => (
            <div key={eq.id} className="cf-card p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="w-10 h-10 rounded-xl bg-[#F2EEFF] text-[#5B3CE6] flex items-center justify-center shrink-0">
                    <Cpu className="w-5 h-5" />
                  </span>
                  <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${COND_BADGE[eq.condition]}`}>
                    {eq.condition}
                  </span>
                </div>
                <div className="text-xs font-semibold text-[#5B3CE6] mt-3 tabular-nums">{eq.code}</div>
                <h2 className="text-[16px] font-bold text-[#14182B] mt-0.5">{eq.name}</h2>
                <p className="text-xs text-[#5F657A] leading-relaxed mt-1.5">{eq.description}</p>
                <div className="flex items-center justify-between text-xs text-[#5F657A] mt-3 pt-3 border-t border-[#ECEEF6]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {eq.lab_room}
                  </span>
                  <span className="font-bold text-[#14182B] tabular-nums">
                    {eq.available_qty} / {eq.total_qty} available
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={eq.available_qty === 0}
                onClick={() => {
                  setActiveEq(eq);
                  setQty(1);
                }}
                className="w-full py-2.5 cf-btn-soft text-sm disabled:opacity-50"
              >
                {eq.available_qty > 0 ? 'Request equipment' : 'Currently unavailable'}
              </button>
            </div>
          ))}
        </div>

        <aside className="lg:col-span-4 cf-card p-6 space-y-4">
          <h2 className="text-[18px] font-bold text-[#14182B]">My requests</h2>
          {equipmentRequests.length === 0 ? (
            <p className="text-sm text-[#5F657A]">No borrowing requests yet.</p>
          ) : (
            <div className="divide-y divide-[#ECEEF6]">
              {equipmentRequests.map((req) => (
                <div key={req.id} className="py-3.5 first:pt-1 last:pb-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#14182B] truncate">{req.equipment_name}</span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-semibold shrink-0 ${
                        req.status === 'Approved'
                          ? 'bg-[#E6F7F0] text-[#0D6B4E]'
                          : req.status === 'Rejected'
                          ? 'bg-[#FEECEF] text-[#D92D45]'
                          : 'bg-[#FFF1E3] text-[#A34B0B]'
                      }`}
                    >
                      {req.status}
                    </span>
                  </div>
                  <div className="text-xs text-[#5F657A] tabular-nums flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {req.pickup_date} → {req.return_date} · Qty {req.quantity}
                  </div>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>

      {activeEq && (
        <div
          className="fixed inset-0 z-50 bg-[#14182B]/40 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setActiveEq(null)}
        >
          <form
            onSubmit={handleRequest}
            className="w-full max-w-[460px] bg-white rounded-3xl border border-[#E6E8F0] shadow-2xl p-6 space-y-4 animate-modal-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs font-semibold text-[#5B3CE6] tabular-nums">{activeEq.code}</div>
                <h3 className="text-[20px] font-bold text-[#14182B]">{activeEq.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveEq(null)}
                className="p-1.5 rounded-lg text-[#5F657A] hover:bg-[#F7F8FC]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#14182B] mb-1">Quantity</label>
                <input
                  type="number"
                  min={1}
                  max={activeEq.available_qty}
                  value={qty}
                  onChange={(e) => setQty(Number(e.target.value))}
                  className="cf-input px-3 py-2.5 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#14182B] mb-1">Pickup</label>
                <input
                  type="date"
                  value={pickupDate}
                  onChange={(e) => setPickupDate(e.target.value)}
                  className="cf-input px-2.5 py-2.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#14182B] mb-1">Return</label>
                <input
                  type="date"
                  value={returnDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                  className="cf-input px-2.5 py-2.5 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#14182B] mb-1">Course or project purpose</label>
              <textarea
                required
                rows={3}
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                placeholder="Explain which lab practical or research project this is for..."
                className="cf-input p-3 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => setActiveEq(null)}
                className="py-3 cf-btn-soft text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="py-3 cf-btn-primary text-sm inline-flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{submitting ? 'Sending…' : 'Submit request'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
