import {
  SEED_CLAIMS,
  SEED_EMERGENCY_REQUESTS,
  SEED_EQUIPMENT,
  SEED_EQUIPMENT_REQUESTS,
  SEED_EVENTS,
  SEED_LOCATIONS,
  SEED_LOST_FOUND,
  SEED_NOTICES,
  SEED_NOTIFICATIONS,
  SEED_REPORTS,
  SEED_USERS,
} from '../data/seedData';
import {
  AiChatMessage,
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
  LostFoundType,
  ReportCategory,
  ReportStatus,
  User,
  UserRole,
} from '../types/campus';

/**
 * CampusFlow API client.
 *
 * When VITE_API_BASE_URL is configured with VITE_API_MODE=laravel, every call
 * talks directly to the PHP Laravel + Sanctum + MySQL REST API in /backend/.
 * In the AI Studio static Vite sandbox (where PHP/MySQL are not installed),
 * it falls back to an in-memory session state adapter seeded with the exact
 * Varendra University dataset from the Figma designs.
 */
const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) || '/api';
const USE_LARAVEL = (import.meta.env.VITE_API_MODE as string | undefined) === 'laravel';
const TOKEN_KEY = 'campusflow_sanctum_token';

export const isLaravelMode = () => USE_LARAVEL;

function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

async function laravelRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(body.message || `Request failed (${res.status})`);
  }
  return res.json();
}

// In-memory preview store (mirrors Laravel MySQL tables cleanly)
const store = {
  users: structuredClone(SEED_USERS) as User[],
  locations: structuredClone(SEED_LOCATIONS) as CampusLocation[],
  events: structuredClone(SEED_EVENTS) as CampusEvent[],
  lostFound: structuredClone(SEED_LOST_FOUND) as LostFoundItem[],
  claims: structuredClone(SEED_CLAIMS) as ItemClaim[],
  reports: structuredClone(SEED_REPORTS) as CampusReport[],
  notices: structuredClone(SEED_NOTICES) as CampusNotice[],
  notifications: structuredClone(SEED_NOTIFICATIONS) as CampusNotification[],
  equipment: structuredClone(SEED_EQUIPMENT) as LabEquipment[],
  equipmentRequests: structuredClone(SEED_EQUIPMENT_REQUESTS) as EquipmentRequest[],
  emergencyRequests: structuredClone(SEED_EMERGENCY_REQUESTS) as EmergencyRequest[],
};

const delay = (ms = 80) => new Promise((r) => setTimeout(r, ms));

export const campusApi = {
  // Authentication (POST /api/login, /api/register, /api/logout, GET /api/user)
  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    if (USE_LARAVEL) {
      const data = await laravelRequest<{ user: User; token: string }>('/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setToken(data.token);
      return data;
    }
    await delay(140);
    if (!email.trim() || !password.trim()) {
      throw new Error('Please enter your university email and password.');
    }
    const found =
      store.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase()) ||
      store.users[0];
    const token = `preview-sanctum-${found.id}`;
    setToken(token);
    return { user: structuredClone(found), token };
  },

  async register(payload: {
    name: string;
    email: string;
    password: string;
    student_id: string;
    department: string;
    role: UserRole;
  }): Promise<{ user: User; token: string }> {
    if (USE_LARAVEL) {
      const data = await laravelRequest<{ user: User; token: string }>('/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setToken(data.token);
      return data;
    }
    await delay(160);
    if (!payload.name.trim() || !payload.email.trim() || payload.password.length < 6) {
      throw new Error('Enter your full name, university email, and a password of at least 6 characters.');
    }
    if (store.users.some((u) => u.email.toLowerCase() === payload.email.toLowerCase())) {
      throw new Error('An account with that university email already exists.');
    }
    const nextUser: User = {
      id: Date.now(),
      name: payload.name.trim(),
      email: payload.email.trim(),
      role: payload.role,
      student_id: payload.student_id.trim() || '211-115-099',
      department: payload.department.trim() || 'CSE',
      campus: 'Rajshahi',
      university: 'Varendra University',
      avatar_url: '/assets/images/avatar_tanvir.jpg',
      notification_preferences: {
        campus_events: true,
        report_updates: true,
        lost_found_matches: true,
        campus_notices: true,
        nearby_reports: false,
      },
      location_sharing_ask: true,
      emergency_contacts: ['Campus Security Desk (Ext. 101)'],
    };
    store.users.push(nextUser);
    const token = `preview-sanctum-${nextUser.id}`;
    setToken(token);
    return { user: structuredClone(nextUser), token };
  },

  async logout(): Promise<void> {
    if (USE_LARAVEL) {
      await laravelRequest('/logout', { method: 'POST' });
    }
    setToken(null);
  },

  async updateProfile(userId: number, patch: Partial<User>): Promise<User> {
    if (USE_LARAVEL) {
      return laravelRequest<User>('/user/profile', {
        method: 'PUT',
        body: JSON.stringify(patch),
      });
    }
    await delay(100);
    const idx = store.users.findIndex((u) => u.id === userId);
    if (idx === -1) throw new Error('User not found');
    store.users[idx] = { ...store.users[idx], ...patch };
    return structuredClone(store.users[idx]);
  },

  // Bootstrap all dashboard datasets
  async getLocations(): Promise<CampusLocation[]> {
    if (USE_LARAVEL) return laravelRequest<CampusLocation[]>('/locations');
    return structuredClone(store.locations);
  },

  async getEvents(): Promise<CampusEvent[]> {
    if (USE_LARAVEL) return laravelRequest<CampusEvent[]>('/events');
    return structuredClone(store.events);
  },

  async toggleEventBookmark(eventId: number): Promise<CampusEvent> {
    if (USE_LARAVEL) {
      return laravelRequest<CampusEvent>(`/events/${eventId}/bookmark`, { method: 'POST' });
    }
    await delay(60);
    const ev = store.events.find((e) => e.id === eventId);
    if (!ev) throw new Error('Event not found');
    ev.is_saved = !ev.is_saved;
    return structuredClone(ev);
  },

  async registerForEvent(eventId: number): Promise<CampusEvent> {
    if (USE_LARAVEL) {
      return laravelRequest<CampusEvent>(`/events/${eventId}/register`, { method: 'POST' });
    }
    await delay(100);
    const ev = store.events.find((e) => e.id === eventId);
    if (!ev) throw new Error('Event not found');
    if (!ev.is_registered) {
      ev.is_registered = true;
      store.notifications.unshift({
        id: Date.now(),
        title: `Pass ready: ${ev.title}`,
        subtitle: `${ev.organizer} · ${ev.venue} · Just now`,
        time_ago: 'Just now',
        icon: 'event',
        link_to: `/events/${ev.id}/pass`,
        is_read: false,
        date_group: 'Saturday, 26 December 2026',
      });
    }
    return structuredClone(ev);
  },

  async createEvent(payload: Omit<CampusEvent, 'id' | 'pass_code' | 'is_saved' | 'is_registered'>): Promise<CampusEvent> {
    if (USE_LARAVEL) {
      return laravelRequest<CampusEvent>('/events', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
    const created: CampusEvent = {
      ...payload,
      id: Date.now(),
      pass_code: `VU-26-${Math.floor(500 + Math.random() * 499)}`,
      is_saved: false,
      is_registered: false,
    };
    store.events.unshift(created);
    return structuredClone(created);
  },

  // Lost & Found
  async getLostFound(): Promise<LostFoundItem[]> {
    if (USE_LARAVEL) return laravelRequest<LostFoundItem[]>('/lost-found');
    return structuredClone(store.lostFound);
  },

  async createLostFound(
    userId: number,
    payload: {
      type: LostFoundType;
      title: string;
      location_name: string;
      date_time_label: string;
      description: string;
      image_url?: string;
    }
  ): Promise<LostFoundItem> {
    if (USE_LARAVEL) {
      return laravelRequest<LostFoundItem>('/lost-found', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
    await delay(120);
    const loc =
      store.locations.find((l) => l.name.toLowerCase() === payload.location_name.trim().toLowerCase()) ||
      store.locations[0];
    const nextRef = `LF-26-${419 + store.lostFound.length}`;
    const item: LostFoundItem = {
      id: Date.now(),
      reference: nextRef,
      user_id: userId,
      type: payload.type,
      status: 'open',
      title: payload.title.trim(),
      description: payload.description.trim(),
      location_id: loc.id,
      location_name: payload.location_name.trim() || loc.name,
      image_url:
        payload.image_url?.trim() ||
        (payload.type === 'found' ? '/assets/images/item_backpack.jpg' : '/assets/images/item_earbuds.jpg'),
      posted_label: payload.date_time_label.trim() || 'Just now',
      created_at: new Date().toISOString(),
      is_mine: true,
    };
    store.lostFound.unshift(item);
    store.notifications.unshift({
      id: Date.now() + 1,
      title: `${payload.type === 'lost' ? 'Lost' : 'Found'} item posted: ${item.title}`,
      subtitle: `${item.location_name} · Just now`,
      time_ago: 'Just now',
      icon: 'lost_found',
      link_to: `/lost-found/${item.id}`,
      is_read: false,
      date_group: 'Saturday, 26 December 2026',
    });
    return structuredClone(item);
  },

  async submitClaimOrMatch(
    user: User,
    item: LostFoundItem,
    details: string
  ): Promise<ItemClaim> {
    if (USE_LARAVEL) {
      return laravelRequest<ItemClaim>(`/lost-found/${item.id}/claims`, {
        method: 'POST',
        body: JSON.stringify({ details }),
      });
    }
    await delay(120);
    const claim: ItemClaim = {
      id: Date.now(),
      item_id: item.id,
      item_title: item.title,
      item_type: item.type,
      claimant_id: user.id,
      claimant_name: user.name,
      details: details.trim(),
      status: 'pending_review',
      created_at: new Date().toISOString(),
    };
    store.claims.unshift(claim);
    store.notifications.unshift({
      id: Date.now() + 2,
      title: item.type === 'found' ? `Claim submitted: ${item.title}` : `Match sent: ${item.title}`,
      subtitle: 'Campus Lost & Found desk · Pending review',
      time_ago: 'Just now',
      icon: 'lost_found',
      link_to: `/lost-found/${item.id}`,
      is_read: false,
      date_group: 'Saturday, 26 December 2026',
    });
    return structuredClone(claim);
  },

  async getClaims(): Promise<ItemClaim[]> {
    if (USE_LARAVEL) return laravelRequest<ItemClaim[]>('/lost-found/claims');
    return structuredClone(store.claims);
  },

  async updateClaimStatus(claimId: number, status: 'approved' | 'rejected'): Promise<ItemClaim> {
    if (USE_LARAVEL) {
      return laravelRequest<ItemClaim>(`/lost-found/claims/${claimId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
    }
    const c = store.claims.find((x) => x.id === claimId);
    if (!c) throw new Error('Claim not found');
    c.status = status;
    if (status === 'approved') {
      const item = store.lostFound.find((i) => i.id === c.item_id);
      if (item) {
        item.status = 'returned';
        item.returned_date_label = '26 December';
      }
    }
    return structuredClone(c);
  },

  // Reports
  async getReports(): Promise<CampusReport[]> {
    if (USE_LARAVEL) return laravelRequest<CampusReport[]>('/reports');
    return structuredClone(store.reports);
  },

  async createReport(
    userId: number | null,
    payload: {
      category: ReportCategory;
      issue_type: string;
      title: string;
      description: string;
      location: string;
      date_time_label?: string;
      is_anonymous?: boolean;
      attachments?: { name: string; type: 'photo' | 'video' | 'voice' }[];
    }
  ): Promise<CampusReport> {
    if (USE_LARAVEL) {
      return laravelRequest<CampusReport>('/reports', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
    await delay(120);
    const refNum = 1043 + store.reports.length;
    const report: CampusReport = {
      id: Date.now(),
      reference: `#CF-${refNum}`,
      user_id: payload.is_anonymous ? null : userId,
      is_anonymous: Boolean(payload.is_anonymous),
      category: payload.category,
      issue_type: payload.issue_type,
      title: payload.title.trim(),
      description: payload.description.trim(),
      location: payload.location.trim(),
      date_time_label: payload.date_time_label || '26 Dec · Just now',
      status: 'Pending',
      attachments: payload.attachments || [],
      timeline: [
        { label: 'Submitted', timestamp: payload.date_time_label || '26 Dec · Just now', state: 'active' },
        { label: 'Verified', timestamp: 'Pending review', state: 'pending' },
        { label: 'Assigned', timestamp: 'Awaiting team assignment', state: 'pending' },
        { label: 'Resolved', timestamp: 'Awaiting resolution', state: 'pending' },
      ],
      created_at: new Date().toISOString(),
    };
    store.reports.unshift(report);
    store.notifications.unshift({
      id: Date.now() + 3,
      title: payload.is_anonymous ? 'Safety concern received' : `Report submitted: ${report.title}`,
      subtitle: `${report.location} · Pending review`,
      time_ago: 'Just now',
      icon: 'report',
      link_to: `/reports/${report.id}`,
      is_read: false,
      date_group: 'Saturday, 26 December 2026',
    });
    return structuredClone(report);
  },

  async addReportUpdate(reportId: number, note: string): Promise<CampusReport> {
    if (USE_LARAVEL) {
      return laravelRequest<CampusReport>(`/reports/${reportId}/updates`, {
        method: 'POST',
        body: JSON.stringify({ note }),
      });
    }
    const r = store.reports.find((x) => x.id === reportId);
    if (!r) throw new Error('Report not found');
    r.timeline.unshift({
      label: 'Update added',
      timestamp: '26 Dec · Just now',
      note: note.trim(),
      state: 'done',
    });
    return structuredClone(r);
  },

  async updateReportStatus(reportId: number, status: ReportStatus): Promise<CampusReport> {
    if (USE_LARAVEL) {
      return laravelRequest<CampusReport>(`/reports/${reportId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
    }
    const r = store.reports.find((x) => x.id === reportId);
    if (!r) throw new Error('Report not found');
    r.status = status;
    r.timeline.unshift({
      label: `Status changed to ${status}`,
      timestamp: '26 Dec · Just now',
      state: status === 'Resolved' ? 'done' : 'active',
    });
    return structuredClone(r);
  },

  // Lab Equipment
  async getEquipment(): Promise<LabEquipment[]> {
    if (USE_LARAVEL) return laravelRequest<LabEquipment[]>('/equipment');
    return structuredClone(store.equipment);
  },

  async getEquipmentRequests(): Promise<EquipmentRequest[]> {
    if (USE_LARAVEL) return laravelRequest<EquipmentRequest[]>('/equipment-requests');
    return structuredClone(store.equipmentRequests);
  },

  async createEquipmentRequest(
    user: User,
    payload: {
      equipment_id: number;
      quantity: number;
      purpose: string;
      pickup_date: string;
      return_date: string;
    }
  ): Promise<EquipmentRequest> {
    if (USE_LARAVEL) {
      return laravelRequest<EquipmentRequest>('/equipment-requests', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
    await delay(100);
    const eq = store.equipment.find((e) => e.id === payload.equipment_id);
    if (!eq) throw new Error('Equipment not found');
    const req: EquipmentRequest = {
      id: Date.now(),
      equipment_id: eq.id,
      equipment_name: eq.name,
      equipment_code: eq.code,
      user_id: user.id,
      user_name: user.name,
      student_id: user.student_id,
      quantity: payload.quantity,
      purpose: payload.purpose.trim(),
      pickup_date: payload.pickup_date,
      return_date: payload.return_date,
      status: 'Pending',
      created_at: new Date().toISOString(),
    };
    store.equipmentRequests.unshift(req);
    store.notifications.unshift({
      id: Date.now() + 4,
      title: `Equipment requested: ${eq.name}`,
      subtitle: `${eq.lab_room} · Pending approval`,
      time_ago: 'Just now',
      icon: 'report',
      link_to: '/equipment',
      is_read: false,
      date_group: 'Saturday, 26 December 2026',
    });
    return structuredClone(req);
  },

  async updateEquipmentRequestStatus(
    requestId: number,
    status: EquipmentRequest['status']
  ): Promise<EquipmentRequest> {
    if (USE_LARAVEL) {
      return laravelRequest<EquipmentRequest>(`/equipment-requests/${requestId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
    }
    const r = store.equipmentRequests.find((x) => x.id === requestId);
    if (!r) throw new Error('Request not found');
    r.status = status;
    const eq = store.equipment.find((e) => e.id === r.equipment_id);
    if (eq && status === 'Approved' && eq.available_qty >= r.quantity) {
      eq.available_qty -= r.quantity;
    }
    if (eq && status === 'Returned') {
      eq.available_qty = Math.min(eq.total_qty, eq.available_qty + r.quantity);
    }
    return structuredClone(r);
  },

  // Emergency
  async getEmergencyRequests(): Promise<EmergencyRequest[]> {
    if (USE_LARAVEL) return laravelRequest<EmergencyRequest[]>('/emergency-requests');
    return structuredClone(store.emergencyRequests);
  },

  async triggerEmergencyAlert(
    user: User,
    location: string,
    shareLiveLocation: boolean
  ): Promise<EmergencyRequest> {
    if (USE_LARAVEL) {
      return laravelRequest<EmergencyRequest>('/emergency-requests', {
        method: 'POST',
        body: JSON.stringify({ location, share_live_location: shareLiveLocation }),
      });
    }
    await delay(100);
    const req: EmergencyRequest = {
      id: Date.now(),
      user_id: user.id,
      user_name: user.name,
      student_id: user.student_id,
      location: location.trim() || 'Central Field, main entrance',
      share_live_location: shareLiveLocation,
      status: 'Dispatched',
      created_at: new Date().toISOString(),
    };
    store.emergencyRequests.unshift(req);
    store.notifications.unshift({
      id: Date.now() + 5,
      title: 'Campus security alerted',
      subtitle: `${req.location} · Help dispatched`,
      time_ago: 'Just now',
      icon: 'report',
      link_to: '/notifications',
      is_read: false,
      date_group: 'Saturday, 26 December 2026',
    });
    return structuredClone(req);
  },

  // Notices & Notifications
  async getNotices(): Promise<CampusNotice[]> {
    if (USE_LARAVEL) return laravelRequest<CampusNotice[]>('/notices');
    return structuredClone(store.notices);
  },

  async createNotice(payload: Omit<CampusNotice, 'id'>): Promise<CampusNotice> {
    if (USE_LARAVEL) {
      return laravelRequest<CampusNotice>('/notices', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
    const created: CampusNotice = { ...payload, id: Date.now() };
    store.notices.unshift(created);
    return structuredClone(created);
  },

  async getNotifications(): Promise<CampusNotification[]> {
    if (USE_LARAVEL) return laravelRequest<CampusNotification[]>('/notifications');
    return structuredClone(store.notifications);
  },

  async markAllNotificationsRead(): Promise<CampusNotification[]> {
    if (USE_LARAVEL) {
      return laravelRequest<CampusNotification[]>('/notifications/read-all', { method: 'POST' });
    }
    store.notifications.forEach((n) => (n.is_read = true));
    return structuredClone(store.notifications);
  },

  async markNotificationRead(id: number): Promise<CampusNotification[]> {
    if (USE_LARAVEL) {
      return laravelRequest<CampusNotification[]>(`/notifications/${id}/read`, { method: 'POST' });
    }
    const n = store.notifications.find((x) => x.id === id);
    if (n) n.is_read = true;
    return structuredClone(store.notifications);
  },

  // Admin Users
  async getUsers(): Promise<User[]> {
    if (USE_LARAVEL) return laravelRequest<User[]>('/admin/users');
    return structuredClone(store.users);
  },

  async updateUserRole(userId: number, role: UserRole): Promise<User> {
    if (USE_LARAVEL) {
      return laravelRequest<User>(`/admin/users/${userId}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      });
    }
    const u = store.users.find((x) => x.id === userId);
    if (!u) throw new Error('User not found');
    u.role = role;
    return structuredClone(u);
  },

  // Campus AI (calls server-side Laravel Gemini endpoint when in Laravel mode)
  async askCampusAi(question: string): Promise<AiChatMessage> {
    if (USE_LARAVEL) {
      return laravelRequest<AiChatMessage>('/campus-ai/ask', {
        method: 'POST',
        body: JSON.stringify({ message: question }),
      });
    }
    await delay(220);
    const q = question.toLowerCase();
    if (q.includes('workshop') || q.includes('robot') || q.includes('ai') || q.includes('tomorrow')) {
      const ev = store.events.find((e) => e.category === 'Workshop') || store.events[1];
      return {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: `The ${ev.title} starts at ${ev.time_start} tomorrow in ${ev.venue}.`,
        featured_event_id: ev.id,
      };
    }
    if (q.includes('music') || q.includes('live') || q.includes('today') || q.includes('fest')) {
      const ev = store.events.find((e) => e.is_live) || store.events[0];
      return {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: `${ev.title} is live now at ${ev.venue} (${ev.time_range}). Bring your student ID for free entry.`,
        featured_event_id: ev.id,
      };
    }
    if (q.includes('seminar') || q.includes('career')) {
      const ev = store.events.find((e) => e.category === 'Seminar') || store.events[2];
      return {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: `${ev.title} is scheduled for ${ev.short_date} at ${ev.time_start} in ${ev.venue}.`,
        featured_event_id: ev.id,
      };
    }
    if (q.includes('football') || q.includes('sport')) {
      const ev = store.events.find((e) => e.category === 'Sports') || store.events[3];
      return {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: `The ${ev.title} kicks off on ${ev.short_date} at ${ev.time_start} on ${ev.venue}.`,
        featured_event_id: ev.id,
      };
    }
    if (q.includes('lost') || q.includes('found') || q.includes('backpack') || q.includes('earbud') || q.includes('keys')) {
      const match =
        store.lostFound.find((i) => q.includes(i.title.split(' ')[1]?.toLowerCase() || '___')) ||
        store.lostFound[0];
      return {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: `I found a matching ${match.type} post: ${match.title} at ${match.location_name} (${match.posted_label}). You can submit a private verification claim or handover note.`,
        featured_link: { label: 'Open Lost & Found listing', to: `/lost-found/${match.id}` },
      };
    }
    if (q.includes('report') || q.includes('broken') || q.includes('projector') || q.includes('safety')) {
      return {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: 'For broken classroom AV or lab PCs, pick Classroom or Laboratory under Reports. For sensitive issues, use Report a safety concern to stay completely anonymous.',
        featured_link: { label: 'Go to Reports', to: '/reports' },
      };
    }
    if (q.includes('lab') || q.includes('equipment') || q.includes('arduino') || q.includes('oscilloscope')) {
      return {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: 'You can browse live stock and request Arduino kits, oscilloscopes, Raspberry Pi units, and multimeters from the Lab Equipment portal.',
        featured_link: { label: 'Browse Lab Equipment', to: '/equipment' },
      };
    }
    if (q.includes('library') || q.includes('gate') || q.includes('notice') || q.includes('hour')) {
      return {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: 'Central Library stays open until 10:00 PM from 27 to 31 December (lending closes at 8:00 PM). Also note North gate maintenance on 27 Dec from 8:00 AM – 2:00 PM.',
        featured_link: { label: 'Read Campus Notices', to: '/notices' },
      };
    }
    const ev = store.events[1];
    return {
      id: `ai-${Date.now()}`,
      sender: 'ai',
      text: `Here is what is coming up soon at Varendra University: ${ev.title} (${ev.short_date} · ${ev.time_start} at ${ev.venue}). You can also ask me about Lost & Found items, lab equipment, notices, or reporting an issue.`,
      featured_event_id: ev.id,
    };
  },
};
