import React, { useState } from 'react';
import {
  Calendar,
  ChevronRight,
  Edit3,
  FileText,
  MapPin,
  Package,
  Siren,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCampus } from '../context/CampusContext';
import { NotificationPreferences } from '../types/campus';

const Toggle: React.FC<{ checked: boolean; onChange: (val: boolean) => void; label: string }> = ({
  checked,
  onChange,
  label,
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={() => onChange(!checked)}
    className={`w-11 h-6 rounded-full transition-colors relative shrink-0 ${
      checked ? 'bg-[#5B3CE6]' : 'bg-[#CBD0DF]'
    }`}
  >
    <span
      className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
        checked ? 'left-[22px]' : 'left-0.5'
      }`}
    />
  </button>
);

export const ProfilePage: React.FC = () => {
  const { user, updateProfile, toast } = useCampus();
  const [editOpen, setEditOpen] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [department, setDepartment] = useState(user?.department || 'CSE');
  const [phone, setPhone] = useState(user?.phone || '');

  if (!user) return null;

  const prefRows: { key: keyof NotificationPreferences; title: string; sub: string }[] = [
    { key: 'campus_events', title: 'Campus events', sub: 'Seminars, workshops and student activities' },
    { key: 'report_updates', title: 'Report updates', sub: 'Status changes and replies from campus staff' },
    { key: 'lost_found_matches', title: 'Lost & Found matches', sub: 'New items that match your posts' },
    { key: 'campus_notices', title: 'Campus notices', sub: 'Updates from university offices' },
    { key: 'nearby_reports', title: 'Nearby reports', sub: 'Non-urgent issues reported around you' },
  ];

  const handleToggle = (key: keyof NotificationPreferences, val: boolean) => {
    updateProfile({
      notification_preferences: {
        ...user.notification_preferences,
        [key]: val,
      },
    });
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({ name, department, phone });
    setEditOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[30px] sm:text-[34px] font-extrabold tracking-tight text-[#14182B]">
            My profile
          </h1>
          <p className="text-[15px] text-[#5F657A] mt-0.5">
            Manage your student details and campus preferences.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setName(user.name);
            setDepartment(user.department);
            setPhone(user.phone || '');
            setEditOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#E6E8F0] hover:bg-[#F7F8FC] text-sm font-semibold text-[#14182B] self-start sm:self-auto"
        >
          <Edit3 className="w-4 h-4" />
          <span>Edit profile</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 space-y-5">
          <div className="cf-card p-6 sm:p-7 text-center">
            <img
              src={user.avatar_url}
              alt={user.name}
              referrerPolicy="no-referrer"
              className="w-28 h-28 rounded-full object-cover mx-auto border border-[#E6E8F0]"
            />
            <h2 className="text-[22px] font-extrabold text-[#14182B] mt-4">{user.name}</h2>
            <div className="text-sm text-[#5F657A] mt-0.5">{user.university}</div>
            <span className="inline-block mt-2.5 px-3 py-1 rounded-lg bg-[#F2EEFF] text-[#5B3CE6] text-xs font-semibold capitalize">
              {user.role}
            </span>

            <div className="border-t border-[#ECEEF6] mt-6 pt-5 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#5F657A]">Student ID</span>
                <span className="font-bold text-[#14182B] tabular-nums">{user.student_id}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#5F657A]">Department</span>
                <span className="font-bold text-[#14182B]">{user.department}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#5F657A]">Campus</span>
                <span className="font-bold text-[#14182B]">{user.campus}</span>
              </div>
            </div>
          </div>

          <div className="cf-card p-6">
            <h3 className="text-[18px] font-bold text-[#14182B] mb-3">My activity</h3>
            <div className="space-y-1">
              <Link
                to="/events?filter=saved"
                className="flex items-center justify-between py-2.5 text-sm font-semibold text-[#14182B] hover:text-[#5B3CE6]"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Calendar className="w-4 h-4 text-[#5B3CE6]" />
                  Saved events
                </span>
                <ChevronRight className="w-4 h-4 text-[#7B8299]" />
              </Link>
              <Link
                to="/lost-found?tab=mine"
                className="flex items-center justify-between py-2.5 text-sm font-semibold text-[#14182B] hover:text-[#5B3CE6]"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Package className="w-4 h-4 text-[#5B3CE6]" />
                  Lost &amp; Found posts
                </span>
                <ChevronRight className="w-4 h-4 text-[#7B8299]" />
              </Link>
              <Link
                to="/reports"
                className="flex items-center justify-between py-2.5 text-sm font-semibold text-[#14182B] hover:text-[#5B3CE6]"
              >
                <span className="inline-flex items-center gap-2.5">
                  <FileText className="w-4 h-4 text-[#5B3CE6]" />
                  My reports
                </span>
                <ChevronRight className="w-4 h-4 text-[#7B8299]" />
              </Link>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 space-y-5">
          <div className="cf-card p-6 sm:p-7">
            <h2 className="text-[20px] font-bold text-[#14182B] mb-3">Notifications</h2>
            <div className="divide-y divide-[#ECEEF6]">
              {prefRows.map((row) => (
                <div key={row.key} className="flex items-center justify-between gap-4 py-4">
                  <div>
                    <div className="text-[15px] font-bold text-[#14182B]">{row.title}</div>
                    <div className="text-xs text-[#5F657A] mt-0.5">{row.sub}</div>
                  </div>
                  <Toggle
                    checked={user.notification_preferences[row.key]}
                    onChange={(val) => handleToggle(row.key, val)}
                    label={row.title}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="cf-card p-6 sm:p-7">
            <h2 className="text-[20px] font-bold text-[#14182B] mb-3">Privacy and safety</h2>
            <div className="divide-y divide-[#ECEEF6]">
              <button
                type="button"
                onClick={() =>
                  updateProfile({ location_sharing_ask: !user.location_sharing_ask })
                }
                className="w-full flex items-center justify-between gap-4 py-4 text-left"
              >
                <div className="flex items-center gap-3.5">
                  <span className="w-10 h-10 rounded-xl bg-[#F2EEFF] text-[#5B3CE6] flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" />
                  </span>
                  <div>
                    <div className="text-[15px] font-bold text-[#14182B]">Location sharing</div>
                    <div className="text-xs text-[#5F657A]">
                      {user.location_sharing_ask
                        ? 'Ask before adding my location to a report.'
                        : 'Automatically attach campus location to reports.'}
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#7B8299]" />
              </button>

              <button
                type="button"
                onClick={() =>
                  toast(
                    `Emergency contacts: ${user.emergency_contacts.join(', ')}`,
                    'info'
                  )
                }
                className="w-full flex items-center justify-between gap-4 py-4 text-left"
              >
                <div className="flex items-center gap-3.5">
                  <span className="w-10 h-10 rounded-xl bg-[#F2EEFF] text-[#5B3CE6] flex items-center justify-center shrink-0">
                    <Siren className="w-5 h-5" />
                  </span>
                  <div>
                    <div className="text-[15px] font-bold text-[#14182B]">Emergency contacts</div>
                    <div className="text-xs text-[#5F657A]">
                      Choose who to notify when you request urgent help.
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#7B8299]" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {editOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#14182B]/40 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setEditOpen(false)}
        >
          <form
            onSubmit={handleSaveProfile}
            className="w-full max-w-[440px] bg-white rounded-3xl border border-[#E6E8F0] shadow-2xl p-6 space-y-4 animate-modal-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[20px] font-bold text-[#14182B]">Edit profile</h3>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="p-1.5 rounded-lg text-[#5F657A] hover:bg-[#F7F8FC]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#14182B] mb-1">Full name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="cf-input px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#14182B] mb-1">Department</label>
              <input
                type="text"
                required
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="cf-input px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#14182B] mb-1">Phone number</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="cf-input px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="py-3 cf-btn-soft text-sm"
              >
                Cancel
              </button>
              <button type="submit" className="py-3 cf-btn-primary text-sm">
                Save changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
