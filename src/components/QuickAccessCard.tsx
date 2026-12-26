import React from 'react';
import { Bell, Calendar, ChevronRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCampus } from '../context/CampusContext';

export const QuickAccessCard: React.FC = () => {
  const { openAi } = useCampus();

  return (
    <div className="cf-card p-6">
      <h2 className="text-[18px] font-bold text-[#14182B] mb-4">Quick access</h2>
      <div className="divide-y divide-[#ECEEF6]">
        <Link
          to="/events"
          className="flex items-center justify-between gap-3 py-3.5 first:pt-1 group"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-[#F2EEFF] text-[#5B3CE6] flex items-center justify-center shrink-0">
              <Calendar className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <div className="text-sm font-bold text-[#14182B] group-hover:text-[#5B3CE6] transition-colors">
                Campus events
              </div>
              <div className="text-xs text-[#5F657A]">See what&apos;s on this week.</div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#7B8299] shrink-0" />
        </Link>

        <button
          type="button"
          onClick={openAi}
          className="w-full flex items-center justify-between gap-3 py-3.5 text-left group"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-[#F2EEFF] text-[#5B3CE6] flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <div className="text-sm font-bold text-[#14182B] group-hover:text-[#5B3CE6] transition-colors">
                Ask Campus AI
              </div>
              <div className="text-xs text-[#5F657A]">Find answers about campus life.</div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#7B8299] shrink-0" />
        </button>

        <Link
          to="/profile"
          className="flex items-center justify-between gap-3 py-3.5 last:pb-1 group"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-[#F2EEFF] text-[#5B3CE6] flex items-center justify-center shrink-0">
              <Bell className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <div className="text-sm font-bold text-[#14182B] group-hover:text-[#5B3CE6] transition-colors">
                Notification preferences
              </div>
              <div className="text-xs text-[#5F657A]">Manage alerts in your profile.</div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#7B8299] shrink-0" />
        </Link>
      </div>
    </div>
  );
};
