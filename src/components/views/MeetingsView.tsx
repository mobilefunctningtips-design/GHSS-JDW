import { useState } from 'react';
import { Plus } from 'lucide-react';
import type { Language, MeetingRecord, StaffRecord, StudentRecord, UserRole } from '../../lib/types';

interface MeetingsViewProps {
  lang: Language;
  effectiveRole: UserRole;
  students: StudentRecord[];
  staff: StaffRecord[];
  meetings: MeetingRecord[];
  onCreateMeeting: (m: Omit<MeetingRecord, 'id' | 'requestedBy'>) => Promise<void>;
  onUpdateMeeting: (id: string, patch: Partial<MeetingRecord>) => Promise<void>;
}

export function MeetingsView({
  lang,
  effectiveRole,
  students,
  staff,
  meetings,
  onCreateMeeting,
  onUpdateMeeting,
}: MeetingsViewProps) {
  const isStaffSide = effectiveRole === 'admin' || effectiveRole === 'teacher';
  const [showForm, setShowForm] = useState(false);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    studentId: students[0]?.id || '',
    teacherName: staff[0]?.fullName || 'Principal Office',
    scheduledDate: new Date().toISOString().slice(0, 10),
    scheduledTime: '11:00 AM',
    purpose: '',
    followUpDate: '',
  });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const stu = students.find((s) => s.id === form.studentId) || students[0];
    if (!stu || !form.purpose.trim()) return;
    await onCreateMeeting({
      studentId: stu.id,
      studentName: stu.fullName,
      parentUid: stu.parentUid,
      parentName: stu.fatherName,
      teacherName: form.teacherName,
      scheduledDate: form.scheduledDate,
      scheduledTime: form.scheduledTime,
      purpose: form.purpose,
      status: isStaffSide ? 'scheduled' : 'requested',
      followUpDate: form.followUpDate,
    });
    setShowForm(false);
    setForm({ ...form, purpose: '', followUpDate: '' });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display-heritage text-2xl sm:text-3xl font-bold text-[#0B1F3A] dark:text-white">
            {lang === 'ur' ? 'والدین و اساتذہ ملاقات نظام' : 'Parent-Teacher Meetings'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Schedule conferences, request meetings with teachers or principal, and record feedback notes
          </p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] dark:bg-[#C89B2B] dark:text-[#0B1F3A] rounded-lg cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{isStaffSide ? 'Schedule Meeting' : 'Request Meeting'}</span>
        </button>
      </div>

      {showForm && (
        <form onSubmit={submit} className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <select value={form.studentId || students[0]?.id || ''} onChange={(e) => setForm({ ...form, studentId: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1E36]">
            {students.map((s) => <option key={s.id} value={s.id}>{s.fullName} ({s.className})</option>)}
          </select>
          <select value={form.teacherName} onChange={(e) => setForm({ ...form, teacherName: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1E36]">
            <option value="Principal Office">Principal Office</option>
            {staff.map((st) => <option key={st.id} value={st.fullName}>{st.fullName} ({st.designation})</option>)}
          </select>
          <input type="date" value={form.scheduledDate} onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
          <input required placeholder="Time (e.g. 11:00 AM)" value={form.scheduledTime} onChange={(e) => setForm({ ...form, scheduledTime: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
          <input required placeholder="Meeting Purpose" value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} className="sm:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
          <button type="submit" disabled={students.length === 0} className="px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] dark:bg-[#C89B2B] dark:text-[#0B1F3A] rounded-lg cursor-pointer disabled:opacity-50">
            Save Meeting
          </button>
        </form>
      )}

      <div className="space-y-4">
        {meetings.map((m) => (
          <div key={m.id} className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {m.scheduledDate} · {m.scheduledTime} · {m.teacherName} · <span className="capitalize font-medium">{m.status}</span>
                </p>
                <h3 className="text-base font-semibold text-[#0B1F3A] dark:text-white mt-0.5">{m.studentName}</h3>
              </div>
              {m.status !== 'completed' && m.status !== 'cancelled' && (
                <div className="flex flex-wrap gap-2">
                  {isStaffSide && m.status === 'requested' && (
                    <button onClick={() => void onUpdateMeeting(m.id, { status: 'scheduled' })} className="px-3 py-1.5 text-xs font-medium bg-[#0B1F3A] text-white rounded-lg cursor-pointer">
                      Confirm Schedule
                    </button>
                  )}
                  {isStaffSide && (
                    <button onClick={() => void onUpdateMeeting(m.id, { status: 'completed' })} className="px-3 py-1.5 text-xs font-medium bg-emerald-700 text-white rounded-lg cursor-pointer">
                      Mark Completed
                    </button>
                  )}
                  <button onClick={() => void onUpdateMeeting(m.id, { status: 'cancelled' })} className="px-3 py-1.5 text-xs border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer">
                    Cancel
                  </button>
                </div>
              )}
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300">{m.purpose}</p>
            {(m.teacherNotes || m.parentFeedback) && (
              <div className="grid sm:grid-cols-2 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
                <div><span className="font-semibold block mb-0.5">Teacher Notes</span>{m.teacherNotes || '—'}</div>
                <div><span className="font-semibold block mb-0.5">Parent Feedback</span>{m.parentFeedback || '—'}</div>
              </div>
            )}
            {m.status !== 'completed' && m.status !== 'cancelled' && (
              <div className="flex gap-2 pt-2">
                <input
                  value={noteDrafts[m.id] || ''}
                  onChange={(e) => setNoteDrafts((d) => ({ ...d, [m.id]: e.target.value }))}
                  placeholder={isStaffSide ? 'Add teacher meeting notes...' : 'Add parent feedback...'}
                  className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent"
                />
                <button
                  onClick={() => {
                    const text = (noteDrafts[m.id] || '').trim();
                    if (!text) return;
                    void onUpdateMeeting(m.id, isStaffSide ? { teacherNotes: text } : { parentFeedback: text });
                    setNoteDrafts((d) => ({ ...d, [m.id]: '' }));
                  }}
                  className="px-3 py-1.5 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer"
                >
                  Save Note
                </button>
              </div>
            )}
          </div>
        ))}
        {meetings.length === 0 && (
          <div className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center text-slate-500">
            No parent-teacher meetings scheduled yet.
          </div>
        )}
      </div>
    </div>
  );
}
