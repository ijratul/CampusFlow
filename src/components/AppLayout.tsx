import React, { useState } from 'react';
import {
  Bell,
  Calendar,
  ChevronDown,
  Compass,
  Cpu,
  FileText,
  GraduationCap,
  Home,
  LogOut,
  Megaphone,
  Menu,
  Search,
  ShieldCheck,
  Siren,
  User as UserIcon,
  X,
} from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useCampus } from '../context/CampusContext';
import { CampusAiModal } from './CampusAiModal';
import { EmergencyModal } from './EmergencyModal';
import { NewReportModal } from './NewReportModal';

export const BrandLogo: React.FC = () => (
  <Link to="/" className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
    <span className="w-9 h-9 rounded-xl bg-[#5B3CE6] text-white flex items-center justify-center shrink-0">
      <GraduationCap className="w-5 h-5" strokeWidth={2.2} />
    </span>
    <span className="text-[19px] font-bold tracking-tight text-[#14182B]">CampusFlow</span>
  </Link>
);

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    user,
    unreadCount,
    openEmergency,
    logout,
    switchDemoRole,
  } = useCampus();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { to: '/', label: 'Home', icon: Home, match: (p: string) => p === '/' || p.startsWith('/notices') || p.startsWith('/notifications') || p.startsWith('/guide') || p.startsWith('/equipment') },
    { to: '/events', label: 'Events', icon: Calendar, match: (p: string) => p.startsWith('/events') },
    { to: '/lost-found', label: 'Lost & Found', icon: Search, match: (p: string) => p.startsWith('/lost-found') },
    { to: '/reports', label: 'Reports', icon: FileText, match: (p: string) => p.startsWith('/reports') || p.startsWith('/safety-report') },
  ];

  const handleSignOut = async () => {
    setMenuOpen(false);
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#F7F8FC] text-[#14182B] flex flex-col">
      <header className="sticky top-0 z-40 h-[72px] bg-white border-b border-[#E6E8F0]">
        <div className="max-w-[1280px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              className="lg:hidden p-2 rounded-xl text-[#5F657A] hover:bg-[#F7F8FC]"
              aria-label="Toggle navigation"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <BrandLogo />
          </div>

          <nav className="hidden lg:flex items-center gap-1.5" aria-label="Primary navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = item.match(location.pathname);
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#F2EEFF] text-[#5B3CE6] font-semibold'
                      : 'text-[#4B5168] hover:text-[#14182B] hover:bg-[#F5F6FB]'
                  }`}
                >
                  <Icon className="w-4 h-4" strokeWidth={2} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={openEmergency}
              className="flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl bg-[#FEECEF] text-[#D92D45] hover:bg-[#FCDCE2] text-sm font-semibold whitespace-nowrap shrink-0 transition-colors"
            >
              <Siren className="w-4 h-4" strokeWidth={2.2} />
              <span className="hidden sm:inline">Emergency</span>
            </button>

            <Link
              to="/notifications"
              className="relative p-2 rounded-xl text-[#14182B] hover:bg-[#F5F6FB] transition-colors shrink-0"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5" strokeWidth={2} />
              {unreadCount > 0 && (
                <span className="w-2 h-2 rounded-full bg-[#D92D45] absolute top-1.5 right-1.5 ring-2 ring-white" />
              )}
            </Link>

            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-1.5 rounded-full p-0.5 hover:bg-[#F5F6FB] transition-colors shrink-0"
                aria-label="Account menu"
              >
                <img
                  src={user?.avatar_url || '/assets/images/avatar_tanvir.jpg'}
                  alt={user?.name || 'User avatar'}
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-full object-cover border border-[#E6E8F0]"
                />
                <ChevronDown className="w-4 h-4 text-[#5F657A] mr-0.5 hidden sm:block" />
              </button>

              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                  <div className="absolute right-0 mt-2 w-64 bg-white border border-[#E6E8F0] rounded-2xl shadow-xl py-2 z-50 animate-modal-in">
                    <div className="px-4 py-2.5 border-b border-[#ECEEF6]">
                      <div className="text-sm font-semibold text-[#14182B]">{user?.name || 'Guest'}</div>
                      <div className="text-xs text-[#5F657A] flex items-center justify-between mt-0.5">
                        <span className="truncate">{user?.email}</span>
                        <span className="ml-2 px-2 py-0.5 rounded-md bg-[#F2EEFF] text-[#5B3CE6] font-semibold capitalize">
                          {user?.role}
                        </span>
                      </div>
                    </div>

                    <div className="py-1">
                      <Link
                        to="/profile"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#14182B] hover:bg-[#F7F8FC]"
                      >
                        <UserIcon className="w-4 h-4 text-[#5B3CE6]" />
                        My profile
                      </Link>
                      <Link
                        to="/equipment"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#14182B] hover:bg-[#F7F8FC]"
                      >
                        <Cpu className="w-4 h-4 text-[#5B3CE6]" />
                        Lab equipment
                      </Link>
                      <Link
                        to="/notices"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#14182B] hover:bg-[#F7F8FC]"
                      >
                        <Megaphone className="w-4 h-4 text-[#5B3CE6]" />
                        Campus notices
                      </Link>
                      <Link
                        to="/guide"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#14182B] hover:bg-[#F7F8FC]"
                      >
                        <Compass className="w-4 h-4 text-[#5B3CE6]" />
                        Flow guide
                      </Link>
                      <Link
                        to="/admin"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#14182B] hover:bg-[#F7F8FC]"
                      >
                        <ShieldCheck className="w-4 h-4 text-[#5B3CE6]" />
                        Management console
                      </Link>
                    </div>

                    <div className="border-t border-[#ECEEF6] px-4 py-2">
                      <div className="text-[11px] font-semibold text-[#7B8299] mb-1.5">Switch preview role</div>
                      <div className="grid grid-cols-3 gap-1">
                        {(['student', 'teacher', 'admin'] as const).map((r) => (
                          <button
                            key={r}
                            type="button"
                            onClick={() => {
                              switchDemoRole(r);
                              setMenuOpen(false);
                            }}
                            className={`py-1 rounded-lg text-xs font-medium capitalize transition-colors ${
                              user?.role === r
                                ? 'bg-[#5B3CE6] text-white'
                                : 'bg-[#F7F8FC] text-[#5F657A] hover:bg-[#F2EEFF] hover:text-[#5B3CE6]'
                            }`}
                          >
                            {r}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-[#ECEEF6] pt-1">
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-[#D92D45] hover:bg-[#FEECEF] text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign out
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileNavOpen && (
          <div className="lg:hidden bg-white border-b border-[#E6E8F0] px-4 py-3 space-y-1 shadow-md">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = item.match(location.pathname);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileNavOpen(false)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                    active ? 'bg-[#F2EEFF] text-[#5B3CE6] font-semibold' : 'text-[#4B5168]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <Link
              to="/equipment"
              onClick={() => setMobileNavOpen(false)}
              className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#4B5168]"
            >
              <Cpu className="w-4 h-4" />
              <span>Lab Equipment</span>
            </Link>
            <Link
              to="/admin"
              onClick={() => setMobileNavOpen(false)}
              className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#4B5168]"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Management Console</span>
            </Link>
          </div>
        )}
      </header>

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-8">
        {children}
      </main>

      <EmergencyModal />
      <CampusAiModal />
      <NewReportModal />
    </div>
  );
};
