import { useState } from 'react';
import { Download, Plus } from 'lucide-react';
import {
  CLASS_LIST,
  type Language,
  type LibraryBookRecord,
  type SchoolDataset,
  type SchoolSettings,
  type ThemeMode,
  type TimetableSlotRecord,
  type UserProfile,
  type UserRole,
} from '../../lib/types';

export function OperationsView({
  lang,
  effectiveRole,
  dataset,
  onAddBook,
  onAddSlot,
}: {
  lang: Language;
  effectiveRole: UserRole;
  dataset: SchoolDataset;
  onAddBook: (b: Omit<LibraryBookRecord, 'id'>) => Promise<void>;
  onAddSlot: (s: Omit<TimetableSlotRecord, 'id'>) => Promise<void>;
}) {
  const [tab, setTab] = useState<'library' | 'timetable' | 'fees' | 'transport' | 'emergency'>('library');
  const [bookTitle, setBookTitle] = useState('');
  const [bookAuthor, setBookAuthor] = useState('');
  const [slotSubject, setSlotSubject] = useState('');
  const [slotClass, setSlotClass] = useState('Grade 10');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display-heritage text-2xl sm:text-3xl font-bold text-[#0B1F3A] dark:text-white">
          {lang === 'ur' ? 'لائبریری، ٹائم ٹیبل، فیس و ٹرانسپورٹ' : 'Campus Operations'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Library catalog, class timetable, fees, transport routes & emergency directory</p>
      </div>

      <div className="flex flex-wrap gap-1 p-1 bg-slate-200/70 dark:bg-slate-800/70 rounded-lg w-fit">
        {(['library', 'timetable', 'fees', 'transport', 'emergency'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md capitalize cursor-pointer transition-colors ${
              tab === t ? 'bg-white dark:bg-[#0B1F3A] text-[#0B1F3A] dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'library' && (
        <div className="space-y-4">
          {(effectiveRole === 'admin' || effectiveRole === 'teacher' || effectiveRole === 'staff') && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!bookTitle.trim() || !bookAuthor.trim()) return;
                await onAddBook({ title: bookTitle, author: bookAuthor, totalCopies: 5, availableCopies: 5, status: 'available' });
                setBookTitle('');
                setBookAuthor('');
              }}
              className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-wrap gap-2"
            >
              <input required placeholder="Book Title" value={bookTitle} onChange={(e) => setBookTitle(e.target.value)} className="flex-1 min-w-[180px] px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
              <input required placeholder="Author" value={bookAuthor} onChange={(e) => setBookAuthor(e.target.value)} className="flex-1 min-w-[160px] px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
              <button type="submit" className="inline-flex items-center gap-1 px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] dark:bg-[#C89B2B] dark:text-[#0B1F3A] rounded-lg cursor-pointer">
                <Plus className="w-3.5 h-3.5" /> Add Book
              </button>
            </form>
          )}
          <div className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-100 dark:border-slate-800 text-xs text-slate-500">
                <tr>
                  <th className="py-3 px-4 text-start font-medium">Title</th>
                  <th className="py-3 px-4 text-start font-medium">Author</th>
                  <th className="py-3 px-4 text-end font-medium">Copies</th>
                  <th className="py-3 px-4 text-start font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {dataset.library.map((b) => (
                  <tr key={b.id}>
                    <td className="py-3 px-4 font-medium">{b.title}</td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{b.author}</td>
                    <td className="py-3 px-4 text-end font-mono tabular-nums">{b.availableCopies}/{b.totalCopies}</td>
                    <td className="py-3 px-4 capitalize">{b.status}{b.issuedToName ? ` · ${b.issuedToName}` : ''}</td>
                  </tr>
                ))}
                {dataset.library.length === 0 && (
                  <tr><td colSpan={4} className="py-8 text-center text-slate-500">No library books catalogued yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'timetable' && (
        <div className="space-y-4">
          {effectiveRole === 'admin' && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!slotSubject.trim()) return;
                await onAddSlot({ className: slotClass, section: 'A', day: 'Monday', period: '1', startTime: '08:15', endTime: '08:55', subject: slotSubject, teacherName: 'Faculty', room: 'Room 10' });
                setSlotSubject('');
              }}
              className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-wrap gap-2"
            >
              <select value={slotClass} onChange={(e) => setSlotClass(e.target.value)} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1E36]">
                {CLASS_LIST.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <input required placeholder="Subject" value={slotSubject} onChange={(e) => setSlotSubject(e.target.value)} className="flex-1 min-w-[160px] px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
              <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] dark:bg-[#C89B2B] dark:text-[#0B1F3A] rounded-lg cursor-pointer">Add Slot</button>
            </form>
          )}
          <div className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-100 dark:border-slate-800 text-xs text-slate-500">
                <tr>
                  <th className="py-3 px-4 text-start font-medium">Day</th>
                  <th className="py-3 px-4 text-start font-medium">Period / Time</th>
                  <th className="py-3 px-4 text-start font-medium">Class</th>
                  <th className="py-3 px-4 text-start font-medium">Subject</th>
                  <th className="py-3 px-4 text-start font-medium">Teacher / Room</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {dataset.timetables.map((s) => (
                  <tr key={s.id}>
                    <td className="py-3 px-4 font-medium">{s.day}</td>
                    <td className="py-3 px-4 font-mono text-xs tabular-nums">P{s.period} · {s.startTime}–{s.endTime}</td>
                    <td className="py-3 px-4">{s.className} {s.section || ''}</td>
                    <td className="py-3 px-4">{s.subject}</td>
                    <td className="py-3 px-4 text-slate-500 text-xs">{s.teacherName} · {s.room}</td>
                  </tr>
                ))}
                {dataset.timetables.length === 0 && (
                  <tr><td colSpan={5} className="py-8 text-center text-slate-500">No timetable slots configured yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'fees' && (
        <div className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-100 dark:border-slate-800 text-xs text-slate-500">
              <tr>
                <th className="py-3 px-4 text-start font-medium">Student</th>
                <th className="py-3 px-4 text-start font-medium">Fee / Fund</th>
                <th className="py-3 px-4 text-start font-medium">Month</th>
                <th className="py-3 px-4 text-end font-medium">Amount (PKR)</th>
                <th className="py-3 px-4 text-start font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {dataset.fees.map((f) => (
                <tr key={f.id}>
                  <td className="py-3 px-4 font-medium">{f.studentName}</td>
                  <td className="py-3 px-4">{f.title}</td>
                  <td className="py-3 px-4 text-slate-500">{f.month}</td>
                  <td className="py-3 px-4 text-end font-mono tabular-nums">{f.amount.toLocaleString()}</td>
                  <td className="py-3 px-4 capitalize font-medium">{f.status}</td>
                </tr>
              ))}
              {dataset.fees.length === 0 && (
                <tr><td colSpan={5} className="py-8 text-center text-slate-500">No fee records added yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'transport' && (
        <div className="grid md:grid-cols-2 gap-4">
          {dataset.transport.map((tr) => (
            <div key={tr.id} className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-1.5 text-sm">
              <h3 className="font-semibold text-[#0B1F3A] dark:text-white">{tr.routeName}</h3>
              <p className="text-xs text-slate-500">Vehicle: {tr.vehicleNo || '—'} · Driver: {tr.driverName || '—'} ({tr.contactPhone || '—'})</p>
              <p className="text-xs text-slate-600 dark:text-slate-300">Stops: {tr.stops || '—'}</p>
              <p className="text-xs font-mono text-slate-500">Departure {tr.departureTime} · Return {tr.returnTime}</p>
            </div>
          ))}
          {dataset.transport.length === 0 && (
            <div className="md:col-span-2 bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center text-slate-500 text-sm">
              No transport routes listed yet.
            </div>
          )}
        </div>
      )}

      {tab === 'emergency' && (
        <div className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-2 text-sm">
          <h3 className="font-semibold text-[#0B1F3A] dark:text-white">Emergency Contact Directory</h3>
          <p className="text-slate-600 dark:text-slate-300 whitespace-pre-line">{dataset.settings.emergencyContacts || 'No emergency contacts configured yet.'}</p>
          <p className="text-xs text-slate-500 pt-2">Campus Address: {dataset.settings.address}</p>
        </div>
      )}
    </div>
  );
}

export function SettingsView({
  lang,
  theme,
  mode,
  user,
  effectiveRole,
  dataset,
  allUsers,
  onToggleLang,
  onToggleTheme,
  onPreviewRole,
  onSaveSettings,
  onUpdateUserRole,
  onSeedDemo,
  seeding,
}: {
  lang: Language;
  theme: ThemeMode;
  mode: 'demo' | 'live';
  user: UserProfile;
  effectiveRole: UserRole;
  dataset: SchoolDataset;
  allUsers: UserProfile[];
  onToggleLang: () => void;
  onToggleTheme: () => void;
  onPreviewRole: (r: UserRole) => void;
  onSaveSettings: (s: SchoolSettings) => Promise<void>;
  onUpdateUserRole: (uid: string, r: UserRole) => Promise<void>;
  onSeedDemo?: () => void;
  seeding?: boolean;
}) {
  const isAdmin = user.role === 'admin';
  const [form, setForm] = useState<SchoolSettings>(dataset.settings);
  const [savedMsg, setSavedMsg] = useState('');

  function downloadBackupJson() {
    const blob = new Blob([JSON.stringify(dataset, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `GHBS_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display-heritage text-2xl sm:text-3xl font-bold text-[#0B1F3A] dark:text-white">
          {lang === 'ur' ? 'ترتیبات، زبان اور صارفین' : 'Settings & Access Management'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Account profile, language & theme preferences, backup exports, and role permissions
        </p>
      </div>

      {/* Personal Preferences */}
      <div className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <h2 className="text-base font-semibold text-[#0B1F3A] dark:text-white">Account & Display</h2>
        <div className="grid sm:grid-cols-2 gap-4 text-sm">
          <div><span className="text-xs text-slate-500 block">Signed in as</span>{user.displayName} ({user.email || 'Demo User'})</div>
          <div><span className="text-xs text-slate-500 block">Assigned Role</span><span className="capitalize font-medium">{user.role}</span></div>
        </div>
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <button onClick={onToggleLang} className="px-3.5 py-2 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer">
            Language: {lang === 'en' ? 'English (Switch to اردو)' : 'اردو RTL (Switch to English)'}
          </button>
          <button onClick={onToggleTheme} className="px-3.5 py-2 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer">
            Theme: {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
          </button>
          <button onClick={downloadBackupJson} className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer">
            <Download className="w-3.5 h-3.5" /> Export JSON Backup
          </button>
        </div>

        {(isAdmin || mode === 'demo') && (
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
            <p className="text-xs text-slate-500 mb-2">Role Dashboard Preview Perspective (view layout only; backend access stays strictly enforced)</p>
            <div className="flex flex-wrap gap-1.5">
              {(['admin', 'teacher', 'parent', 'student', 'staff'] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => onPreviewRole(r)}
                  className={`px-3 py-1.5 text-xs rounded-md capitalize cursor-pointer border ${
                    effectiveRole === r
                      ? 'bg-[#0B1F3A] text-white border-[#0B1F3A] dark:bg-[#C89B2B] dark:text-[#0B1F3A] dark:border-[#C89B2B]'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* School Info Config */}
      {isAdmin && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await onSaveSettings(form);
            setSavedMsg('School settings saved.');
            setTimeout(() => setSavedMsg(''), 3000);
          }}
          className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#0B1F3A] dark:text-white">School Configuration</h2>
            {mode === 'live' && onSeedDemo && (
              <button type="button" onClick={onSeedDemo} disabled={seeding} className="px-3 py-1.5 text-xs border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer">
                {seeding ? 'Seeding...' : 'Load Sample Dataset'}
              </button>
            )}
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <input value={form.schoolName} onChange={(e) => setForm({ ...form, schoolName: e.target.value })} placeholder="School Name" className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
            <input value={form.academicYear} onChange={(e) => setForm({ ...form, academicYear: e.target.value })} placeholder="Academic Year" className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
            <input value={form.principalName || ''} onChange={(e) => setForm({ ...form, principalName: e.target.value })} placeholder="Principal Name" className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
            <input value={form.officePhone || ''} onChange={(e) => setForm({ ...form, officePhone: e.target.value })} placeholder="Office Phone" className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
            <input value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Campus Address" className="sm:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
            <textarea value={form.emergencyContacts || ''} onChange={(e) => setForm({ ...form, emergencyContacts: e.target.value })} placeholder="Emergency Contact Directory" className="sm:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent min-h-[72px]" />
          </div>
          <div className="flex items-center gap-3">
            <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] dark:bg-[#C89B2B] dark:text-[#0B1F3A] rounded-lg cursor-pointer">
              Save School Settings
            </button>
            {savedMsg && <span className="text-xs text-emerald-700 dark:text-emerald-400">{savedMsg}</span>}
          </div>
        </form>
      )}

      {/* Admin Role Directory */}
      {isAdmin && mode === 'live' && allUsers.length > 0 && (
        <div className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
          <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-sm font-semibold text-[#0B1F3A] dark:text-white">Registered Portal Accounts & Roles</h2>
          </div>
          <table className="w-full text-sm">
            <thead className="border-b border-slate-100 dark:border-slate-800 text-xs text-slate-500">
              <tr>
                <th className="py-2.5 px-4 text-start font-medium">Name</th>
                <th className="py-2.5 px-4 text-start font-medium">UID</th>
                <th className="py-2.5 px-4 text-start font-medium">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {allUsers.map((u) => (
                <tr key={u.uid}>
                  <td className="py-2.5 px-4 font-medium">{u.displayName}</td>
                  <td className="py-2.5 px-4 font-mono text-xs text-slate-500">{u.uid.slice(0, 12)}...</td>
                  <td className="py-2.5 px-4">
                    <select
                      value={u.role}
                      onChange={(e) => void onUpdateUserRole(u.uid, e.target.value as UserRole)}
                      className="px-2 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1E36]"
                    >
                      <option value="admin">Admin / Principal</option>
                      <option value="teacher">Teacher</option>
                      <option value="parent">Parent</option>
                      <option value="student">Student</option>
                      <option value="staff">Staff</option>
                      <option value="pending">Pending</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
