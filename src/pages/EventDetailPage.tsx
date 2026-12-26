import React, { useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Calendar,
  ChevronLeft,
  Clock,
  GraduationCap,
  MapPin,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { SafeImage } from '../components/SafeImage';
import { useCampus } from '../context/CampusContext';

export const EventDetailPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { events, toggleBookmark, registerEvent } = useCampus();
  const [joining, setJoining] = useState(false);

  const eventId = Number(id);
  const idx = events.findIndex((e) => e.id === eventId);
  const event = idx >= 0 ? events[idx] : events[0];
  const prevEvent = events[(idx - 1 + events.length) % events.length];
  const nextEvent = events[(idx + 1) % events.length];

  if (!event) return null;

  const handleJoin = async () => {
    setJoining(true);
    try {
      await registerEvent(event.id);
      navigate(`/events/${event.id}/pass`);
    } finally {
      setJoining(false);
    }
  };

  return (
    <div className="space-y-5">
      <Link
        to="/events"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5B3CE6] hover:underline"
      >
        <ChevronLeft className="w-4 h-4" />
        Campus events
      </Link>

      <h1 className="text-[30px] sm:text-[34px] font-extrabold tracking-tight text-[#14182B]">
        {event.title}
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-5">
          <div className="rounded-[20px] overflow-hidden border border-[#E6E8F0] bg-[#1D1B34] aspect-[16/8]">
            <SafeImage
              src={event.image_url}
              alt={event.title}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="cf-card p-6 sm:p-7">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-[20px] font-bold text-[#14182B]">About this event</h2>
              <span
                className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                  event.is_live
                    ? 'bg-[#FEECEF] text-[#D92D45]'
                    : 'bg-[#F2EEFF] text-[#5B3CE6]'
                }`}
              >
                {event.is_live ? 'Live now' : event.category}
              </span>
            </div>
            <p className="text-[15px] text-[#5F657A] leading-relaxed mt-3">{event.about}</p>

            <div className="border-t border-[#ECEEF6] mt-6 pt-5">
              <h3 className="text-[15px] font-bold text-[#14182B] mb-4">Program</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {event.program.map((p) => (
                  <div key={p.step} className="flex items-center gap-2.5 text-sm">
                    <span className="font-bold text-[#5B3CE6] tabular-nums">{p.step}</span>
                    <span className="font-semibold text-[#14182B]">{p.title}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <aside className="lg:col-span-4 space-y-4">
          <div className="cf-card p-6 sm:p-7">
            <h2 className="text-[20px] font-bold text-[#14182B] mb-5">Plan your visit</h2>

            <div className="space-y-4">
              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-[#F2EEFF] text-[#5B3CE6] flex items-center justify-center shrink-0">
                  <Calendar className="w-5 h-5" />
                </span>
                <div>
                  <div className="text-xs text-[#5F657A]">{event.date_full}</div>
                  <div className="text-[15px] font-bold text-[#14182B] tabular-nums">
                    {event.time_range}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-[#F2EEFF] text-[#5B3CE6] flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </span>
                <div>
                  <div className="text-xs text-[#5F657A]">Venue</div>
                  <div className="text-[15px] font-bold text-[#14182B]">{event.venue}</div>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-[#F2EEFF] text-[#5B3CE6] flex items-center justify-center shrink-0">
                  <GraduationCap className="w-5 h-5" />
                </span>
                <div>
                  <div className="text-xs text-[#5F657A]">Organizer</div>
                  <div className="text-[15px] font-bold text-[#14182B]">{event.organizer}</div>
                </div>
              </div>
            </div>

            <div className="border-t border-[#ECEEF6] mt-6 pt-4 flex items-center justify-between">
              <span className="text-sm text-[#5F657A]">Student entry</span>
              <span className="px-2.5 py-1 rounded-lg bg-[#E6F7F0] text-[#0D6B4E] text-xs font-semibold">
                Free
              </span>
            </div>

            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                disabled={joining}
                onClick={handleJoin}
                className="w-full py-3.5 cf-btn-primary text-sm inline-flex items-center justify-center gap-2"
              >
                <span>{event.is_registered ? 'View pass' : joining ? 'Registering…' : 'Join event'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => toggleBookmark(event.id)}
                className="w-full py-3 cf-btn-soft text-sm inline-flex items-center justify-center gap-2"
              >
                <Bookmark className="w-4 h-4" fill={event.is_saved ? 'currentColor' : 'none'} />
                <span>{event.is_saved ? 'Saved' : 'Save event'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Link
              to={`/events/${prevEvent.id}`}
              className="cf-btn-soft py-3 text-xs sm:text-sm text-center"
            >
              Previous event
            </Link>
            <Link
              to={`/events/${nextEvent.id}`}
              className="cf-btn-soft py-3 text-xs sm:text-sm text-center"
            >
              Next event
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
};

export const EventPassPage: React.FC = () => {
  const { id } = useParams();
  const { events, user } = useCampus();
  const event = events.find((e) => e.id === Number(id)) || events[0];

  if (!event) return null;

  return (
    <div className="space-y-5">
      <Link
        to={`/events/${event.id}`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5B3CE6] hover:underline"
      >
        <ChevronLeft className="w-4 h-4" />
        {event.title}
      </Link>

      <h1 className="text-[30px] sm:text-[34px] font-extrabold tracking-tight text-[#14182B]">
        You&apos;re on the list!
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 cf-card p-6 sm:p-7">
          <div className="rounded-[18px] overflow-hidden aspect-[16/7] bg-[#1D1B34]">
            <SafeImage
              src={event.image_url}
              alt={event.title}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex items-center justify-between gap-4 mt-6">
            <div className="text-xs font-bold tracking-wider uppercase text-[#5B3CE6]">
              Varendra University &nbsp;/&nbsp; Event Pass
            </div>
            <span className="px-3 py-1 rounded-lg bg-[#E6F7F0] text-[#0D6B4E] text-xs font-semibold">
              Registered
            </span>
          </div>

          <h2 className="text-[26px] sm:text-[30px] font-extrabold text-[#14182B] mt-2">
            {event.title}
          </h2>

          <div className="flex flex-wrap items-center justify-between gap-4 mt-4 pb-5 border-b border-[#ECEEF6]">
            <div>
              <div className="text-sm font-bold text-[#14182B]">{event.date_full}</div>
              <div className="text-sm text-[#5F657A] tabular-nums">{event.time_range}</div>
            </div>
            <div className="inline-flex items-center gap-2 text-sm font-bold text-[#14182B]">
              <MapPin className="w-4 h-4 text-[#5B3CE6]" />
              {event.venue}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 pt-5">
            <div className="flex items-center gap-3">
              <img
                src={user?.avatar_url || '/assets/images/avatar_tanvir.jpg'}
                alt={user?.name || 'Student'}
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full object-cover border border-[#E6E8F0]"
              />
              <div>
                <div className="text-sm font-bold text-[#14182B]">{user?.name || 'Tanvir Ahmed'}</div>
                <div className="text-xs text-[#5F657A] tabular-nums">
                  {user?.department || 'CSE'} · {user?.student_id || '211-115-042'}
                </div>
              </div>
            </div>
            <div className="text-[15px] font-bold text-[#5B3CE6] tabular-nums">
              {event.pass_code}
            </div>
          </div>
        </div>

        <aside className="lg:col-span-4 cf-card p-6 sm:p-7">
          <h2 className="text-[20px] font-bold text-[#14182B]">At the entrance</h2>
          <p className="text-sm text-[#5F657A] leading-relaxed mt-2">
            Show this pass and your student ID at {event.venue}. No printed ticket is needed.
          </p>

          <div className="flex items-center gap-3.5 mt-6 pb-5 border-b border-[#ECEEF6]">
            <span className="w-10 h-10 rounded-xl bg-[#F2EEFF] text-[#5B3CE6] flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </span>
            <div>
              <div className="text-xs text-[#5F657A]">Entry opens</div>
              <div className="text-[15px] font-bold text-[#14182B] tabular-nums">
                {event.entry_opens}
              </div>
            </div>
          </div>

          <div className="mt-5 space-y-2.5">
            <Link
              to="/events"
              className="w-full py-3.5 cf-btn-primary text-sm inline-flex items-center justify-center gap-2"
            >
              <span>Explore more events</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/"
              className="w-full py-3 cf-btn-soft text-sm inline-flex items-center justify-center"
            >
              Back to home
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
};
