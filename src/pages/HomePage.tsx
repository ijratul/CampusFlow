import React, { useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  FilePlus2,
  MapPin,
  Megaphone,
  Package,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { SafeImage } from '../components/SafeImage';
import { useCampus } from '../context/CampusContext';

const CATEGORY_TONES: Record<string, string> = {
  Workshop: 'bg-[#F2EEFF] text-[#5B3CE6]',
  Seminar: 'bg-[#E6F7F0] text-[#0D6B4E]',
  Sports: 'bg-[#FFF1E3] text-[#A34B0B]',
  Music: 'bg-[#FEECEF] text-[#D92D45]',
};

const REPORT_BADGE: Record<string, string> = {
  'In progress': 'bg-[#EBF0FF] text-[#3548C9]',
  Resolved: 'bg-[#E6F7F0] text-[#0D6B4E]',
  Pending: 'bg-[#FFF1E3] text-[#A34B0B]',
};

export const HomePage: React.FC = () => {
  const {
    user,
    events,
    lostFound,
    reports,
    notices,
    toggleBookmark,
    openNewReport,
    openAi,
  } = useCampus();
  const navigate = useNavigate();

  const [heroIdx, setHeroIdx] = useState(0);
  const featured = events[heroIdx % Math.max(events.length, 1)];
  const upcoming = events.filter((e) => e.id !== 1).slice(0, 3);
  const recentLostFound = lostFound.filter((i) => i.status === 'open').slice(0, 3);
  const recentReports = reports.slice(0, 2);
  const recentNotices = notices.slice(0, 2);

  const firstName = (user?.name || 'Tanvir').split(' ')[0];

  const prevHero = () => setHeroIdx((i) => (i - 1 + events.length) % events.length);
  const nextHero = () => setHeroIdx((i) => (i + 1) % events.length);

  return (
    <div className="space-y-6">
      {/* Greeting header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="text-[30px] sm:text-[34px] font-extrabold tracking-tight text-[#14182B]">
            Welcome back, {firstName}!
          </h1>
          <p className="text-[15px] text-[#5F657A] mt-0.5">
            Here&apos;s what&apos;s happening at Varendra University today.
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-[#4B5168] font-medium whitespace-nowrap">
          <Calendar className="w-4 h-4 text-[#5F657A]" />
          <span>Saturday, 26 December 2026</span>
        </div>
      </div>

      {/* Row 1: Featured event banner + Quick actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 relative rounded-[20px] overflow-hidden bg-[#1D1B34] min-h-[300px] sm:min-h-[328px] flex flex-col justify-between p-6 sm:p-8">
          {featured && (
            <>
              <SafeImage
                src={featured.image_url}
                alt={featured.title}
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#131026]/90 via-[#131026]/35 to-[#131026]/20" />

              <div className="relative z-10">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#B42336] text-xs font-semibold shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-[#D92D45]" />
                  {featured.is_live ? 'Live now' : `${featured.short_date} · ${featured.category}`}
                </span>
              </div>

              <div className="relative z-10 flex flex-col justify-end gap-4">
                <div>
                  <h2 className="text-[30px] sm:text-[38px] font-extrabold tracking-tight text-white leading-tight text-balance">
                    {featured.title}
                  </h2>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/90 mt-2">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-4 h-4" />
                      {featured.venue}
                    </span>
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Clock className="w-4 h-4" />
                      {featured.time_range}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <Link
                    to={`/events/${featured.id}`}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-[#F5F3FF] text-[#14182B] text-sm font-bold transition-colors whitespace-nowrap"
                  >
                    <span>Join event</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={prevHero}
                      className="w-9 h-9 rounded-full border border-white/40 bg-black/25 hover:bg-black/45 text-white flex items-center justify-center transition-colors"
                      aria-label="Previous event"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={nextHero}
                      className="w-9 h-9 rounded-full border border-white/40 bg-black/25 hover:bg-black/45 text-white flex items-center justify-center transition-colors"
                      aria-label="Next event"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="lg:col-span-4 cf-card p-6 flex flex-col justify-between">
          <h2 className="text-[20px] font-bold text-[#14182B] mb-2">Quick actions</h2>
          <div className="divide-y divide-[#ECEEF6] flex-1 flex flex-col justify-between">
            <button
              type="button"
              onClick={() => openNewReport('Classroom')}
              className="w-full flex items-center justify-between gap-3 py-3 text-left group"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="w-10 h-10 rounded-xl bg-[#F2EEFF] text-[#5B3CE6] flex items-center justify-center shrink-0">
                  <FilePlus2 className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#14182B] group-hover:text-[#5B3CE6] transition-colors">
                    Report an issue
                  </div>
                  <div className="text-xs text-[#5F657A]">Classroom, lab or facilities</div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#7B8299] shrink-0" />
            </button>

            <Link
              to="/lost-found/post"
              className="flex items-center justify-between gap-3 py-3 group"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="w-10 h-10 rounded-xl bg-[#FFF1E3] text-[#A34B0B] flex items-center justify-center shrink-0">
                  <Package className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#14182B] group-hover:text-[#5B3CE6] transition-colors">
                    Post a lost or found item
                  </div>
                  <div className="text-xs text-[#5F657A]">Share item details and location</div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#7B8299] shrink-0" />
            </Link>

            <Link
              to="/safety-report"
              className="flex items-center justify-between gap-3 py-3 group"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="w-10 h-10 rounded-xl bg-[#E6F7F0] text-[#0D6B4E] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#14182B] group-hover:text-[#5B3CE6] transition-colors">
                    Report a safety concern
                  </div>
                  <div className="text-xs text-[#5F657A]">Anonymous reporting available</div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#7B8299] shrink-0" />
            </Link>

            <button
              type="button"
              onClick={openAi}
              className="w-full flex items-center justify-between gap-3 py-3 text-left group"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="w-10 h-10 rounded-xl bg-[#EBF0FF] text-[#3548C9] flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#14182B] group-hover:text-[#5B3CE6] transition-colors">
                    Ask Campus AI
                  </div>
                  <div className="text-xs text-[#5F657A]">Get answers about campus life</div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#7B8299] shrink-0" />
            </button>
          </div>
        </div>
      </div>

      {/* Row 2: Upcoming events + Lost & Found */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 cf-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[20px] font-bold text-[#14182B]">Upcoming events</h2>
            <Link
              to="/events"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5B3CE6] hover:underline whitespace-nowrap"
            >
              All events <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="divide-y divide-[#ECEEF6]">
            {upcoming.map((ev) => (
              <div
                key={ev.id}
                className="flex items-center justify-between gap-3 sm:gap-4 py-4 first:pt-2 last:pb-1"
              >
                <button
                  type="button"
                  onClick={() => navigate(`/events/${ev.id}`)}
                  className="flex items-center gap-3 sm:gap-4 min-w-0 text-left flex-1 group"
                >
                  <div className="w-10 text-center shrink-0 tabular-nums">
                    <div className="text-[10px] font-bold text-[#5B3CE6] tracking-wide">
                      {ev.date_month}
                    </div>
                    <div className="text-[22px] font-extrabold text-[#14182B] leading-none mt-0.5">
                      {ev.date_day}
                    </div>
                  </div>
                  <SafeImage
                    src={ev.image_url}
                    alt={ev.title}
                    className="w-[88px] sm:w-[100px] h-[60px] rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-[15px] font-bold text-[#14182B] group-hover:text-[#5B3CE6] transition-colors truncate">
                      {ev.title}
                    </div>
                    <div className="text-xs text-[#5F657A] flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1 tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {ev.time_start}
                      </span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {ev.venue}
                      </span>
                    </div>
                  </div>
                </button>

                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`hidden sm:inline-block px-2.5 py-1 rounded-lg text-xs font-semibold ${
                      CATEGORY_TONES[ev.category] || 'bg-[#F2EEFF] text-[#5B3CE6]'
                    }`}
                  >
                    {ev.category}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleBookmark(ev.id)}
                    className={`p-2 rounded-lg transition-colors ${
                      ev.is_saved
                        ? 'text-[#5B3CE6] bg-[#F2EEFF]'
                        : 'text-[#5F657A] hover:bg-[#F5F6FB]'
                    }`}
                    aria-label={ev.is_saved ? 'Remove bookmark' : 'Save event'}
                  >
                    <Bookmark className="w-4 h-4" fill={ev.is_saved ? 'currentColor' : 'none'} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 cf-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[20px] font-bold text-[#14182B]">Lost &amp; Found</h2>
            <Link
              to="/lost-found"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5B3CE6] hover:underline whitespace-nowrap"
            >
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="divide-y divide-[#ECEEF6]">
            {recentLostFound.map((item) => (
              <Link
                key={item.id}
                to={`/lost-found/${item.id}`}
                className="flex items-center justify-between gap-3 py-3.5 first:pt-2 last:pb-1 group"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <SafeImage
                    src={item.image_url}
                    alt={item.title}
                    className="w-[68px] h-[56px] rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#14182B] group-hover:text-[#5B3CE6] transition-colors truncate">
                      {item.title}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                          item.type === 'found'
                            ? 'bg-[#E6F7F0] text-[#0D6B4E]'
                            : 'bg-[#FFF1E3] text-[#A34B0B]'
                        }`}
                      >
                        {item.type === 'found' ? 'Found' : 'Lost'}
                      </span>
                      <span className="text-xs text-[#5F657A] truncate">{item.location_name}</span>
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#7B8299] shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Row 3: My reports + Campus notices */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 cf-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[20px] font-bold text-[#14182B]">My reports</h2>
            <Link
              to="/reports"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5B3CE6] hover:underline whitespace-nowrap"
            >
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="divide-y divide-[#ECEEF6]">
            {recentReports.map((rep) => (
              <Link
                key={rep.id}
                to={`/reports/${rep.id}`}
                className="flex items-center justify-between gap-3 py-3.5 first:pt-1 last:pb-1 group"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="w-10 h-10 rounded-xl bg-[#F2EEFF] text-[#5B3CE6] flex items-center justify-center shrink-0">
                    <FilePlus2 className="w-5 h-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#14182B] group-hover:text-[#5B3CE6] transition-colors truncate">
                      {rep.title}
                    </div>
                    <div className="text-xs text-[#5F657A] truncate">{rep.location}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                      REPORT_BADGE[rep.status] || 'bg-[#F2EEFF] text-[#5B3CE6]'
                    }`}
                  >
                    {rep.status}
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#7B8299]" />
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 cf-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[20px] font-bold text-[#14182B]">Campus notices</h2>
            <Link
              to="/notices"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5B3CE6] hover:underline whitespace-nowrap"
            >
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="divide-y divide-[#ECEEF6]">
            {recentNotices.map((n) => (
              <Link
                key={n.id}
                to={`/notices/${n.id}`}
                className="flex items-center justify-between gap-3 py-3.5 first:pt-1 last:pb-1 group"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="w-10 h-10 rounded-xl bg-[#F2EEFF] text-[#5B3CE6] flex items-center justify-center shrink-0">
                    <Megaphone className="w-5 h-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#14182B] group-hover:text-[#5B3CE6] transition-colors truncate">
                      {n.title}
                    </div>
                    <div className="text-xs text-[#5F657A] truncate">
                      {n.source} · {n.posted_ago}
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#7B8299] shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
