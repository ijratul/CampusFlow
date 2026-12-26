import React from 'react';
import {
  ArrowRight,
  Bell,
  Bookmark,
  Calendar,
  ChevronRight,
  Clock,
  FilePlus2,
  GraduationCap,
  Home,
  MapPin,
  Megaphone,
  Package,
  Search,
  ShieldCheck,
  Siren,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCampus } from '../context/CampusContext';

export const FlowGuidePage: React.FC = () => {
  const { openAi, openEmergency, openNewReport } = useCampus();

  const columns = [
    {
      title: 'Home',
      icon: Home,
      to: '/',
      items: [
        { title: 'Bell & notifications', sub: 'Read updates and follow each alert.', icon: Bell, to: '/notifications' },
        { title: 'Campus notices', sub: 'Open hours and access notices.', icon: Megaphone, to: '/notices' },
        { title: 'Report an issue', sub: 'Review a classroom report and submit.', icon: FilePlus2, action: () => openNewReport('Classroom') },
        { title: 'Safety concern', sub: 'Send a private, anonymous report.', icon: ShieldCheck, to: '/safety-report' },
        { title: 'Emergency', sub: 'Review urgent help options.', icon: Siren, action: openEmergency },
        { title: 'Ask Campus AI', sub: 'See an answer and open the event.', icon: Sparkles, action: openAi },
      ],
    },
    {
      title: 'Events',
      icon: Calendar,
      to: '/events',
      items: [
        { title: 'Live now', sub: 'Find what is happening right now.', icon: Clock, to: '/events?filter=live' },
        { title: 'Event details', sub: 'Check the venue, program and entry.', icon: MapPin, to: '/events/1' },
        { title: 'Join event', sub: 'See the student entry pass.', icon: GraduationCap, to: '/events/1/pass' },
        { title: 'Bookmark', sub: 'Manage your saved events.', icon: Bookmark, to: '/events?filter=saved' },
        { title: 'Search events', sub: 'Preview a Robotics search.', icon: Search, to: '/events?q=Robotics' },
        { title: 'All categories', sub: 'Browse music, sports and more.', icon: Calendar, to: '/events?filter=categories' },
      ],
    },
    {
      title: 'Lost & Found',
      icon: Package,
      to: '/lost-found',
      items: [
        { title: 'Post an item', sub: 'Choose Lost or Found and publish.', icon: Package, to: '/lost-found/post' },
        { title: 'Item details', sub: 'Inspect a photo and location.', icon: MapPin, to: '/lost-found/1' },
        { title: 'Claim item', sub: 'Provide proof of ownership.', icon: ShieldCheck, to: '/lost-found/1/claim' },
        { title: 'I found this', sub: 'Tell the desk about a match.', icon: FilePlus2, to: '/lost-found/2/match' },
        { title: 'All locations', sub: 'Narrow results by campus area.', icon: MapPin, to: '/lost-found?tab=locations' },
        { title: 'My posts', sub: 'Review your published listings.', icon: Package, to: '/lost-found?tab=mine' },
      ],
    },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-[24px] bg-gradient-to-br from-[#2B1F54] via-[#261B4A] to-[#1D153A] px-7 sm:px-10 py-9 sm:py-11 text-white">
        <div className="text-xs font-semibold text-white/75 mb-2">
          CampusFlow / Student journeys
        </div>
        <h1 className="text-[30px] sm:text-[38px] font-extrabold tracking-tight leading-tight">
          Where does each click take you?
        </h1>
        <p className="text-sm sm:text-[15px] text-white/80 mt-2">
          Select any row to preview the destination. Use the top navigation to switch sections.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {columns.map((col) => {
          const HeaderIcon = col.icon;
          return (
            <div key={col.title} className="cf-card p-6">
              <Link
                to={col.to}
                className="flex items-center justify-between pb-4 border-b border-[#ECEEF6] group"
              >
                <span className="inline-flex items-center gap-2.5 text-[19px] font-bold text-[#14182B]">
                  <HeaderIcon className="w-5 h-5 text-[#5B3CE6]" />
                  {col.title}
                </span>
                <ArrowRight className="w-4 h-4 text-[#5B3CE6] group-hover:translate-x-0.5 transition-transform" />
              </Link>

              <div className="divide-y divide-[#ECEEF6] mt-1">
                {col.items.map((item) => {
                  const Icon = item.icon;
                  const inner = (
                    <>
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span className="w-10 h-10 rounded-xl bg-[#F2EEFF] text-[#5B3CE6] flex items-center justify-center shrink-0">
                          <Icon className="w-5 h-5" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-[#14182B] group-hover:text-[#5B3CE6] truncate">
                            {item.title}
                          </div>
                          <div className="text-xs text-[#5F657A] truncate">{item.sub}</div>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#7B8299] shrink-0" />
                    </>
                  );

                  if (item.action) {
                    return (
                      <button
                        key={item.title}
                        type="button"
                        onClick={item.action}
                        className="w-full flex items-center justify-between gap-3 py-3.5 text-left group"
                      >
                        {inner}
                      </button>
                    );
                  }

                  return (
                    <Link
                      key={item.title}
                      to={item.to!}
                      className="flex items-center justify-between gap-3 py-3.5 group"
                    >
                      {inner}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
