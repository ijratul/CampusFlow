import React, { useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Package, ShieldCheck } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useCampus } from '../context/CampusContext';
import { LostFoundType } from '../types/campus';

export const LostFoundPostPage: React.FC = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { locations, createLostFound } = useCampus();

  const [type, setType] = useState<LostFoundType>(
    params.get('type') === 'found' ? 'found' : 'lost'
  );
  const [title, setTitle] = useState(type === 'lost' ? 'Navy notebook' : 'USB drive');
  const [locationName, setLocationName] = useState(
    type === 'lost' ? 'Central Library' : 'CSE Building'
  );
  const [dateTimeLabel, setDateTimeLabel] = useState('26 Dec 2026, 2:00 PM');
  const [description, setDescription] = useState(
    type === 'lost'
      ? 'Navy hardback notebook with lined pages, last seen on the second floor by the window.'
      : 'Small silver USB drive found on the desk by the lab entrance. Handed in to campus security.'
  );
  const [submitting, setSubmitting] = useState(false);

  const switchType = (next: LostFoundType) => {
    setType(next);
    if (next === 'lost' && title === 'USB drive') {
      setTitle('Navy notebook');
      setLocationName('Central Library');
      setDescription('Navy hardback notebook with lined pages, last seen on the second floor by the window.');
    } else if (next === 'found' && title === 'Navy notebook') {
      setTitle('USB drive');
      setLocationName('CSE Building');
      setDescription('Small silver USB drive found on the desk by the lab entrance. Handed in to campus security.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    setSubmitting(true);
    try {
      const created = await createLostFound({
        type,
        title,
        location_name: locationName,
        date_time_label: dateTimeLabel,
        description,
      });
      navigate('/lost-found/confirmed', {
        state:
          type === 'lost'
            ? {
                title: 'Lost item posted',
                statusText: `${created.title} · ${created.location_name}`,
                body: "Your description is visible in Lost & Found. You'll get a notification if someone reports a match.",
                primaryLabel: 'View my posts',
                primaryTo: '/lost-found?tab=mine',
                secondaryLabel: 'Back to home',
                secondaryTo: '/',
              }
            : {
                title: 'Found item posted',
                statusText: `${created.title} · ${created.location_name}`,
                body: 'Students can now submit a private claim. The campus desk will verify ownership before handover.',
                primaryLabel: 'View my posts',
                primaryTo: '/lost-found?tab=mine',
                secondaryLabel: 'Back to home',
                secondaryTo: '/',
              },
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <Link
        to="/lost-found"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5B3CE6] hover:underline"
      >
        <ChevronLeft className="w-4 h-4" />
        Lost &amp; Found
      </Link>

      <h1 className="text-[30px] sm:text-[34px] font-extrabold tracking-tight text-[#14182B]">
        Post an item
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form onSubmit={handleSubmit} className="lg:col-span-8 cf-card p-6 sm:p-8 space-y-5">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => switchType('lost')}
              className={`py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
                type === 'lost' ? 'bg-[#5B3CE6] text-white' : 'bg-[#F2EEFF] text-[#5B3CE6]'
              }`}
            >
              <span>I lost something</span>
              {type === 'lost' && <ArrowRight className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => switchType('found')}
              className={`py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
                type === 'found' ? 'bg-[#5B3CE6] text-white' : 'bg-[#F2EEFF] text-[#5B3CE6]'
              }`}
            >
              <span>I found something</span>
              {type === 'found' && <ArrowRight className="w-4 h-4" />}
            </button>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#14182B] mb-1.5">Item name</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="cf-input px-4 py-3 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#14182B] mb-1.5">
                {type === 'lost' ? 'Last seen at' : 'Found at'}
              </label>
              <select
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                className="cf-input px-4 py-3 text-sm"
              >
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.name}>{loc.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#14182B] mb-1.5">Date and time</label>
              <input
                type="text"
                value={dateTimeLabel}
                onChange={(e) => setDateTimeLabel(e.target.value)}
                className="cf-input px-4 py-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#14182B] mb-1.5">Description</label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="cf-input p-4 text-sm leading-relaxed"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <Link to="/lost-found" className="py-3.5 cf-btn-soft text-sm text-center">
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="py-3.5 cf-btn-primary text-sm inline-flex items-center justify-center gap-2"
            >
              <span>{submitting ? 'Publishing…' : 'Publish post'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>

        <aside className="lg:col-span-4 cf-card p-6 sm:p-7">
          <span className="w-10 h-10 rounded-xl bg-[#F2EEFF] text-[#5B3CE6] flex items-center justify-center mb-4">
            <ShieldCheck className="w-5 h-5" />
          </span>
          <h2 className="text-[20px] font-bold text-[#14182B]">Protect your privacy</h2>
          <p className="text-sm text-[#5F657A] leading-relaxed mt-2 pb-5 border-b border-[#ECEEF6]">
            Leave out phone numbers and personal IDs. Keep one identifying detail private so the owner can verify the item.
          </p>
          <Link
            to="/lost-found?tab=mine"
            className="flex items-center justify-between gap-3 pt-5 group"
          >
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-[#F2EEFF] text-[#5B3CE6] flex items-center justify-center shrink-0">
                <Package className="w-5 h-5" />
              </span>
              <div>
                <div className="text-sm font-bold text-[#14182B] group-hover:text-[#5B3CE6]">
                  My posts
                </div>
                <div className="text-xs text-[#5F657A]">Review your listings after publishing.</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#7B8299]" />
          </Link>
        </aside>
      </div>
    </div>
  );
};
