import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, MapPin, Plus, Search } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { SafeImage } from '../components/SafeImage';
import { useCampus } from '../context/CampusContext';

type LfTab = 'all' | 'lost' | 'found' | 'mine' | 'locations';

export const LostFoundPage: React.FC = () => {
  const { lostFound, locations } = useCampus();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();

  const [tab, setTab] = useState<LfTab>((params.get('tab') as LfTab) || 'all');
  const [selectedLoc, setSelectedLoc] = useState<string | null>(params.get('location') || null);
  const [search, setSearch] = useState(params.get('q') || '');
  const [oldestFirst, setOldestFirst] = useState(params.get('sort') === 'oldest');
  const [locMenuOpen, setLocMenuOpen] = useState(false);

  const applyTab = (nextTab: LfTab, loc: string | null = null) => {
    setTab(nextTab);
    setSelectedLoc(loc);
    const next = new URLSearchParams();
    if (nextTab !== 'all') next.set('tab', nextTab);
    if (loc) next.set('location', loc);
    if (oldestFirst) next.set('sort', 'oldest');
    setParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = lostFound.filter((item) => {
      if (tab === 'mine') return Boolean(item.is_mine);
      if (item.status === 'returned' && !q) return false;
      if (q) {
        const hay = `${item.title} ${item.description} ${item.location_name}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (selectedLoc) return item.location_name === selectedLoc;
      if (tab === 'lost') return item.type === 'lost';
      if (tab === 'found') return item.type === 'found';
      return true;
    });
    return [...list].sort((a, b) =>
      oldestFirst
        ? a.created_at.localeCompare(b.created_at)
        : b.created_at.localeCompare(a.created_at)
    );
  }, [lostFound, tab, selectedLoc, search, oldestFirst]);

  const isGridView = tab === 'all' && !selectedLoc && !search.trim() && !oldestFirst;

  const heading = search.trim()
    ? 'Search results'
    : selectedLoc
    ? selectedLoc
    : tab === 'lost'
    ? 'Lost items'
    : tab === 'found'
    ? 'Found items'
    : tab === 'mine'
    ? 'My posts'
    : tab === 'locations'
    ? 'Browse by location'
    : oldestFirst
    ? 'Oldest first'
    : 'Lost & Found';

  const listLabel = search.trim()
    ? `${filtered.length} ${filtered.length === 1 ? 'result' : 'results'} for “${search.trim()}”`
    : tab === 'mine'
    ? 'Your listings'
    : tab === 'locations'
    ? 'Choose a campus location'
    : `${filtered.length} ${filtered.length === 1 ? 'item' : 'items'}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[30px] sm:text-[34px] font-extrabold tracking-tight text-[#14182B]">
            {heading}
          </h1>
          {isGridView && (
            <p className="text-[15px] text-[#5F657A] mt-0.5">
              Find a missing item or help someone get theirs back.
            </p>
          )}
        </div>
        <Link
          to="/lost-found/post"
          className="cf-btn-primary px-5 py-2.5 text-sm inline-flex items-center gap-2 self-start sm:self-auto whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Post an item</span>
        </Link>
      </div>

      {/* Search & filter bar */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#7B8299] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by item name, description or location"
            className="cf-input pl-11 pr-4 py-2.5 text-sm"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: 'All items' },
              { id: 'lost', label: 'Lost' },
              { id: 'found', label: 'Found' },
              { id: 'mine', label: 'My posts' },
            ] as const
          ).map((btn) => {
            const active = !selectedLoc && !search.trim() && tab === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => {
                  setSearch('');
                  applyTab(btn.id, null);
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
              onClick={() => setLocMenuOpen((v) => !v)}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border whitespace-nowrap inline-flex items-center gap-1.5 transition-colors ${
                selectedLoc || tab === 'locations'
                  ? 'bg-[#5B3CE6] text-white border-[#5B3CE6]'
                  : 'bg-white text-[#14182B] border-[#E6E8F0] hover:bg-[#F7F8FC]'
              }`}
            >
              <span>{selectedLoc || 'All locations'}</span>
              <ChevronDown className="w-4 h-4" />
            </button>
            {locMenuOpen && (
              <>
                <div className="fixed inset-0 z-20" onClick={() => setLocMenuOpen(false)} />
                <div className="absolute right-0 mt-2 w-52 bg-white border border-[#E6E8F0] rounded-2xl shadow-xl py-1.5 z-30">
                  <button
                    type="button"
                    onClick={() => {
                      setLocMenuOpen(false);
                      applyTab('locations', null);
                    }}
                    className="w-full text-left px-4 py-2 text-sm font-medium text-[#14182B] hover:bg-[#F7F8FC]"
                  >
                    Browse all locations
                  </button>
                  {locations.map((loc) => (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => {
                        setLocMenuOpen(false);
                        applyTab('all', loc.name);
                      }}
                      className={`w-full text-left px-4 py-2 text-sm hover:bg-[#F7F8FC] ${
                        selectedLoc === loc.name ? 'text-[#5B3CE6] font-semibold bg-[#F2EEFF]' : 'text-[#14182B]'
                      }`}
                    >
                      {loc.name}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main 3-column grid (Lost___Found_ca70ada9.png) */}
      {isGridView ? (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[20px] font-bold text-[#14182B]">Recent posts</h2>
            <button
              type="button"
              onClick={() => setOldestFirst((v) => !v)}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14182B] hover:text-[#5B3CE6]"
            >
              <span>{oldestFirst ? 'Oldest first' : 'Newest first'}</span>
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item) => (
              <article key={item.id} className="cf-card overflow-hidden flex flex-col">
                <button
                  type="button"
                  onClick={() => navigate(`/lost-found/${item.id}`)}
                  className="block w-full aspect-[16/9] overflow-hidden"
                >
                  <SafeImage
                    src={item.image_url}
                    alt={item.title}
                    className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-200"
                  />
                </button>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2.5 text-xs">
                      <span
                        className={`px-2.5 py-0.5 rounded-md font-semibold ${
                          item.type === 'found'
                            ? 'bg-[#E6F7F0] text-[#0D6B4E]'
                            : 'bg-[#FFF1E3] text-[#A34B0B]'
                        }`}
                      >
                        {item.type === 'found' ? 'Found' : 'Lost'}
                      </span>
                      <span className="text-[#5F657A] tabular-nums">{item.posted_label}</span>
                    </div>
                    <h3 className="text-[18px] font-bold text-[#14182B] mt-2">{item.title}</h3>
                    <div className="flex items-center gap-1.5 text-xs text-[#5F657A] mt-1">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{item.location_name}</span>
                    </div>
                    <p className="text-sm text-[#5F657A] mt-2.5 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <Link
                    to={
                      item.type === 'found'
                        ? `/lost-found/${item.id}/claim`
                        : `/lost-found/${item.id}/match`
                    }
                    className="w-full py-2.5 cf-btn-soft text-sm text-center"
                  >
                    {item.type === 'found' ? 'Claim item' : 'I found this'}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : (
        /* Filtered / Location / My posts / Oldest first layout (matches B1–B6 & P1–P6) */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[18px] font-bold text-[#14182B]">{listLabel}</h2>
              {oldestFirst && tab === 'all' && !selectedLoc && !search.trim() ? (
                <button
                  type="button"
                  onClick={() => setOldestFirst(false)}
                  className="px-3.5 py-1.5 rounded-xl bg-[#F2EEFF] text-[#5B3CE6] text-xs font-semibold hover:bg-[#E8E0FF]"
                >
                  Newest first
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setOldestFirst(false);
                    applyTab('all', null);
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-[#F2EEFF] text-[#5B3CE6] text-xs font-semibold hover:bg-[#E8E0FF]"
                >
                  All items
                </button>
              )}
            </div>

            {tab === 'locations' && !selectedLoc && !search.trim() ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {locations.map((loc) => (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => applyTab('all', loc.name)}
                    className="cf-card p-4 flex items-center justify-between gap-3 hover:border-[#5B3CE6]/40 transition-colors text-left"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <SafeImage
                        src={loc.sample_image_url}
                        alt={loc.name}
                        className="w-20 h-16 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-[15px] font-bold text-[#14182B] truncate">{loc.name}</div>
                        <div className="text-xs text-[#5F657A] truncate mt-0.5">{loc.sample_item_label}</div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#5B3CE6] shrink-0" />
                  </button>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {filtered.map((item) =>
                  item.status === 'returned' ? (
                    <div key={item.id} className="cf-card p-6">
                      <div className="text-xs font-semibold text-[#0D6B4E]">
                        Returned · {item.returned_date_label || item.posted_label}
                      </div>
                      <h3 className="text-[20px] font-bold text-[#14182B] mt-1">{item.title}</h3>
                      <p className="text-sm text-[#5F657A] mt-1.5">{item.description}</p>
                      <Link
                        to="/lost-found/post"
                        className="inline-flex mt-4 px-5 py-2.5 cf-btn-primary text-sm"
                      >
                        Create another post
                      </Link>
                    </div>
                  ) : (
                    <div
                      key={item.id}
                      className="cf-card p-4 flex items-center justify-between gap-4 hover:border-[#5B3CE6]/30 transition-colors"
                    >
                      <Link
                        to={`/lost-found/${item.id}`}
                        className="flex items-center gap-4 min-w-0 flex-1"
                      >
                        <SafeImage
                          src={item.image_url}
                          alt={item.title}
                          className="w-28 sm:w-32 h-[76px] rounded-xl object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <div
                            className={`text-xs font-semibold tabular-nums ${
                              item.type === 'found' ? 'text-[#0D6B4E]' : 'text-[#A34B0B]'
                            }`}
                          >
                            {item.type === 'found' ? 'Found' : 'Lost'} · {item.posted_label}
                          </div>
                          <div className="text-[17px] font-bold text-[#14182B] truncate mt-0.5">
                            {item.title}
                          </div>
                          <div className="text-sm text-[#5F657A] mt-0.5">{item.location_name}</div>
                        </div>
                      </Link>
                      <Link
                        to={
                          item.type === 'found'
                            ? `/lost-found/${item.id}/claim`
                            : `/lost-found/${item.id}/match`
                        }
                        className="px-4 py-2.5 cf-btn-soft text-xs sm:text-sm shrink-0 whitespace-nowrap"
                      >
                        {item.type === 'found' ? 'Claim item' : 'I found this'}
                      </Link>
                    </div>
                  )
                )}

                {filtered.length === 0 && (
                  <div className="cf-card p-8 text-center text-sm text-[#5F657A]">
                    No items found for this filter yet.
                  </div>
                )}

                {(selectedLoc || search.trim()) && (
                  <div className="cf-card p-6">
                    <h3 className="text-[17px] font-bold text-[#14182B]">Still looking for something?</h3>
                    <p className="text-sm text-[#5F657A] mt-1">
                      Post a description and where you last saw it. Leave out one identifying detail for verification.
                    </p>
                    <Link
                      to="/lost-found/post?type=lost"
                      className="inline-flex mt-4 px-5 py-2.5 cf-btn-primary text-sm"
                    >
                      Post a lost item
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>

          <aside className="lg:col-span-4 space-y-5">
            <div className="cf-card p-6">
              <h2 className="text-[18px] font-bold text-[#14182B] mb-3.5">Locations</h2>
              <div className="space-y-2">
                {locations.map((loc) => {
                  const active = selectedLoc === loc.name;
                  return (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => {
                        setSearch('');
                        applyTab('all', loc.name);
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-semibold transition-colors ${
                        active
                          ? 'bg-[#F2EEFF] text-[#5B3CE6]'
                          : 'bg-[#F7F8FC] text-[#14182B] hover:bg-[#F2EEFF] hover:text-[#5B3CE6]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <MapPin className="w-4 h-4" />
                        {loc.name}
                      </span>
                      <ChevronRight className="w-4 h-4 opacity-70" />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="cf-card p-6">
              <h2 className="text-[17px] font-bold text-[#14182B]">Safe handover</h2>
              <p className="text-sm text-[#5F657A] leading-relaxed mt-2">
                Meet at the campus security desk. Never send money or share your private ID details.
              </p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
