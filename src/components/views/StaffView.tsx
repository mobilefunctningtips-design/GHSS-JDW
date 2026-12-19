import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { SUBJECT_LIST, type Language, type StaffRecord, type UserRole } from '../../lib/types';

interface StaffViewProps {
  lang: Language;
  effectiveRole: UserRole;
  staff: StaffRecord[];
  onAddStaff: (s: Omit<StaffRecord, 'id'>) => Promise<void>;
  onDeleteStaff: (id: string) => Promise<void>;
}

export function StaffView({ lang, effectiveRole, staff, onAddStaff, onDeleteStaff }: StaffViewProps) {
  const canManage = effectiveRole === 'admin';
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    designation: 'Subject Specialist',
    department: 'faculty' as StaffRecord['department'],
    subject: 'Mathematics',
    qualification: '',
    joiningDate: new Date().toISOString().slice(0, 10),
    scheduleSummary: '',
    phone: '',
  });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.fullName.trim()) return;
    await onAddStaff({ ...form, assignedClasses: [], status: 'active' });
    setShowForm(false);
    setForm({ ...form, fullName: '', qualification: '', scheduleSummary: '', phone: '' });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display-heritage text-2xl sm:text-3xl font-bold text-[#0B1F3A] dark:text-white">
            {lang === 'ur' ? 'اساتذہ اور اسکول عملہ' : 'Teacher & Staff Directory'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {staff.length} active faculty and administrative staff profiles
          </p>
        </div>
        {canManage && (
          <button
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] dark:bg-[#C89B2B] dark:text-[#0B1F3A] rounded-lg cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Staff Member
          </button>
        )}
      </div>

      {showForm && canManage && (
        <form onSubmit={submit} className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input required placeholder="Full Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
          <input required placeholder="Designation" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
          <select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value as StaffRecord['department'] })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1E36]">
            <option value="faculty">Faculty</option>
            <option value="administration">Administration</option>
            <option value="support">Support Staff</option>
          </select>
          <select value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1E36]">
            {SUBJECT_LIST.map((s) => <option key={s} value={s}>{s}</option>)}
            <option value="Administration">Administration</option>
          </select>
          <input placeholder="Qualification (e.g. M.Sc Physics)" value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
          <input type="date" value={form.joiningDate} onChange={(e) => setForm({ ...form, joiningDate: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
          <input placeholder="Schedule Summary" value={form.scheduleSummary} onChange={(e) => setForm({ ...form, scheduleSummary: e.target.value })} className="sm:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
          <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] dark:bg-[#C89B2B] dark:text-[#0B1F3A] rounded-lg cursor-pointer">
            Save Staff
          </button>
        </form>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {staff.map((st) => (
          <div key={st.id} className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">{st.department} · {st.status.replace('_', ' ')}</p>
                  <h3 className="text-base font-semibold text-[#0B1F3A] dark:text-white mt-0.5">{st.fullName}</h3>
                </div>
                {canManage && (
                  <button onClick={() => void onDeleteStaff(st.id)} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded cursor-pointer">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              <p className="text-sm text-[#A8831E] dark:text-[#DFB74E] font-medium mt-1">{st.designation}</p>
              <div className="mt-3 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                {st.subject && <p>Subject: {st.subject}</p>}
                {st.qualification && <p>Qualification: {st.qualification}</p>}
                {st.joiningDate && <p>Joined: {st.joiningDate}</p>}
                {st.scheduleSummary && <p>Schedule: {st.scheduleSummary}</p>}
              </div>
            </div>
            {st.assignedClasses && st.assignedClasses.length > 0 && (
              <p className="text-xs text-slate-500 pt-3 border-t border-slate-100 dark:border-slate-800">
                Classes: {st.assignedClasses.join(' · ')}
              </p>
            )}
          </div>
        ))}
        {staff.length === 0 && (
          <div className="md:col-span-2 lg:col-span-3 bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center text-slate-500">
            No staff profiles added yet.
          </div>
        )}
      </div>
    </div>
  );
}
