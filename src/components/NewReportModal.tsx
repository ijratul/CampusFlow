import React, { useEffect, useState } from 'react';
import { Camera, FilePlus2, MapPin, Mic, Video, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCampus } from '../context/CampusContext';
import { ReportCategory } from '../types/campus';

const ISSUE_TYPES: Record<ReportCategory, string[]> = {
  Classroom: ['Projector / display', 'Broken furniture', 'Lighting / fan', 'AC / ventilation', 'Whiteboard'],
  Laboratory: ['Equipment or PCs', 'Software / network', 'Power supply', 'Safety hazard', 'Missing tool'],
  Security: ['Unlit walkway', 'Unauthorized access', 'Lost badge', 'Suspicious activity'],
  Facilities: ['Water leak', 'Restroom maintenance', 'Elevator issue', 'Electrical outlet', 'Cleanliness'],
};

export const NewReportModal: React.FC = () => {
  const { newReportOpen, closeNewReport, newReportDefaultCategory, createReport, toast } = useCampus();
  const navigate = useNavigate();

  const [category, setCategory] = useState<ReportCategory>('Classroom');
  const [issueType, setIssueType] = useState('Projector / display');
  const [title, setTitle] = useState('Projector not working');
  const [description, setDescription] = useState(
    'The projector powers on but does not display the connected laptop screen. I tried another HDMI cable.'
  );
  const [location, setLocation] = useState('Room 302, CSE Building');
  const [attachments, setAttachments] = useState<{ name: string; type: 'photo' | 'video' | 'voice' }[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (newReportOpen) {
      setCategory(newReportDefaultCategory);
      setIssueType(ISSUE_TYPES[newReportDefaultCategory][0]);
    }
  }, [newReportOpen, newReportDefaultCategory]);

  if (!newReportOpen) return null;

  const addAttachment = (type: 'photo' | 'video' | 'voice') => {
    const label =
      type === 'photo' ? `photo_${attachments.length + 1}.jpg` :
      type === 'video' ? `clip_${attachments.length + 1}.mp4` :
      `note_${attachments.length + 1}.m4a`;
    setAttachments((prev) => [...prev, { name: label, type }]);
    toast(`Attached ${label}`, 'info');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !location.trim()) return;
    setSubmitting(true);
    try {
      await createReport({
        category,
        issue_type: issueType,
        title,
        description,
        location,
        attachments,
      });
      closeNewReport();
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
    <div
      className="fixed inset-0 z-50 bg-[#14182B]/40 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={closeNewReport}
    >
      <div
        className="w-full max-w-[540px] bg-white rounded-3xl border border-[#E6E8F0] shadow-2xl p-6 sm:p-7 animate-modal-in max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#F2EEFF] text-[#5B3CE6] flex items-center justify-center shrink-0">
              <FilePlus2 className="w-5 h-5" />
            </span>
            <h2 className="text-[22px] font-bold tracking-tight text-[#14182B]">New report</h2>
          </div>
          <button
            type="button"
            onClick={closeNewReport}
            className="p-1.5 rounded-lg text-[#5F657A] hover:bg-[#F7F8FC]"
            aria-label="Close new report modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#14182B] mb-1.5">Category</label>
              <select
                value={category}
                onChange={(e) => {
                  const next = e.target.value as ReportCategory;
                  setCategory(next);
                  setIssueType(ISSUE_TYPES[next][0]);
                }}
                className="cf-input px-3.5 py-2.5 text-sm"
              >
                {(Object.keys(ISSUE_TYPES) as ReportCategory[]).map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14182B] mb-1.5">Issue type</label>
              <select
                value={issueType}
                onChange={(e) => setIssueType(e.target.value)}
                className="cf-input px-3.5 py-2.5 text-sm"
              >
                {ISSUE_TYPES[category].map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14182B] mb-1.5">Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="cf-input px-3.5 py-2.5 text-sm"
              placeholder="Brief summary of the issue"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14182B] mb-1.5">Description</label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="cf-input px-3.5 py-2.5 text-sm resize-none"
              placeholder="Describe what happened and any troubleshooting you tried"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14182B] mb-1.5">Location</label>
            <div className="relative">
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="cf-input pl-3.5 pr-36 py-2.5 text-sm"
                placeholder="Building, floor or room"
              />
              <button
                type="button"
                onClick={() => {
                  setLocation('Room 302, CSE Building');
                  toast('Location detected: Room 302, CSE Building', 'info');
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 text-xs font-semibold text-[#5B3CE6] hover:underline whitespace-nowrap"
              >
                <MapPin className="w-3.5 h-3.5" />
                Use my location
              </button>
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold text-[#14182B] mb-2">Attachments (optional)</div>
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => addAttachment('photo')}
                className="py-2.5 px-2 rounded-xl bg-[#F2EEFF] hover:bg-[#E8E0FF] text-[#5B3CE6] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Camera className="w-3.5 h-3.5" />
                Add photo
              </button>
              <button
                type="button"
                onClick={() => addAttachment('video')}
                className="py-2.5 px-2 rounded-xl bg-[#F2EEFF] hover:bg-[#E8E0FF] text-[#5B3CE6] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Video className="w-3.5 h-3.5" />
                Add video
              </button>
              <button
                type="button"
                onClick={() => addAttachment('voice')}
                className="py-2.5 px-2 rounded-xl bg-[#F2EEFF] hover:bg-[#E8E0FF] text-[#5B3CE6] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Mic className="w-3.5 h-3.5" />
                Record voice
              </button>
            </div>
            {attachments.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {attachments.map((att, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 text-xs bg-[#F7F8FC] border border-[#E6E8F0] rounded-lg px-2 py-1 text-[#4B5168]"
                  >
                    {att.name}
                  </span>
                ))}
              </div>
            )}
          </div>

          <p className="text-xs text-[#7B8299] text-center pt-1">
            Your report goes to the facilities team. You&apos;ll get updates in My reports.
          </p>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={closeNewReport}
              className="py-3 rounded-xl bg-[#F5F6FA] hover:bg-[#ECEEF5] text-[#4B5168] text-sm font-semibold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="py-3 cf-btn-primary text-sm"
            >
              {submitting ? 'Submitting…' : 'Submit report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
