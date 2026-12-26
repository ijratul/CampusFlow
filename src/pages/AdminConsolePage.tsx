import React, { useState } from 'react';
import { Check, Cpu, FileText, Megaphone, Package, ShieldAlert, Users, X } from 'lucide-react';
import { useCampus } from '../context/CampusContext';
import { ReportStatus, UserRole } from '../types/campus';

type AdminTab = 'reports' | 'claims' | 'equipment' | 'emergency' | 'users' | 'notices';

export const AdminConsolePage: React.FC = () => {
  const {
    user,
    users,
    reports,
    claims,
    equipmentRequests,
    emergencyRequests,
    notices,
    switchDemoRole,
    updateReportStatus,
    updateClaimStatus,
    updateEquipmentRequestStatus,
    updateUserRole,
    createNotice,
  } = useCampus();

  const [tab, setTab] = useState<AdminTab>('reports');
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeSub, setNoticeSub] = useState('');
  const [noticeBody, setNoticeBody] = useState('');

  const tabs: { id: AdminTab; label: string; icon: React.FC<{ className?: string }>; count: number }[] = [
    { id: 'reports', label: 'Reports', icon: FileText, count: reports.length },
    { id: 'claims', label: 'Claims', icon: Package, count: claims.length },
    { id: 'equipment', label: 'Lab requests', icon: Cpu, count: equipmentRequests.length },
    { id: 'emergency', label: 'Emergency', icon: ShieldAlert, count: emergencyRequests.length },
    { id: 'users', label: 'Users', icon: Users, count: users.length },
    { id: 'notices', label: 'Notices', icon: Megaphone, count: notices.length },
  ];

  const handlePublishNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeTitle.trim() || !noticeBody.trim()) return;
    await createNotice({
      title: noticeTitle,
      subtitle: noticeSub || 'Campus update',
      source: 'Campus Office',
      posted_ago: 'Just now',
      date_group: 'Saturday, 26 December 2026',
      body: noticeBody,
      schedule_title: 'Effective immediately',
      schedule_detail: 'Varendra University Main Campus',
      footnote: 'Published via CampusFlow Management Console.',
    });
    setNoticeTitle('');
    setNoticeSub('');
    setNoticeBody('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[30px] sm:text-[34px] font-extrabold tracking-tight text-[#14182B]">
            Management console
          </h1>
          <p className="text-[15px] text-[#5F657A] mt-0.5">
            Role-based administration for reports, claims, lab equipment, notices, and users.
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-white border border-[#E6E8F0] p-1 rounded-xl self-start sm:self-auto">
          {(['student', 'teacher', 'admin'] as UserRole[]).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => switchDemoRole(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                user?.role === r
                  ? 'bg-[#5B3CE6] text-white'
                  : 'text-[#5F657A] hover:text-[#14182B]'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {user?.role === 'student' && (
        <div className="cf-card p-4 bg-[#FFF8EE] border-[#F6DEC0] text-sm text-[#8F420B]">
          You are currently viewing as a <strong>Student</strong>. Switch to <strong>Teacher</strong> or <strong>Admin</strong> above to approve requests and manage roles.
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-colors ${
                active
                  ? 'bg-[#5B3CE6] text-white border-[#5B3CE6]'
                  : 'bg-white text-[#14182B] border-[#E6E8F0] hover:bg-[#F7F8FC]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
              <span
                className={`text-xs tabular-nums ${
                  active ? 'text-white/80' : 'text-[#7B8299]'
                }`}
              >
                {t.count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="cf-card overflow-hidden">
        {tab === 'reports' && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F7F8FC] text-xs font-bold text-[#5F657A] border-b border-[#ECEEF6]">
                <tr>
                  <th className="px-5 py-3.5">Ref</th>
                  <th className="px-5 py-3.5">Title</th>
                  <th className="px-5 py-3.5">Location</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEEF6]">
                {reports.map((rep) => (
                  <tr key={rep.id}>
                    <td className="px-5 py-4 tabular-nums font-semibold text-[#5F657A]">
                      {rep.reference}
                    </td>
                    <td className="px-5 py-4 font-bold text-[#14182B]">
                      {rep.title}
                      {rep.is_anonymous && (
                        <span className="ml-2 text-xs font-normal text-[#0D6B4E]">Anonymous</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-[#5F657A]">{rep.location}</td>
                    <td className="px-5 py-4 text-[#5F657A]">{rep.category}</td>
                    <td className="px-5 py-4">
                      <select
                        disabled={user?.role === 'student'}
                        value={rep.status}
                        onChange={(e) =>
                          updateReportStatus(rep.id, e.target.value as ReportStatus)
                        }
                        className="cf-input px-2.5 py-1.5 text-xs font-semibold w-auto"
                      >
                        <option value="Pending">Pending</option>
                        <option value="In progress">In progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'claims' && (
          <div className="divide-y divide-[#ECEEF6]">
            {claims.map((c) => (
              <div key={c.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-bold text-[#14182B]">
                    {c.item_title} · {c.claimant_name}
                  </div>
                  <p className="text-xs text-[#5F657A] mt-1">{c.details}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {c.status === 'pending_review' && user?.role !== 'student' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => updateClaimStatus(c.id, 'approved')}
                        className="px-3.5 py-2 rounded-xl bg-[#E6F7F0] text-[#0D6B4E] text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => updateClaimStatus(c.id, 'rejected')}
                        className="px-3.5 py-2 rounded-xl bg-[#FEECEF] text-[#D92D45] text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <X className="w-3.5 h-3.5" /> Reject
                      </button>
                    </>
                  ) : (
                    <span className="px-3 py-1 rounded-lg bg-[#F2EEFF] text-[#5B3CE6] text-xs font-semibold capitalize">
                      {c.status.replace('_', ' ')}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'equipment' && (
          <div className="divide-y divide-[#ECEEF6]">
            {equipmentRequests.map((req) => (
              <div key={req.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-bold text-[#14182B]">
                    {req.equipment_name} ({req.quantity}×) · {req.user_name}
                  </div>
                  <div className="text-xs text-[#5F657A] mt-1 tabular-nums">
                    {req.pickup_date} → {req.return_date} · {req.purpose}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {user?.role !== 'student' && req.status === 'Pending' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => updateEquipmentRequestStatus(req.id, 'Approved')}
                        className="px-3.5 py-2 rounded-xl bg-[#E6F7F0] text-[#0D6B4E] text-xs font-semibold"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => updateEquipmentRequestStatus(req.id, 'Rejected')}
                        className="px-3.5 py-2 rounded-xl bg-[#FEECEF] text-[#D92D45] text-xs font-semibold"
                      >
                        Reject
                      </button>
                    </>
                  ) : (
                    <span className="px-3 py-1 rounded-lg bg-[#F2EEFF] text-[#5B3CE6] text-xs font-semibold">
                      {req.status}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'emergency' && (
          <div className="divide-y divide-[#ECEEF6]">
            {emergencyRequests.map((er) => (
              <div key={er.id} className="p-5 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-bold text-[#14182B]">
                    {er.user_name} ({er.student_id})
                  </div>
                  <div className="text-xs text-[#5F657A] mt-0.5">
                    {er.location} {er.share_live_location ? '· Live location shared' : ''}
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                    er.status === 'Dispatched'
                      ? 'bg-[#FEECEF] text-[#D92D45]'
                      : 'bg-[#E6F7F0] text-[#0D6B4E]'
                  }`}
                >
                  {er.status}
                </span>
              </div>
            ))}
          </div>
        )}

        {tab === 'users' && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F7F8FC] text-xs font-bold text-[#5F657A] border-b border-[#ECEEF6]">
                <tr>
                  <th className="px-5 py-3.5">Name</th>
                  <th className="px-5 py-3.5">Email</th>
                  <th className="px-5 py-3.5">ID</th>
                  <th className="px-5 py-3.5">Department</th>
                  <th className="px-5 py-3.5">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEEF6]">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-5 py-4 font-bold text-[#14182B]">{u.name}</td>
                    <td className="px-5 py-4 text-[#5F657A]">{u.email}</td>
                    <td className="px-5 py-4 tabular-nums text-[#5F657A]">{u.student_id}</td>
                    <td className="px-5 py-4 text-[#5F657A]">{u.department}</td>
                    <td className="px-5 py-4">
                      <select
                        disabled={user?.role !== 'admin'}
                        value={u.role}
                        onChange={(e) => updateUserRole(u.id, e.target.value as UserRole)}
                        className="cf-input px-2.5 py-1.5 text-xs font-semibold capitalize w-auto"
                      >
                        <option value="student">student</option>
                        <option value="teacher">teacher</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'notices' && (
          <div className="p-6 space-y-5">
            {user?.role !== 'student' && (
              <form onSubmit={handlePublishNotice} className="space-y-3 pb-5 border-b border-[#ECEEF6]">
                <h3 className="text-sm font-bold text-[#14182B]">Publish university notice</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    required
                    value={noticeTitle}
                    onChange={(e) => setNoticeTitle(e.target.value)}
                    placeholder="Notice headline"
                    className="cf-input px-3.5 py-2.5 text-sm"
                  />
                  <input
                    value={noticeSub}
                    onChange={(e) => setNoticeSub(e.target.value)}
                    placeholder="Short subtitle"
                    className="cf-input px-3.5 py-2.5 text-sm"
                  />
                </div>
                <textarea
                  required
                  rows={2}
                  value={noticeBody}
                  onChange={(e) => setNoticeBody(e.target.value)}
                  placeholder="Full notice details..."
                  className="cf-input p-3.5 text-sm"
                />
                <button type="submit" className="px-5 py-2.5 cf-btn-primary text-sm">
                  Publish notice
                </button>
              </form>
            )}
            <div className="divide-y divide-[#ECEEF6]">
              {notices.map((n) => (
                <div key={n.id} className="py-3.5">
                  <div className="text-sm font-bold text-[#14182B]">{n.title}</div>
                  <div className="text-xs text-[#5F657A] mt-0.5">{n.source} · {n.posted_ago}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
