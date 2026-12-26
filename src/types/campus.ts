export type UserRole = 'student' | 'teacher' | 'admin';

export interface NotificationPreferences {
  campus_events: boolean;
  report_updates: boolean;
  lost_found_matches: boolean;
  campus_notices: boolean;
  nearby_reports: boolean;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  student_id: string;
  department: string;
  campus: string;
  university: string;
  avatar_url: string;
  phone?: string;
  notification_preferences: NotificationPreferences;
  location_sharing_ask: boolean;
  emergency_contacts: string[];
}

export interface CampusLocation {
  id: number;
  name: string;
  slug: string;
  building_code: string;
  description: string;
  floor_info: string;
  open_hours: string;
  sample_item_label: string;
  sample_image_url: string;
}

export type LostFoundType = 'lost' | 'found';
export type LostFoundStatus = 'open' | 'pending_review' | 'returned';

export interface LostFoundItem {
  id: number;
  reference: string;
  user_id: number;
  type: LostFoundType;
  status: LostFoundStatus;
  title: string;
  description: string;
  location_id: number;
  location_name: string;
  image_url: string;
  posted_label: string;
  created_at: string;
  returned_date_label?: string;
  is_mine?: boolean;
}

export interface ItemClaim {
  id: number;
  item_id: number;
  item_title: string;
  item_type: LostFoundType;
  claimant_id: number;
  claimant_name: string;
  details: string;
  status: 'pending_review' | 'approved' | 'rejected';
  created_at: string;
}

export type ReportCategory = 'Classroom' | 'Laboratory' | 'Security' | 'Facilities';
export type ReportStatus = 'Pending' | 'In progress' | 'Resolved';

export interface ReportTimelineStep {
  label: string;
  timestamp: string;
  note?: string;
  state: 'done' | 'active' | 'pending';
}

export interface CampusReport {
  id: number;
  reference: string;
  user_id: number | null;
  is_anonymous: boolean;
  category: ReportCategory;
  issue_type: string;
  title: string;
  description: string;
  location: string;
  date_time_label: string;
  status: ReportStatus;
  attachments: { name: string; type: 'photo' | 'video' | 'voice' }[];
  timeline: ReportTimelineStep[];
  created_at: string;
}

export type EventCategory = 'Music' | 'Workshop' | 'Seminar' | 'Sports';

export interface CampusEvent {
  id: number;
  title: string;
  category: EventCategory;
  date_day: string;
  date_month: string;
  date_full: string;
  short_date: string;
  time_start: string;
  time_range: string;
  entry_opens: string;
  venue: string;
  organizer: string;
  admission: string;
  entry_note: string;
  about: string;
  program: { step: string; title: string }[];
  image_url: string;
  is_live: boolean;
  is_today: boolean;
  is_this_week: boolean;
  pass_code: string;
  is_saved?: boolean;
  is_registered?: boolean;
}

export interface CampusNotice {
  id: number;
  title: string;
  subtitle: string;
  source: string;
  posted_ago: string;
  date_group: string;
  body: string;
  schedule_title: string;
  schedule_detail: string;
  footnote: string;
}

export interface CampusNotification {
  id: number;
  title: string;
  subtitle: string;
  time_ago: string;
  icon: 'report' | 'event' | 'notice' | 'lost_found';
  link_to: string;
  is_read: boolean;
  date_group: string;
}

export interface LabEquipment {
  id: number;
  code: string;
  name: string;
  lab_room: string;
  category: string;
  total_qty: number;
  available_qty: number;
  condition: 'Excellent' | 'Good' | 'Maintenance';
  description: string;
  supervisor: string;
}

export interface EquipmentRequest {
  id: number;
  equipment_id: number;
  equipment_name: string;
  equipment_code: string;
  user_id: number;
  user_name: string;
  student_id: string;
  quantity: number;
  purpose: string;
  pickup_date: string;
  return_date: string;
  status: 'Pending' | 'Approved' | 'Returned' | 'Rejected';
  created_at: string;
}

export interface EmergencyRequest {
  id: number;
  user_id: number;
  user_name: string;
  student_id: string;
  location: string;
  share_live_location: boolean;
  status: 'Dispatched' | 'Acknowledged' | 'Resolved';
  created_at: string;
}

export interface AiChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  featured_event_id?: number;
  featured_link?: { label: string; to: string };
}
