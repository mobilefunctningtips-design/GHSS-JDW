import { useState } from 'react';
import { Award, CreditCard, Plus, Printer, Search, Trash2, ArrowUpCircle, FileSpreadsheet } from 'lucide-react';
import { CLASS_LIST, type Language, type StudentRecord, type UserRole } from '../../lib/types';
import { exportCertificatePdf, exportDigitalIdCardPdf, exportExcelSheet } from '../../lib/exports';

interface StudentsViewProps {
  lang: Language;
  effectiveRole: UserRole;
  schoolName: string;
  students: StudentRecord[];
  onAddStudent: (s: Omit<StudentRecord, 'id' | 'createdBy'>) => Promise<void>;
  onPromoteStudent: (id: string, nextClass: string, section: string, oldClass: string) => Promise<void>;
  onDeleteStudent: (id: string) => Promise<void>;
}

export function StudentsView({
  lang,
  effectiveRole,
  schoolName,
  students,
  onAddStudent,
  onPromoteStudent,
  onDeleteStudent,
}: StudentsViewProps) {
  const canManage = effectiveRole === 'admin';
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('All');
  const [showAdd, setShowAdd] = useState(false);
  const [selected, setSelected] = useState<StudentRecord | null>(null);
  const [busy, setBusy] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    fatherName: '',
    admissionNo: '',
    className: 'Grade 10',
    section: 'A',
    rollNo: '',
    dob: '',
    admissionDate: new Date().toISOString().slice(0, 10),
    parentEmail: '',
    parentPhone: '',
    address: '',
  });

  const filtered = students.filter((s) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      s.fullName.toLowerCase().includes(q) ||
      s.fatherName.toLowerCase().includes(q) ||
      s.admissionNo.toLowerCase().includes(q) ||
      s.rollNo.toLowerCase().includes(q);
    const matchesClass = classFilter === 'All' || s.className === classFilter;
    return matchesSearch && matchesClass;
  });

  async function submitAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!form.fullName.trim() || !form.admissionNo.trim() || !form.rollNo.trim()) return;
    setBusy(true);
    try {
      await onAddStudent({
        ...form,
        status: 'active',
      });
      setShowAdd(false);
      setForm({
        fullName: '',
        fatherName: '',
        admissionNo: '',
        className: 'Grade 10',
        section: 'A',
        rollNo: '',
        dob: '',
        admissionDate: new Date().toISOString().slice(0, 10),
        parentEmail: '',
        parentPhone: '',
        address: '',
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display-heritage text-2xl sm:text-3xl font-bold text-[#0B1F3A] dark:text-white">
            {lang === 'ur' ? 'طلباء کا ریکارڈ' : 'Student Management'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {filtered.length} authorized student profiles · Search, ID cards, promotions & certificates
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() =>
              exportExcelSheet(
                'GHBS_Students',
                filtered.map((s) => ({
                  AdmissionNo: s.admissionNo,
                  Name: s.fullName,
                  FatherName: s.fatherName,
                  Class: s.className,
                  Section: s.section,
                  RollNo: s.rollNo,
                  Status: s.status,
                }))
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Export Excel</span>
          </button>
          {canManage && (
            <button
              onClick={() => setShowAdd((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] dark:bg-[#C89B2B] dark:text-[#0B1F3A] rounded-lg hover:opacity-90 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Student</span>
            </button>
          )}
        </div>
      </div>

      {/* Add Student Form */}
      {showAdd && canManage && (
        <form
          onSubmit={submitAdd}
          className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          <input required placeholder="Full Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
          <input required placeholder="Father / Guardian Name" value={form.fatherName} onChange={(e) => setForm({ ...form, fatherName: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
          <input required placeholder="Admission No (e.g. GHBS-2026-101)" value={form.admissionNo} onChange={(e) => setForm({ ...form, admissionNo: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
          <select value={form.className} onChange={(e) => setForm({ ...form, className: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1E36]">
            {CLASS_LIST.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input required placeholder="Section (e.g. A)" value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
          <input required placeholder="Roll Number" value={form.rollNo} onChange={(e) => setForm({ ...form, rollNo: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
          <input type="date" placeholder="Date of Birth" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
          <input type="email" placeholder="Parent Google Email" value={form.parentEmail} onChange={(e) => setForm({ ...form, parentEmail: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
          <input placeholder="Parent Phone" value={form.parentPhone} onChange={(e) => setForm({ ...form, parentPhone: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
          <input placeholder="Residential Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="sm:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
          <div className="flex items-center gap-2">
            <button type="submit" disabled={busy} className="px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] dark:bg-[#C89B2B] dark:text-[#0B1F3A] rounded-lg cursor-pointer">
              {busy ? 'Saving...' : 'Save Student'}
            </button>
            <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer">
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, father name, admission no, or roll..."
            className="w-full ps-9 pe-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1E36]"
          />
        </div>
        <select
          value={classFilter}
          onChange={(e) => setClassFilter(e.target.value)}
          className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1E36]"
        >
          <option value="All">All Classes</option>
          {CLASS_LIST.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-start">
          <thead className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            <tr>
              <th className="py-3 px-4 text-start font-medium">Admission</th>
              <th className="py-3 px-4 text-start font-medium">Student Name</th>
              <th className="py-3 px-4 text-start font-medium">Father Name</th>
              <th className="py-3 px-4 text-start font-medium">Class / Sec</th>
              <th className="py-3 px-4 text-start font-medium">Roll</th>
              <th className="py-3 px-4 text-start font-medium">Status</th>
              <th className="py-3 px-4 text-end font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((s) => (
              <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                <td className="py-3 px-4 font-mono text-xs tabular-nums">{s.admissionNo}</td>
                <td className="py-3 px-4 font-medium text-[#0B1F3A] dark:text-white">
                  <button onClick={() => setSelected(s)} className="hover:underline cursor-pointer text-start">
                    {s.fullName}
                  </button>
                </td>
                <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{s.fatherName}</td>
                <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{s.className} · {s.section}</td>
                <td className="py-3 px-4 font-mono tabular-nums">{s.rollNo}</td>
                <td className="py-3 px-4 capitalize text-slate-600 dark:text-slate-300">{s.status}</td>
                <td className="py-3 px-4">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => exportDigitalIdCardPdf(schoolName, s)}
                      title="Download Digital ID Card"
                      className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                    >
                      <CreditCard className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() =>
                        exportCertificatePdf(
                          schoolName,
                          s,
                          'Character & Enrollment Certificate',
                          'is a bonafide student of good moral character and regular academic standing.'
                        )
                      }
                      title="Download Digital Certificate"
                      className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                    >
                      <Award className="w-4 h-4" />
                    </button>
                    {canManage && (
                      <button
                        onClick={() => {
                          const idx = CLASS_LIST.indexOf(s.className);
                          if (idx >= 0 && idx < CLASS_LIST.length - 1) {
                            void onPromoteStudent(s.id, CLASS_LIST[idx + 1], s.section, s.className);
                          }
                        }}
                        title="Promote to next class"
                        className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                      >
                        <ArrowUpCircle className="w-4 h-4" />
                      </button>
                    )}
                    {canManage && (
                      <button
                        onClick={() => void onDeleteStudent(s.id)}
                        title="Delete student"
                        className="p-1.5 rounded text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="py-10 text-center text-slate-500 dark:text-slate-400">
                  No student records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Selected Profile Printable Drawer */}
      {selected && (
        <div className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">{selected.admissionNo} · {selected.className} ({selected.section})</p>
              <h2 className="text-xl font-semibold text-[#0B1F3A] dark:text-white mt-0.5">{selected.fullName}</h2>
            </div>
            <div className="flex items-center gap-2 no-print">
              <button onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer">
                <Printer className="w-3.5 h-3.5" /> Print Profile
              </button>
              <button onClick={() => setSelected(null)} className="px-3 py-1.5 text-xs border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer">
                Close
              </button>
            </div>
          </div>
          <div className="grid sm:grid-cols-3 gap-4 text-sm pt-2 border-t border-slate-100 dark:border-slate-800">
            <div><span className="text-xs text-slate-500 block">Father / Guardian</span>{selected.fatherName}</div>
            <div><span className="text-xs text-slate-500 block">Roll Number</span><span className="font-mono">{selected.rollNo}</span></div>
            <div><span className="text-xs text-slate-500 block">Admission Date</span>{selected.admissionDate || '—'}</div>
            <div><span className="text-xs text-slate-500 block">Date of Birth</span>{selected.dob || '—'}</div>
            <div><span className="text-xs text-slate-500 block">Parent Email</span>{selected.parentEmail || '—'}</div>
            <div><span className="text-xs text-slate-500 block">Address</span>{selected.address || 'Isolated in private contact record'}</div>
          </div>
        </div>
      )}
    </div>
  );
}
