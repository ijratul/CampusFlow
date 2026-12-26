import React, { useState } from 'react';
import { ArrowRight, ChevronLeft, Clock, MapPin, Package, ShieldCheck } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { SafeImage } from '../components/SafeImage';
import { useCampus } from '../context/CampusContext';

export const LostFoundDetailPage: React.FC = () => {
  const { id } = useParams();
  const { lostFound } = useCampus();
  const item = lostFound.find((i) => i.id === Number(id)) || lostFound[0];

  if (!item) return null;

  const isFound = item.type === 'found';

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
        {item.title}
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-4">
          <div className="rounded-[20px] overflow-hidden border border-[#E6E8F0] aspect-[16/9] bg-white">
            <SafeImage
              src={item.image_url}
              alt={item.title}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="cf-card p-6">
            <div className="flex items-center gap-3">
              <span
                className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                  isFound
                    ? 'bg-[#E6F7F0] text-[#0D6B4E]'
                    : 'bg-[#FFF1E3] text-[#A34B0B]'
                }`}
              >
                {isFound ? 'Found' : 'Lost'}
              </span>
              <span className="text-sm text-[#5F657A] tabular-nums">{item.posted_label}</span>
            </div>
            <p className="text-[16px] text-[#14182B] mt-3.5 leading-relaxed">{item.description}</p>
          </div>
        </div>

        <aside className="lg:col-span-4 cf-card p-6 sm:p-7">
          <h2 className="text-[20px] font-bold text-[#14182B] mb-5">Listing details</h2>

          <div className="space-y-4 pb-5 border-b border-[#ECEEF6]">
            <div className="flex items-start gap-3.5">
              <span className="w-10 h-10 rounded-xl bg-[#F2EEFF] text-[#5B3CE6] flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </span>
              <div>
                <div className="text-xs text-[#5F657A]">{isFound ? 'Found at' : 'Last seen at'}</div>
                <div className="text-[15px] font-bold text-[#14182B]">{item.location_name}</div>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <span className="w-10 h-10 rounded-xl bg-[#F2EEFF] text-[#5B3CE6] flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </span>
              <div>
                <div className="text-xs text-[#5F657A]">Posted</div>
                <div className="text-[15px] font-bold text-[#14182B] tabular-nums">
                  {item.posted_label}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <span className="w-10 h-10 rounded-xl bg-[#F2EEFF] text-[#5B3CE6] flex items-center justify-center shrink-0">
                <Package className="w-5 h-5" />
              </span>
              <div>
                <div className="text-xs text-[#5F657A]">Reference</div>
                <div className="text-[15px] font-bold text-[#14182B] tabular-nums">
                  {item.reference}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5">
            <h3 className="text-[16px] font-bold text-[#14182B]">
              {isFound ? 'Is this yours?' : 'Have you found this?'}
            </h3>
            <p className="text-sm text-[#5F657A] mt-1.5 leading-relaxed">
              {isFound
                ? 'Describe a detail only the owner would know. Your answer stays private.'
                : 'Tell the owner where you handed it in. Keep personal contact details private.'}
            </p>
            <div className="mt-5 space-y-2.5">
              <Link
                to={isFound ? `/lost-found/${item.id}/claim` : `/lost-found/${item.id}/match`}
                className="w-full py-3.5 cf-btn-primary text-sm inline-flex items-center justify-center gap-2"
              >
                <span>{isFound ? 'Claim item' : 'I found this'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/lost-found"
                className="w-full py-3 cf-btn-soft text-sm inline-flex items-center justify-center"
              >
                Browse other items
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export const LostFoundActionPage: React.FC<{ mode: 'claim' | 'match' }> = ({ mode }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { lostFound, submitClaimOrMatch } = useCampus();
  const item = lostFound.find((i) => i.id === Number(id)) || lostFound[0];

  const defaultText =
    mode === 'claim'
      ? item?.title.toLowerCase().includes('backpack')
        ? 'I can identify the contents of the front pocket and the initials inside.'
        : item?.title.toLowerCase().includes('bottle')
        ? 'There is a small dent on the base and a sticker under the lid.'
        : 'I can describe the unique marks and contents of this item.'
      : `I found a matching item near ${item?.location_name || 'campus'} and handed it to the security desk.`;

  const [details, setDetails] = useState(defaultText);
  const [submitting, setSubmitting] = useState(false);

  if (!item) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!details.trim()) return;
    setSubmitting(true);
    try {
      await submitClaimOrMatch(item, details);
      navigate('/lost-found/confirmed', {
        state:
          mode === 'claim'
            ? {
                title: 'Claim submitted',
                statusText: 'Pending ownership review',
                body: 'Your verification details went to the campus Lost & Found desk. Wait for approval before collecting the item. Bring your student ID.',
                primaryLabel: 'Browse items',
                primaryTo: '/lost-found',
                secondaryLabel: 'Back to home',
                secondaryTo: '/',
              }
            : {
                title: 'Match sent',
                statusText: 'Pending review',
                body: 'The campus desk will review your handover details and notify the owner. Keep the item at the agreed collection point.',
                primaryLabel: 'Browse items',
                primaryTo: '/lost-found',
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
        to={`/lost-found/${item.id}`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5B3CE6] hover:underline"
      >
        <ChevronLeft className="w-4 h-4" />
        {item.title}
      </Link>

      <h1 className="text-[30px] sm:text-[34px] font-extrabold tracking-tight text-[#14182B]">
        {mode === 'claim' ? 'Claim this item' : 'Report a match'}
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form onSubmit={handleSubmit} className="lg:col-span-8 cf-card p-6 sm:p-8 space-y-5">
          <div>
            <h2 className="text-[20px] font-bold text-[#14182B]">
              {mode === 'claim' ? 'Verify ownership' : 'Where did you leave the item?'}
            </h2>
            <p className="text-sm text-[#5F657A] mt-1">
              {mode === 'claim'
                ? 'Describe a unique feature or the contents. Do not include passwords or ID numbers.'
                : 'Give a clear handover location so the owner can collect the item safely.'}
            </p>
          </div>

          <textarea
            rows={5}
            required
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            className="cf-input p-4 text-sm leading-relaxed"
          />

          <div className="flex items-center gap-3 pb-5 border-b border-[#ECEEF6]">
            <span className="w-10 h-10 rounded-xl bg-[#F2EEFF] text-[#5B3CE6] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <div>
              <div className="text-xs text-[#5F657A]">Shared privately with</div>
              <div className="text-sm font-bold text-[#14182B]">Campus Lost &amp; Found desk</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link
              to={`/lost-found/${item.id}`}
              className="py-3.5 cf-btn-soft text-sm text-center"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="py-3.5 cf-btn-primary text-sm inline-flex items-center justify-center gap-2"
            >
              <span>
                {submitting
                  ? 'Sending…'
                  : mode === 'claim'
                  ? 'Submit claim'
                  : 'Send match'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>

        <aside className="lg:col-span-4 cf-card p-5 space-y-4">
          <div className="rounded-2xl overflow-hidden aspect-[16/10] bg-[#F7F8FC]">
            <SafeImage
              src={item.image_url}
              alt={item.title}
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <h3 className="text-[19px] font-bold text-[#14182B]">{item.title}</h3>
            <div className="flex items-center gap-3 mt-3">
              <span className="w-10 h-10 rounded-xl bg-[#F2EEFF] text-[#5B3CE6] flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </span>
              <div>
                <div className="text-xs text-[#5F657A]">
                  {item.type === 'found' ? 'Found' : 'Lost'}
                </div>
                <div className="text-sm font-bold text-[#14182B]">{item.location_name}</div>
              </div>
            </div>
            <div className="text-xs text-[#5F657A] mt-3 tabular-nums">
              {item.reference} · {item.posted_label}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
