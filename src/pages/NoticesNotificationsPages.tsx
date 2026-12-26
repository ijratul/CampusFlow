import React from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  FilePlus2,
  Megaphone,
  Package,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { QuickAccessCard } from '../components/QuickAccessCard';
import { useCampus } from '../context/CampusContext';

export const NotificationsPage: React.FC = () => {
  const { notifications, markRead, markAllRead, unreadCount } = useCampus();

  const iconMap = {
    report: FilePlus2,
    event: Calendar,
    notice: Megaphone,
    lost_found: Package,
  };

  return (
    <div className="space-y-5">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5B3CE6] hover:underline"
      >
        <ChevronLeft className="w-4 h-4" />
        Home
      </Link>

      <div className="flex items-center justify-between gap-4">
        <h1 className="text-[30px] sm:text-[34px] font-extrabold tracking-tight text-[#14182B]">
          Notifications
        </h1>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllRead}
            className="text-sm font-semibold text-[#5B3CE6] hover:underline"
          >
            Mark all as read
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 cf-card p-6 sm:p-7">
          <div className="text-sm font-bold text-[#5B3CE6] mb-3">Saturday, 26 December 2026</div>
          <div className="divide-y divide-[#ECEEF6]">
            {notifications.map((n) => {
              const Icon = iconMap[n.icon] || Megaphone;
              return (
                <Link
                  key={n.id}
                  to={n.link_to}
                  onClick={() => markRead(n.id)}
                  className="flex items-center justify-between gap-4 py-4 group"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <span className="w-11 h-11 rounded-xl bg-[#F2EEFF] text-[#5B3CE6] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[15px] font-bold text-[#14182B] group-hover:text-[#5B3CE6] truncate">
                          {n.title}
                        </span>
                        {!n.is_read && (
                          <span className="w-2 h-2 rounded-full bg-[#5B3CE6] shrink-0" />
                        )}
                      </div>
                      <div className="text-xs text-[#5F657A] mt-0.5 truncate">{n.subtitle}</div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#7B8299] shrink-0" />
                </Link>
              );
            })}
          </div>
        </div>

        <aside className="lg:col-span-4">
          <QuickAccessCard />
        </aside>
      </div>
    </div>
  );
};

export const NoticesPage: React.FC = () => {
  const { notices } = useCampus();

  return (
    <div className="space-y-5">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5B3CE6] hover:underline"
      >
        <ChevronLeft className="w-4 h-4" />
        Home
      </Link>

      <h1 className="text-[30px] sm:text-[34px] font-extrabold tracking-tight text-[#14182B]">
        Campus notices
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-5">
          <div className="cf-card p-6 sm:p-7">
            <div className="text-sm font-bold text-[#5B3CE6] mb-3">Saturday, 26 December 2026</div>
            <div className="divide-y divide-[#ECEEF6]">
              {notices.map((n) => (
                <Link
                  key={n.id}
                  to={`/notices/${n.id}`}
                  className="flex items-center justify-between gap-4 py-4 group"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <span className="w-11 h-11 rounded-xl bg-[#F2EEFF] text-[#5B3CE6] flex items-center justify-center shrink-0">
                      <Megaphone className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[15px] font-bold text-[#14182B] group-hover:text-[#5B3CE6] truncate">
                        {n.title}
                      </div>
                      <div className="text-xs text-[#5F657A] mt-0.5 truncate">
                        {n.source} · {n.posted_ago}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#7B8299] shrink-0" />
                </Link>
              ))}
            </div>
          </div>

          <Link
            to="/events"
            className="cf-card p-5 flex items-center justify-between gap-4 hover:border-[#5B3CE6]/40 transition-colors"
          >
            <div className="flex items-center gap-4">
              <span className="w-11 h-11 rounded-xl bg-[#F2EEFF] text-[#5B3CE6] flex items-center justify-center shrink-0">
                <Calendar className="w-5 h-5" />
              </span>
              <div>
                <div className="text-[15px] font-bold text-[#14182B]">Looking for campus programs?</div>
                <div className="text-xs text-[#5F657A]">Browse seminars, workshops and sports in Events.</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#7B8299] shrink-0" />
          </Link>
        </div>

        <aside className="lg:col-span-4">
          <QuickAccessCard />
        </aside>
      </div>
    </div>
  );
};

export const NoticeDetailPage: React.FC = () => {
  const { id } = useParams();
  const { notices } = useCampus();
  const notice = notices.find((n) => n.id === Number(id)) || notices[0];

  if (!notice) return null;

  return (
    <div className="space-y-5">
      <Link
        to="/notices"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5B3CE6] hover:underline"
      >
        <ChevronLeft className="w-4 h-4" />
        Campus notices
      </Link>

      <h1 className="text-[30px] sm:text-[34px] font-extrabold tracking-tight text-[#14182B]">
        {notice.title}
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 cf-card p-6 sm:p-8 space-y-5">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#5B3CE6]">
            <Megaphone className="w-4 h-4" />
            <span>
              {notice.source} · {notice.posted_ago}
            </span>
          </div>

          <h2 className="text-[22px] font-bold text-[#14182B]">{notice.subtitle}</h2>
          <p className="text-[15px] text-[#5F657A] leading-relaxed">{notice.body}</p>

          <div className="rounded-2xl bg-[#F2EEFF] p-5">
            <div className="text-sm font-bold text-[#5B3CE6]">{notice.schedule_title}</div>
            <div className="text-sm font-semibold text-[#14182B] mt-1">{notice.schedule_detail}</div>
          </div>

          <p className="text-sm text-[#5F657A]">{notice.footnote}</p>

          <Link
            to="/notices"
            className="w-full py-3.5 cf-btn-soft text-sm inline-flex items-center justify-center"
          >
            All notices
          </Link>
        </div>

        <aside className="lg:col-span-4">
          <QuickAccessCard />
        </aside>
      </div>
    </div>
  );
};
