import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, MapPin, Phone, Siren, X } from 'lucide-react';
import { useCampus } from '../context/CampusContext';

export const EmergencyModal: React.FC = () => {
  const { emergencyOpen, closeEmergency, triggerEmergency } = useCampus();
  const [location, setLocation] = useState('Central Field, main entrance');
  const [editing, setEditing] = useState(false);
  const [shareLive, setShareLive] = useState(false);
  const [progress, setProgress] = useState(0);
  const [sent, setSent] = useState(false);
  const timerRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);

  useEffect(() => {
    if (!emergencyOpen) {
      setProgress(0);
      setSent(false);
      setEditing(false);
    }
  }, [emergencyOpen]);

  const stopHold = () => {
    if (timerRef.current) {
      cancelAnimationFrame(timerRef.current);
      timerRef.current = null;
    }
    if (!sent) setProgress(0);
  };

  const startHold = () => {
    if (sent) return;
    startRef.current = performance.now();
    const tick = (now: number) => {
      const pct = Math.min(100, ((now - startRef.current) / 2000) * 100);
      setProgress(pct);
      if (pct >= 100) {
        timerRef.current = null;
        setSent(true);
        triggerEmergency(location, shareLive);
      } else {
        timerRef.current = requestAnimationFrame(tick);
      }
    };
    timerRef.current = requestAnimationFrame(tick);
  };

  if (!emergencyOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#14182B]/40 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={closeEmergency}
    >
      <div
        className="w-full max-w-[460px] bg-white rounded-3xl border border-[#E6E8F0] shadow-2xl p-6 sm:p-7 animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#FEECEF] text-[#D92D45] flex items-center justify-center shrink-0">
              <Siren className="w-5 h-5" />
            </span>
            <h2 className="text-[22px] font-bold tracking-tight text-[#14182B]">
              Emergency assistance
            </h2>
          </div>
          <button
            type="button"
            onClick={closeEmergency}
            className="p-1.5 rounded-lg text-[#5F657A] hover:bg-[#F7F8FC]"
            aria-label="Close emergency modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {sent ? (
          <div className="py-4 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#E6F7F0] text-[#0D6B4E] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#14182B]">Campus security alerted</h3>
              <p className="text-sm text-[#5F657A] mt-1">
                A patrol team has been notified with your name, student ID, and location: <strong className="text-[#14182B]">{location}</strong>.
              </p>
            </div>
            <button
              type="button"
              onClick={closeEmergency}
              className="w-full py-3 cf-btn-primary text-sm"
            >
              Close
            </button>
          </div>
        ) : (
          <>
            <p className="text-sm text-[#5F657A] leading-relaxed mb-4">
              If someone is in immediate danger, call 999 for police, fire or medical help in Bangladesh.
            </p>

            <a
              href="tel:999"
              className="w-full py-3 rounded-xl bg-[#C92138] hover:bg-[#B21A2F] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors mb-5"
            >
              <Phone className="w-4 h-4" />
              <span>Call 999</span>
            </a>

            <div className="border border-[#ECEEF6] rounded-2xl p-4 mb-5 bg-[#FAFBFD]">
              <h3 className="text-[15px] font-bold text-[#14182B]">Alert campus security</h3>
              <p className="text-xs text-[#5F657A] mt-1 leading-relaxed">
                Campus security will receive your name, student ID and the location below. This does not call 999.
              </p>

              <div className="mt-3.5 bg-white border border-[#E6E8F0] rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <MapPin className="w-4 h-4 text-[#5F657A] shrink-0" />
                  {editing ? (
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      onBlur={() => setEditing(false)}
                      autoFocus
                      className="w-full text-sm text-[#14182B] font-medium focus:outline-none"
                    />
                  ) : (
                    <span className="text-sm text-[#14182B] font-medium truncate">{location}</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setEditing((v) => !v)}
                  className="text-xs font-semibold text-[#5B3CE6] hover:underline shrink-0"
                >
                  {editing ? 'Done' : 'Edit'}
                </button>
              </div>

              <label className="mt-3.5 flex items-center gap-2.5 text-sm text-[#14182B] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={shareLive}
                  onChange={(e) => setShareLive(e.target.checked)}
                  className="w-4 h-4 rounded border-[#CBD0DF] accent-[#5B3CE6]"
                />
                <span>Share live location for 15 minutes</span>
              </label>
            </div>

            <button
              type="button"
              onPointerDown={startHold}
              onPointerUp={stopHold}
              onPointerLeave={stopHold}
              onPointerCancel={stopHold}
              className="relative w-full py-3.5 rounded-xl bg-[#FEECEF] text-[#D92D45] font-semibold text-sm overflow-hidden select-none touch-none transition-colors hover:bg-[#FDE2E7]"
            >
              <span
                className="absolute inset-y-0 left-0 bg-[#D92D45]/20 transition-none"
                style={{ width: `${progress}%` }}
              />
              <span className="relative z-10">
                {progress > 0 ? 'Keep holding to alert security…' : 'Hold for 2 seconds to alert security'}
              </span>
            </button>

            <button
              type="button"
              onClick={closeEmergency}
              className="w-full mt-3 py-2.5 text-sm font-semibold text-[#5F657A] hover:text-[#14182B]"
            >
              Cancel
            </button>
          </>
        )}
      </div>
    </div>
  );
};
