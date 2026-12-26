import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { campusApi } from '../services/api';
import {
  CampusEvent,
  CampusLocation,
  CampusNotice,
  CampusNotification,
  CampusReport,
  EmergencyRequest,
  EquipmentRequest,
  ItemClaim,
  LabEquipment,
  LostFoundItem,
  ReportCategory,
  ReportStatus,
  User,
  UserRole,
} from '../types/campus';

interface Toast {
  id: number;
  message: string;
  tone: 'success' | 'error' | 'info';
}

interface CampusContextValue {
  user: User | null;
  users: User[];
  loading: boolean;
  locations: CampusLocation[];
  events: CampusEvent[];
  lostFound: LostFoundItem[];
  claims: ItemClaim[];
  reports: CampusReport[];
  notices: CampusNotice[];
  notifications: CampusNotification[];
  equipment: LabEquipment[];
  equipmentRequests: EquipmentRequest[];
  emergencyRequests: EmergencyRequest[];
  unreadCount: number;
  emergencyOpen: boolean;
  aiOpen: boolean;
  newReportOpen: boolean;
  newReportDefaultCategory: ReportCategory;
  openEmergency: () => void;
  closeEmergency: () => void;
  openAi: () => void;
  closeAi: () => void;
  openNewReport: (category?: ReportCategory) => void;
  closeNewReport: () => void;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    student_id: string;
    department: string;
    role: UserRole;
  }) => Promise<User>;
  logout: () => Promise<void>;
  switchDemoRole: (role: UserRole) => Promise<void>;
  updateProfile: (patch: Partial<User>) => Promise<void>;
  toggleBookmark: (eventId: number) => Promise<void>;
  registerEvent: (eventId: number) => Promise<CampusEvent>;
  createEvent: (payload: Omit<CampusEvent, 'id' | 'pass_code' | 'is_saved' | 'is_registered'>) => Promise<void>;
  createLostFound: (payload: {
    type: 'lost' | 'found';
    title: string;
    location_name: string;
    date_time_label: string;
    description: string;
    image_url?: string;
  }) => Promise<LostFoundItem>;
  submitClaimOrMatch: (item: LostFoundItem, details: string) => Promise<ItemClaim>;
  updateClaimStatus: (claimId: number, status: 'approved' | 'rejected') => Promise<void>;
  createReport: (payload: {
    category: ReportCategory;
    issue_type: string;
    title: string;
    description: string;
    location: string;
    date_time_label?: string;
    is_anonymous?: boolean;
    attachments?: { name: string; type: 'photo' | 'video' | 'voice' }[];
  }) => Promise<CampusReport>;
  addReportUpdate: (reportId: number, note: string) => Promise<void>;
  updateReportStatus: (reportId: number, status: ReportStatus) => Promise<void>;
  requestEquipment: (payload: {
    equipment_id: number;
    quantity: number;
    purpose: string;
    pickup_date: string;
    return_date: string;
  }) => Promise<void>;
  updateEquipmentRequestStatus: (requestId: number, status: EquipmentRequest['status']) => Promise<void>;
  triggerEmergency: (location: string, shareLiveLocation: boolean) => Promise<void>;
  createNotice: (payload: Omit<CampusNotice, 'id'>) => Promise<void>;
  markAllRead: () => Promise<void>;
  markRead: (id: number) => Promise<void>;
  updateUserRole: (userId: number, role: UserRole) => Promise<void>;
  toast: (message: string, tone?: Toast['tone']) => void;
}

const CampusContext = createContext<CampusContextValue | null>(null);

export const CampusProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Start authenticated as Tanvir Ahmed (Student) so the live portal opens directly on the dashboard
  // while /login provides the full split-screen Student Login & Register experience anytime.
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [locations, setLocations] = useState<CampusLocation[]>([]);
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [lostFound, setLostFound] = useState<LostFoundItem[]>([]);
  const [claims, setClaims] = useState<ItemClaim[]>([]);
  const [reports, setReports] = useState<CampusReport[]>([]);
  const [notices, setNotices] = useState<CampusNotice[]>([]);
  const [notifications, setNotifications] = useState<CampusNotification[]>([]);
  const [equipment, setEquipment] = useState<LabEquipment[]>([]);
  const [equipmentRequests, setEquipmentRequests] = useState<EquipmentRequest[]>([]);
  const [emergencyRequests, setEmergencyRequests] = useState<EmergencyRequest[]>([]);

  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [newReportOpen, setNewReportOpen] = useState(false);
  const [newReportDefaultCategory, setNewReportDefaultCategory] = useState<ReportCategory>('Classroom');
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((message: string, tone: Toast['tone'] = 'success') => {
    const id = Date.now() + Math.floor(Math.random() * 100);
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const refreshData = useCallback(async () => {
    const [locs, evs, lf, cls, reps, nots, notifs, eq, eqReq, emReq, allUsers] = await Promise.all([
      campusApi.getLocations(),
      campusApi.getEvents(),
      campusApi.getLostFound(),
      campusApi.getClaims(),
      campusApi.getReports(),
      campusApi.getNotices(),
      campusApi.getNotifications(),
      campusApi.getEquipment(),
      campusApi.getEquipmentRequests(),
      campusApi.getEmergencyRequests(),
      campusApi.getUsers(),
    ]);
    setLocations(locs);
    setEvents(evs);
    setLostFound(lf);
    setClaims(cls);
    setReports(reps);
    setNotices(nots);
    setNotifications(notifs);
    setEquipment(eq);
    setEquipmentRequests(eqReq);
    setEmergencyRequests(emReq);
    setUsers(allUsers);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        await refreshData();
        const allUsers = await campusApi.getUsers();
        setUser(allUsers[0] || null);
      } finally {
        setLoading(false);
      }
    })();
  }, [refreshData]);

  const login = async (email: string, password: string) => {
    const { user: loggedIn } = await campusApi.login(email, password);
    setUser(loggedIn);
    await refreshData();
    toast(`Welcome back, ${loggedIn.name.split(' ')[0]}!`);
    return loggedIn;
  };

  const register = async (payload: {
    name: string;
    email: string;
    password: string;
    student_id: string;
    department: string;
    role: UserRole;
  }) => {
    const { user: created } = await campusApi.register(payload);
    setUser(created);
    await refreshData();
    toast('Account created successfully.');
    return created;
  };

  const logout = async () => {
    await campusApi.logout();
    setUser(null);
    toast('Signed out of CampusFlow.', 'info');
  };

  const switchDemoRole = async (role: UserRole) => {
    const target = users.find((u) => u.role === role);
    if (target) {
      setUser(target);
      toast(`Switched view to ${target.name} (${role})`, 'info');
    }
  };

  const updateProfile = async (patch: Partial<User>) => {
    if (!user) return;
    const updated = await campusApi.updateProfile(user.id, patch);
    setUser(updated);
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
    toast('Profile preferences saved.');
  };

  const toggleBookmark = async (eventId: number) => {
    const updated = await campusApi.toggleEventBookmark(eventId);
    setEvents((prev) => prev.map((e) => (e.id === eventId ? updated : e)));
    toast(updated.is_saved ? 'Event saved to bookmarks.' : 'Event removed from bookmarks.', 'info');
  };

  const registerEvent = async (eventId: number) => {
    const updated = await campusApi.registerForEvent(eventId);
    setEvents((prev) => prev.map((e) => (e.id === eventId ? updated : e)));
    setNotifications(await campusApi.getNotifications());
    toast('You are registered! Your event pass is ready.');
    return updated;
  };

  const createEvent = async (payload: Omit<CampusEvent, 'id' | 'pass_code' | 'is_saved' | 'is_registered'>) => {
    const created = await campusApi.createEvent(payload);
    setEvents((prev) => [created, ...prev]);
    toast('Campus event published.');
  };

  const createLostFound = async (payload: {
    type: 'lost' | 'found';
    title: string;
    location_name: string;
    date_time_label: string;
    description: string;
    image_url?: string;
  }) => {
    const item = await campusApi.createLostFound(user?.id || 1, payload);
    setLostFound((prev) => [item, ...prev]);
    setNotifications(await campusApi.getNotifications());
    toast(payload.type === 'lost' ? 'Lost item posted.' : 'Found item posted.');
    return item;
  };

  const submitClaimOrMatch = async (item: LostFoundItem, details: string) => {
    if (!user) throw new Error('Please sign in first.');
    const claim = await campusApi.submitClaimOrMatch(user, item, details);
    setClaims((prev) => [claim, ...prev]);
    setNotifications(await campusApi.getNotifications());
    return claim;
  };

  const updateClaimStatus = async (claimId: number, status: 'approved' | 'rejected') => {
    const updated = await campusApi.updateClaimStatus(claimId, status);
    setClaims((prev) => prev.map((c) => (c.id === claimId ? updated : c)));
    setLostFound(await campusApi.getLostFound());
    toast(`Claim marked as ${status}.`);
  };

  const createReport = async (payload: {
    category: ReportCategory;
    issue_type: string;
    title: string;
    description: string;
    location: string;
    date_time_label?: string;
    is_anonymous?: boolean;
    attachments?: { name: string; type: 'photo' | 'video' | 'voice' }[];
  }) => {
    const rep = await campusApi.createReport(user?.id ?? null, payload);
    setReports((prev) => [rep, ...prev]);
    setNotifications(await campusApi.getNotifications());
    toast(payload.is_anonymous ? 'Anonymous safety report sent.' : 'Report submitted.');
    return rep;
  };

  const addReportUpdate = async (reportId: number, note: string) => {
    const updated = await campusApi.addReportUpdate(reportId, note);
    setReports((prev) => prev.map((r) => (r.id === reportId ? updated : r)));
    toast('Update added to report timeline.');
  };

  const updateReportStatus = async (reportId: number, status: ReportStatus) => {
    const updated = await campusApi.updateReportStatus(reportId, status);
    setReports((prev) => prev.map((r) => (r.id === reportId ? updated : r)));
    toast(`Report marked as ${status}.`);
  };

  const requestEquipment = async (payload: {
    equipment_id: number;
    quantity: number;
    purpose: string;
    pickup_date: string;
    return_date: string;
  }) => {
    if (!user) throw new Error('Please sign in first.');
    const req = await campusApi.createEquipmentRequest(user, payload);
    setEquipmentRequests((prev) => [req, ...prev]);
    setNotifications(await campusApi.getNotifications());
    toast('Lab equipment request submitted.');
  };

  const updateEquipmentRequestStatus = async (
    requestId: number,
    status: EquipmentRequest['status']
  ) => {
    const updated = await campusApi.updateEquipmentRequestStatus(requestId, status);
    setEquipmentRequests((prev) => prev.map((r) => (r.id === requestId ? updated : r)));
    setEquipment(await campusApi.getEquipment());
    toast(`Equipment request ${status.toLowerCase()}.`);
  };

  const triggerEmergency = async (location: string, shareLiveLocation: boolean) => {
    if (!user) return;
    const req = await campusApi.triggerEmergencyAlert(user, location, shareLiveLocation);
    setEmergencyRequests((prev) => [req, ...prev]);
    setNotifications(await campusApi.getNotifications());
    toast('Campus security alerted. Stay safe.', 'error');
  };

  const createNotice = async (payload: Omit<CampusNotice, 'id'>) => {
    const created = await campusApi.createNotice(payload);
    setNotices((prev) => [created, ...prev]);
    toast('Notice published.');
  };

  const markAllRead = async () => {
    setNotifications(await campusApi.markAllNotificationsRead());
    toast('All notifications marked read.', 'info');
  };

  const markRead = async (id: number) => {
    setNotifications(await campusApi.markNotificationRead(id));
  };

  const updateUserRole = async (userId: number, role: UserRole) => {
    const updated = await campusApi.updateUserRole(userId, role);
    setUsers((prev) => prev.map((u) => (u.id === userId ? updated : u)));
    if (user?.id === userId) setUser(updated);
    toast(`Updated role to ${role}.`);
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <CampusContext.Provider
      value={{
        user,
        users,
        loading,
        locations,
        events,
        lostFound,
        claims,
        reports,
        notices,
        notifications,
        equipment,
        equipmentRequests,
        emergencyRequests,
        unreadCount,
        emergencyOpen,
        aiOpen,
        newReportOpen,
        newReportDefaultCategory,
        openEmergency: () => setEmergencyOpen(true),
        closeEmergency: () => setEmergencyOpen(false),
        openAi: () => setAiOpen(true),
        closeAi: () => setAiOpen(false),
        openNewReport: (category = 'Classroom') => {
          setNewReportDefaultCategory(category);
          setNewReportOpen(true);
        },
        closeNewReport: () => setNewReportOpen(false),
        login,
        register,
        logout,
        switchDemoRole,
        updateProfile,
        toggleBookmark,
        registerEvent,
        createEvent,
        createLostFound,
        submitClaimOrMatch,
        updateClaimStatus,
        createReport,
        addReportUpdate,
        updateReportStatus,
        requestEquipment,
        updateEquipmentRequestStatus,
        triggerEmergency,
        createNotice,
        markAllRead,
        markRead,
        updateUserRole,
        toast,
      }}
    >
      {children}

      {/* Floating toast feedback */}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto px-4 py-3 rounded-xl text-sm font-medium border shadow-lg animate-modal-in ${
              t.tone === 'error'
                ? 'bg-[#FEECEF] text-[#B42336] border-[#F8C4CC]'
                : t.tone === 'info'
                ? 'bg-white text-[#14182B] border-[#E6E8F0]'
                : 'bg-[#E6F7F0] text-[#0D6B4E] border-[#B7E8D4]'
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </CampusContext.Provider>
  );
};

export function useCampus() {
  const ctx = useContext(CampusContext);
  if (!ctx) throw new Error('useCampus must be used inside CampusProvider');
  return ctx;
}
