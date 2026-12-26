import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Search,
  Sparkles,
} from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { SafeImage } from '../components/SafeImage';
import { useCampus } from '../context/CampusContext';
import { EventCategory } from '../types/campus';

const CATEGORIES: EventCategory[] = ['Music', 'Workshop', 'Seminar', 'Sports'];
const CATEGORY_TITLE: Record<EventCategory, string> = {
  Music: 'Music',
  Workshop: 'Workshops',
  Seminar: 'Seminars',
  Sports: 'Sports',
};

type EventFilterMode = 'all' | 'live' | 'today' | 'week' | 'saved' | 'categories';

export const EventsPage: React.FC = () => {
  const { events, toggleBookmark, openAi } = useCampus();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();

  const initialMode = (params.get('filter') as EventFilterMode) || 'all';
  const initialCat = (params.get('category') as EventCategory) || null;
  const initialSearch = params.get('q') || '';

  const [mode, setMode] = useState<EventFilterMode>(initialMode);
  const [selectedCat, setSelectedCat] = useState<EventCategory | null>(initialCat);
  const [search, setSearch] = useState(initialSearch);
  const [catMenuOpen, setCatMenuOpen] = useState(false);
  const [heroIdx, setHeroIdx] = useState(0);

  const featured = events[heroIdx % Math.max(events.length, 1)];

  const applyFilter = (nextMode: EventFilterMode, cat: EventCategory | null = null) => {
    setMode(nextMode);
    setSelectedCat(cat);
    const next = new URLSearchParams();
    if (nextMode !== 'all') next.set('filter', nextMode);
    if (cat) next.set('category', cat);
    if (search.trim()) next.set('q', search.trim());
    setParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((e) => {
      if (q) {
        const hay = `${e.title} ${e.organizer} ${e.venue} ${e.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (selectedCat) return e.category === selectedCat;
      if (mode === 'live') return e.is_live;
      if (mode === 'today') return e.is_today;
      if (mode === 'week') return e.is_this_week;
      if (mode === 'saved') return Boolean(e.is_saved);
      return true;
    });
  }, [events, search, mode, selectedCat]);

  const isDefaultMainView =
    mode === 'all' && !selectedCat && !search.trim();

  const heading = search.trim()
    ? 'Search results'
    : selectedCat
    ? CATEGORY_TITLE[selectedCat]
    : mode === 'live'
    ? 'Live on campus'
    : mode === 'today'
    ? 'Today, 26 December'
    : mode === 'week'
    ? 'This week'
    : mode === 'saved'
    ? 'Saved events'
    : mode === 'categories'
    ? 'Browse by category'
    : 'Campus events';

  const listLabel = search.trim()
    ? `${filtered.length} ${filtered.length === 1 ? 'result' : 'results'} for “${search.trim()}”`
    : mode === 'saved'
    ? 'Your bookmarks'
    : mode === 'categories'
    ? 'Pick a category'
    : `${filtered.length} ${filtered.length === 1 ? 'event' : 'events'}`;

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[30px] sm:text-[34px] font-extrabold tracking-tight text-[#14182B]">
            {heading}
          </h1>
          {isDefaultMainView && (
            <p className="text-[15px] text-[#5F657A] mt-0.5">
              Find seminars, workshops and activities across campus.
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => applyFilter('saved', null)}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-colors self-start sm:self-auto whitespace-nowrap ${
            mode === 'saved'
              ? 'bg-[#F2EEFF] text-[#5B3CE6] border-[#F2EEFF]'
              : 'bg-white text-[#14182B] border-[#E6E8F0] hover:bg-[#F7F8FC]'
          }`}
        >
          <Bookmark className="w-4 h-4" />
          <span>Saved events</span>
        </button>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#7B8299] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by event, organizer or venue"
            className="cf-input pl-11 pr-4 py-2.5 text-sm"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: 'All events' },
              { id: 'live', label: 'Live now' },
              { id: 'today', label: 'Today' },
              { id: 'week', label: 'This week' },
            ] as const
          ).map((btn) => {
            const active = !selectedCat && !search.trim() && mode === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => {
                  setSearch('');
                  applyFilter(btn.id, null);
                }}
                className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[#5B3CE6] text-white border-[#5B3CE6]'
                    : 'bg-white text-[#14182B] border-[#E6E8F0] hover:bg-[#F7F8FC]'
                }`}
              >
                {btn.label}
              </button>
            );
          })}

          <div className="relative">
            <button
              type="button"
              onClick={() => setCatMenuOpen((v) => !v)}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border whitespace-nowrap inline-flex items-center gap-1.5 transition-colors ${
                selectedCat || mode === 'categories'
                  ? 'bg-[#5B3CE6] text-white border-[#5B3CE6]'
                  : 'bg-white text-[#14182B] border-[#E6E8F0] hover:bg-[#F7F8FC]'
              }`}
            >
              <span>{selectedCat || 'All categories'}</span>
              <ChevronDown className="w-4 h-4" />
            </button>
            {catMenuOpen && (
              <>
                <div className="fixed inset-0 z-20" onClick={() => setCatMenuOpen(false)} />
                <div className="absolute right-0 mt-2 w-48 bg-white border border-[#E6E8F0] rounded-2xl shadow-xl py-1.5 z-30">
                  <button
                    type="button"
                    onClick={() => {
                      setCatMenuOpen(false);
                      applyFilter('categories', null);
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-[#14182B] hover:bg-[#F7F8FC] font-medium"
                  >
                    Browse all categories
                  </button>
                  {CATEGORIES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => {
                        setCatMenuOpen(false);
                        applyFilter('all', c);
                      }}
                      className={`w-full text-left px-4 py-2 text-sm hover:bg-[#F7F8FC] ${
                        selectedCat === c ? 'text-[#5B3CE6] font-semibold bg-[#F2EEFF]' : 'text-[#14182B]'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Default Layout (matches Events_79121ee7.png) */}
      {isDefaultMainView ? (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-8 relative rounded-[20px] overflow-hidden bg-[#1D1B34] min-h-[300px] sm:min-h-[330px] flex flex-col justify-between p-6 sm:p-8">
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
                      {featured.is_live ? 'Live now' : featured.category}
                    </span>
                  </div>
                  <div className="relative z-10 flex flex-col gap-4">
                    <div>
                      <h2 className="text-[30px] sm:text-[38px] font-extrabold tracking-tight text-white leading-tight">
                        {featured.title}
                      </h2>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/90 mt-2 tabular-nums">
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="w-4 h-4" />
                          {featured.venue}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-4 h-4" />
                          {featured.time_range}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <Link
                        to={`/events/${featured.id}`}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-[#F5F3FF] text-[#14182B] text-sm font-bold"
                      >
                        <span>Join event</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setHeroIdx((i) => (i - 1 + events.length) % events.length)}
                          className="w-9 h-9 rounded-full border border-white/40 bg-black/25 hover:bg-black/45 text-white flex items-center justify-center"
                          aria-label="Previous featured event"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setHeroIdx((i) => (i + 1) % events.length)}
                          className="w-9 h-9 rounded-full border border-white/40 bg-black/25 hover:bg-black/45 text-white flex items-center justify-center"
                          aria-label="Next featured event"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {featured && (
              <div className="lg:col-span-4 cf-card p-6 flex flex-col justify-between">
                <div>
                  <h2 className="text-[20px] font-bold text-[#14182B]">About this event</h2>
                  <p className="text-sm text-[#5F657A] leading-relaxed mt-3">{featured.about}</p>
                  <div className="mt-5 space-y-3 text-sm border-t border-[#ECEEF6] pt-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#5F657A]">Organizer</span>
                      <span className="font-bold text-[#14182B]">{featured.organizer}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#5F657A]">Admission</span>
                      <span className="font-bold text-[#14182B]">{featured.admission}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#5F657A]">Entry</span>
                      <span className="font-bold text-[#14182B]">{featured.entry_note}</span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleBookmark(featured.id)}
                  className="w-full mt-5 py-3 cf-btn-soft text-sm inline-flex items-center justify-center gap-2"
                >
                  <Bookmark className="w-4 h-4" fill={featured.is_saved ? 'currentColor' : 'none'} />
                  <span>{featured.is_saved ? 'Saved' : 'Save event'}</span>
                </button>
              </div>
            )}
          </div>

          <section className="space-y-4">
            <h2 className="text-[22px] font-bold text-[#14182B]">Coming up this week</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.filter((e) => e.id !== 1).map((ev) => (
                <article key={ev.id} className="cf-card overflow-hidden flex flex-col">
                  <button
                    type="button"
                    onClick={() => navigate(`/events/${ev.id}`)}
                    className="block w-full aspect-[16/9] overflow-hidden"
                  >
                    <SafeImage
                      src={ev.image_url}
                      alt={ev.title}
                      className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-200"
                    />
                  </button>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#5B3CE6] tabular-nums">
                          {ev.short_date} · {ev.time_start}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleBookmark(ev.id)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            ev.is_saved ? 'text-[#5B3CE6] bg-[#F2EEFF]' : 'text-[#5F657A] hover:bg-[#F5F6FB]'
                          }`}
                          aria-label="Toggle bookmark"
                        >
                          <Bookmark className="w-4 h-4" fill={ev.is_saved ? 'currentColor' : 'none'} />
                        </button>
                      </div>
                      <h3 className="text-[17px] font-bold text-[#14182B] mt-1">{ev.title}</h3>
                      <div className="flex items-center justify-between text-xs text-[#5F657A] mt-2">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          {ev.venue}
                        </span>
                        <span className="font-medium text-[#4B5168]">{ev.category}</span>
                      </div>
                    </div>
                    <Link
                      to={`/events/${ev.id}`}
                      className="w-full py-2.5 cf-btn-soft text-sm text-center"
                    >
                      View event
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </>
      ) : (
        /* Filtered / Category / Saved / Search Layout (matches F1–F8 screenshots) */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[18px] font-bold text-[#14182B]">{listLabel}</h2>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  applyFilter('all', null);
                }}
                className="px-3.5 py-1.5 rounded-xl bg-[#F2EEFF] text-[#5B3CE6] text-xs font-semibold hover:bg-[#E8E0FF]"
              >
                All events
              </button>
            </div>

            {mode === 'categories' && !selectedCat && !search.trim() ? (
              <div className="space-y-3">
                {(['Workshop', 'Seminar', 'Sports', 'Music'] as EventCategory[]).map((cat) => {
                  const sample = events.find((e) => e.category === cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => applyFilter('all', cat)}
                      className="w-full cf-card p-4 flex items-center justify-between gap-4 hover:border-[#5B3CE6]/40 transition-colors text-left"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <SafeImage
                          src={sample?.image_url || '/assets/images/event_robotics.jpg'}
                          alt={cat}
                          className="w-28 h-[72px] rounded-xl object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-[17px] font-bold text-[#14182B]">{cat}</div>
                          <div className="text-sm text-[#5F657A] truncate mt-0.5">
                            {sample?.title || 'Upcoming campus events'}
                          </div>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-[#5B3CE6] shrink-0" />
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-3">
                {filtered.length === 0 ? (
                  <div className="cf-card p-8 text-center">
                    <p className="text-sm text-[#5F657A]">
                      No events matched this filter. Try browsing everything happening this week.
                    </p>
                  </div>
                ) : (
                  filtered.map((ev) => (
                    <div
                      key={ev.id}
                      className="cf-card p-4 flex items-center justify-between gap-4 hover:border-[#5B3CE6]/30 transition-colors"
                    >
                      <Link
                        to={`/events/${ev.id}`}
                        className="flex items-center gap-4 min-w-0 flex-1"
                      >
                        <SafeImage
                          src={ev.image_url}
                          alt={ev.title}
                          className="w-28 sm:w-36 h-[78px] rounded-xl object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#5B3CE6] tabular-nums">
                            {ev.short_date} · {ev.time_start}
                          </div>
                          <div className="text-[17px] font-bold text-[#14182B] truncate mt-0.5">
                            {ev.title}
                          </div>
                          <div className="text-sm text-[#5F657A] mt-0.5">
                            {ev.venue} · {ev.category}
                          </div>
                        </div>
                      </Link>

                      {mode === 'saved' ? (
                        <button
                          type="button"
                          onClick={() => toggleBookmark(ev.id)}
                          className="px-4 py-2 cf-btn-soft text-xs shrink-0"
                        >
                          Remove
                        </button>
                      ) : (
                        <Link to={`/events/${ev.id}`} className="p-2 text-[#5F657A] shrink-0">
                          <ChevronRight className="w-5 h-5" />
                        </Link>
                      )}
                    </div>
                  ))
                )}

                {mode !== 'week' && (
                  <div className="cf-card p-6">
                    <h3 className="text-[17px] font-bold text-[#14182B]">
                      {mode === 'saved' ? 'Keep events here' : 'More to explore'}
                    </h3>
                    <p className="text-sm text-[#5F657A] mt-1">
                      {mode === 'saved'
                        ? 'Use the bookmark on any event to save it here. Joining an event is a separate step.'
                        : 'Browse other campus programs, seminars and workshops this week.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearch('');
                        applyFilter('week', null);
                      }}
                      className="mt-4 px-5 py-2.5 cf-btn-primary text-sm"
                    >
                      Browse this week
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <aside className="lg:col-span-4 space-y-5">
            <div className="cf-card p-6">
              <h2 className="text-[18px] font-bold text-[#14182B] mb-3.5">Categories</h2>
              <div className="space-y-2">
                {CATEGORIES.map((cat) => {
                  const active = selectedCat === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setSearch('');
                        applyFilter('all', cat);
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-semibold transition-colors ${
                        active
                          ? 'bg-[#F2EEFF] text-[#5B3CE6]'
                          : 'bg-[#F7F8FC] text-[#14182B] hover:bg-[#F2EEFF] hover:text-[#5B3CE6]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <Calendar className="w-4 h-4" />
                        {cat}
                      </span>
                      <ChevronRight className="w-4 h-4 opacity-70" />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="cf-card p-6">
              <h2 className="text-[17px] font-bold text-[#14182B] mb-3">Need help choosing?</h2>
              <button
                type="button"
                onClick={openAi}
                className="w-full flex items-center justify-between px-3.5 py-3 rounded-xl bg-[#F7F8FC] hover:bg-[#F2EEFF] text-sm font-semibold text-[#14182B] hover:text-[#5B3CE6] transition-colors"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4" />
                  Ask Campus AI
                </span>
                <ChevronRight className="w-4 h-4 opacity-70" />
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
