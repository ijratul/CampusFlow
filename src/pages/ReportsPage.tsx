import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  FilePlus2,
  Home,
  MapPin,
  Plus,
  ShieldCheck,
  Siren,
  Sparkles,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { QuickAccessCard } from '../components/QuickAccessCard';
import { useCampus } from '../context/CampusContext';
import { ReportCategory, ReportStatus } from '../types/campus';

const STATUS_BADGE: Record<ReportStatus, string> = {
  'In progress': 'bg-[#EBF0FF] text-[#3548C9]',
  Resolved: 'bg-[#E6F7F0] text-[#0D6B4E]',
  Pending: 'bg-[#FFF1E3] text-[#A34B0B]',
};

export const ReportsPage: React.FC = () => {
  const { reports, openNewReport, addReportUpdate, openAi } = useCampus();
  const navigate = useNavigate();

  const [statusFilter, setStatusFilter] = useState<'All' | ReportStatus>('All');
  const [selectedId, setSelectedId] = useState<number>(reports[0]?.id || 1);
  const [updateDraft, setUpdateDraft] = useState('');
  const [addingUpdate, setAddingUpdate] = useState(false);

  const filtered = useMemo(
    () => reports.filter((r) => (statusFilter === 'All' ? true : r.status === statusFilter)),
    [reports, statusFilter]
  );

  const selected =
    filtered.find((r) => r.id === selectedId) || filtered[0] || reports[0];

  const handleAddUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !updateDraft.trim()) return;
    await addReportUpdate(selected.id, updateDraft);
    setUpdateDraft('');
    setAddingUpdate(false);
  };

  const categoryCards: {
    cat: ReportCategory;
    sub: string;
    bg: string;
    ink: string;
    icon: React.FC<{ className?: string }>;
    action: () => void;
  }[] = [
    {
      cat: 'Classroom',
      sub: 'Furniture, lights or AV',
      bg: 'bg-[#F2EEFF] hover:bg-[#EAE3FF]',
      ink: 'text-[#5B3CE6]',
      icon: Home,
      action: () => openNewReport('Classroom'),
    },
    {
      cat: 'Laboratory',
      sub: 'Equipment or PCs',
      bg: 'bg-[#E9F6FC] hover:bg-[#DCF0FA]',
      ink: 'text-[#12799D]',
      icon: FilePlus2,
      action: () => openNewReport('Laboratory'),
    },
    {
      cat: 'Security',
      sub: 'Report anonymously',
      bg: 'bg-[#E6F7F0] hover:bg-[#D7F1E6]',
      ink: 'text-[#0D6B4E]',
      icon: ShieldCheck,
      action: () => navigate('/safety-report'),
    },
    {
      cat: 'Facilities',
      sub: 'Campus maintenance',
      bg: 'bg-[#FFF1E3] hover:bg-[#FFE6CE]',
      ink: 'text-[#A34B0B]',
      icon: MapPin,
      action: () => openNewReport('Facilities'),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[30px] sm:text-[34px] font-extrabold tracking-tight text-[#14182B]">
            My reports
          </h1>
          <p className="text-[15px] text-[#5F657A] mt-0.5">
            Report a campus issue and follow its progress.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openNewReport('Classroom')}
          className="cf-btn-primary px-5 py-2.5 text-sm inline-flex items-center gap-2 self-start sm:self-auto whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>New report</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          <div className="cf-card p-6">
            <h2 className="text-[19px] font-bold text-[#14182B] mb-4">
              What would you like to report?
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
              {categoryCards.map((c) => {
                const Icon = c.icon;
                return (
                  <button
                    key={c.cat}
                    type="button"
                    onClick={c.action}
                    className={`rounded-2xl p-4 text-left transition-colors ${c.bg}`}
                  >
                    <Icon className={`w-5 h-5 ${c.ink}`} />
                    <div className="text-[15px] font-bold text-[#14182B] mt-3">{c.cat}</div>
                    <div className={`text-xs font-medium mt-0.5 ${c.ink}`}>{c.sub}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="cf-card p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="text-[19px] font-bold text-[#14182B]">Report history</h2>
              <div className="relative">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as 'All' | ReportStatus)}
                  className="appearance-none bg-[#F7F8FC] border border-[#E6E8F0] rounded-xl pl-3.5 pr-9 py-2 text-xs font-semibold text-[#14182B] cursor-pointer"
                >
                  <option value="All">All statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="In progress">In progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-[#5F657A] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div className="space-y-2">
              {filtered.map((rep) => {
                const active = selected?.id === rep.id;
                return (
                  <button
                    key={rep.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(rep.id);
                      setAddingUpdate(false);
                    }}
                    className={`w-full flex items-center justify-between gap-3 px-4 py-4 rounded-xl text-left border transition-colors ${
                      active
                        ? 'border-[#B9A7FA] bg-[#FCFBFF]'
                        : 'border-transparent hover:bg-[#F7F8FC] border-b-[#ECEEF6]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-[15px] font-bold text-[#14182B] truncate">
                        {rep.title}
                      </div>
                      <div className="text-xs text-[#5F657A] mt-0.5 tabular-nums truncate">
                        {rep.reference} · {rep.location}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                          STATUS_BADGE[rep.status]
                        }`}
                      >
                        {rep.status}
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#7B8299]" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <aside className="lg:col-span-4 space-y-5">
          {selected && (
            <div className="cf-card p-6 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#5F657A] tabular-nums">
                  {selected.reference}
                </span>
                <span
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                    STATUS_BADGE[selected.status]
                  }`}
                >
                  {selected.status}
                </span>
              </div>

              <div>
                <h2 className="text-[22px] font-bold text-[#14182B]">{selected.title}</h2>
                <p className="text-sm text-[#5F657A] leading-relaxed mt-2">
                  {selected.description}
                </p>
              </div>

              <div className="border-t border-[#ECEEF6] pt-5">
                <h3 className="text-[15px] font-bold text-[#14182B] mb-4">Report timeline</h3>
                <div className="space-y-4">
                  {selected.timeline.map((step, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                          step.state === 'done'
                            ? 'bg-[#E6F7F0] text-[#0D6B4E]'
                            : step.state === 'active'
                            ? 'bg-[#F2EEFF] text-[#5B3CE6]'
                            : 'bg-[#F1F2F7] text-[#7B8299]'
                        }`}
                      >
                        {step.state === 'done' ? (
                          <ShieldCheck className="w-3.5 h-3.5" />
                        ) : (
                          <Clock className="w-3.5 h-3.5" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <div
                          className={`text-sm font-bold ${
                            step.state === 'active' ? 'text-[#5B3CE6]' : 'text-[#14182B]'
                          }`}
                        >
                          {step.label}
                        </div>
                        <div className="text-xs text-[#5F657A] tabular-nums">{step.timestamp}</div>
                        {step.note && (
                          <div className="text-xs text-[#14182B] bg-[#F7F8FC] rounded-lg px-2.5 py-1.5 mt-1">
                            {step.note}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {addingUpdate ? (
                <form onSubmit={handleAddUpdate} className="space-y-2.5 pt-1">
                  <textarea
                    rows={2}
                    required
                    value={updateDraft}
                    onChange={(e) => setUpdateDraft(e.target.value)}
                    placeholder="Add a follow-up detail..."
                    className="cf-input p-3 text-sm"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setAddingUpdate(false)}
                      className="py-2 rounded-xl bg-[#F5F6FA] text-xs font-semibold text-[#5F657A]"
                    >
                      Cancel
                    </button>
                    <button type="submit" className="py-2 cf-btn-primary text-xs">
                      Save update
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => setAddingUpdate(true)}
                  className="w-full py-3 cf-btn-soft text-sm"
                >
                  Add an update
                </button>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={openAi}
            className="w-full cf-card p-5 flex items-center justify-between gap-3 text-left hover:border-[#5B3CE6]/40 transition-colors"
          >
            <div className="flex items-center gap-3.5">
              <span className="w-10 h-10 rounded-xl bg-[#F2EEFF] text-[#5B3CE6] flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </span>
              <div>
                <div className="text-sm font-bold text-[#14182B]">Ask Campus AI</div>
                <div className="text-xs text-[#5F657A]">Get help choosing a report category.</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#7B8299]" />
          </button>
        </aside>
      </div>
    </div>
  );
};

export const ReportDetailPage: React.FC = () => {
  const { id } = useParams();
  const { reports } = useCampus();
  const report = reports.find((r) => r.id === Number(id)) || reports[0];

  if (!report) return null;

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
        {report.title}
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 cf-card p-6 sm:p-8 space-y-6">
          <div>
            <div
              className={`text-xs font-bold tabular-nums ${
                report.status === 'Resolved'
                  ? 'text-[#0D6B4E]'
                  : report.status === 'In progress'
                  ? 'text-[#3548C9]'
                  : 'text-[#A34B0B]'
              }`}
            >
              {report.status} · {report.reference}
            </div>
            <h2 className="text-[22px] font-bold text-[#14182B] mt-2">{report.location}</h2>
            <p className="text-sm text-[#5F657A] mt-2 leading-relaxed">{report.description}</p>
          </div>

          <div className="border-t border-[#ECEEF6] pt-5 space-y-3.5">
            {report.timeline.map((step, idx) => (
              <div key={idx} className="flex items-center justify-between gap-4 text-sm">
                <span className="inline-flex items-center gap-2.5 font-semibold text-[#14182B]">
                  <Clock className="w-4 h-4 text-[#5B3CE6]" />
                  {step.label}
                </span>
                <span className="text-[#5F657A] tabular-nums">{step.timestamp}</span>
              </div>
            ))}
          </div>

          <Link
            to="/reports"
            className="w-full py-3.5 cf-btn-primary text-sm inline-flex items-center justify-center gap-2"
          >
            <span>View all reports</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <aside className="lg:col-span-4">
          <QuickAccessCard />
        </aside>
      </div>
    </div>
  );
};

export const SafetyReportPage: React.FC = () => {
  const { createReport, openEmergency } = useCampus();
  const navigate = useNavigate();

  const [concern, setConcern] = useState('Unlit walkway near the north gate');
  const [location, setLocation] = useState('North gate');
  const [dateTime, setDateTime] = useState('25 Dec 2026, 6:30 PM');
  const [description, setDescription] = useState(
    'Two lights on the walkway are not working. The path is difficult to see after sunset.'
  );
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await createReport({
        category: 'Security',
        issue_type: 'Safety concern',
        title: concern,
        description,
        location,
        date_time_label: dateTime,
        is_anonymous: true,
      });
      navigate('/reports/submitted', {
        state: {
          title: 'Report submitted',
          statusText: 'Pending review',
          body: 'The campus team received your report. The responsible team will review the details and arrange follow-up.',
          primaryLabel: 'Back to home',
          primaryTo: '/',
        },
      });
    } finally {
      setSubmitting(false);
    }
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

      <h1 className="text-[30px] sm:text-[34px] font-extrabold tracking-tight text-[#14182B]">
        Report a safety concern
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form onSubmit={handleSubmit} className="lg:col-span-8 cf-card p-6 sm:p-8 space-y-5">
          <div>
            <h2 className="text-[20px] font-bold text-[#14182B]">Anonymous report</h2>
            <p className="text-sm text-[#5F657A] mt-1">
              Your name and student ID are not included in this report. Avoid identifying yourself in the description.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#14182B] mb-1.5">Concern</label>
            <input
              type="text"
              required
              value={concern}
              onChange={(e) => setConcern(e.target.value)}
              className="cf-input px-4 py-3 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#14182B] mb-1.5">Location</label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="cf-input px-4 py-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#14182B] mb-1.5">Date and time</label>
              <input
                type="text"
                value={dateTime}
                onChange={(e) => setDateTime(e.target.value)}
                className="cf-input px-4 py-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#14182B] mb-1.5">Description</label>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="cf-input p-4 text-sm leading-relaxed"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <Link to="/" className="py-3.5 cf-btn-soft text-sm text-center">
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="py-3.5 cf-btn-primary text-sm inline-flex items-center justify-center gap-2"
            >
              <span>{submitting ? 'Submitting…' : 'Submit anonymously'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>

        <aside className="lg:col-span-4 cf-card p-6 sm:p-7">
          <span className="w-10 h-10 rounded-xl bg-[#FEECEF] text-[#D92D45] flex items-center justify-center mb-4">
            <Siren className="w-5 h-5" />
          </span>
          <h2 className="text-[20px] font-bold text-[#14182B]">Need help now?</h2>
          <p className="text-sm text-[#5F657A] leading-relaxed mt-2">
            This form is not monitored for immediate response. If anyone is in danger, use Emergency instead.
          </p>
          <button
            type="button"
            onClick={openEmergency}
            className="w-full mt-5 py-3 cf-btn-soft text-sm"
          >
            Emergency assistance
          </button>
        </aside>
      </div>
    </div>
  );
};
