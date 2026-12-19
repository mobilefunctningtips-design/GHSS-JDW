import { useState } from 'react';
import { Download, FileSpreadsheet } from 'lucide-react';
import type { AttendanceRecord, Language, StudentRecord, UserRole } from '../../lib/types';
import { computeAttendanceStats } from '../../lib/analytics';
import { exportAttendancePdf, exportExcelSheet } from '../../lib/exports';

interface AttendanceViewProps {
  lang: Language;
  effectiveRole: UserRole;
  schoolName: string;
  students: StudentRecord[];
  attendance: AttendanceRecord[];
  onMarkAttendance: (input: Omit<AttendanceRecord, 'id' | 'markedBy'>) => Promise<void>;
}

export function AttendanceView({
  lang,
  effectiveRole,
  schoolName,
  students,
  attendance,
  onMarkAttendance,
}: AttendanceViewProps) {
  const canMark = effectiveRole === 'admin' || effectiveRole === 'teacher';
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [savingId, setSavingId] = useState<string | null>(null);

  const stats = computeAttendanceStats(attendance);

  async function mark(student: StudentRecord, status: AttendanceRecord['status']) {
    setSavingId(student.id);
    try {
      await onMarkAttendance({
        studentId: student.id,
        studentName: student.fullName,
        className: student.className,
        section: student.section,
        date,
        status,
        parentUid: student.parentUid,
        remarks: status === 'absent' ? 'Absence notification queued for guardian.' : '',
      });
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display-heritage text-2xl sm:text-3xl font-bold text-[#0B1F3A] dark:text-white">
            {lang === 'ur' ? 'ڈیجیٹل حاضری نظام' : 'Attendance Management'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Overall Attendance: {stats.pct !== null ? `${stats.pct}%` : '—'} · Present {stats.breakdown.present} · Absent {stats.breakdown.absent} · Late {stats.breakdown.late} · Leave {stats.breakdown.leave}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1E36]"
          />
          <button
            onClick={() => exportAttendancePdf(schoolName, attendance)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> PDF
          </button>
          <button
            onClick={() =>
              exportExcelSheet(
                'GHBS_Attendance',
                attendance.map((a) => ({
                  Date: a.date,
                  Student: a.studentName,
                  Class: a.className,
                  Section: a.section,
                  Status: a.status,
                  Remarks: a.remarks || '',
                }))
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" /> Excel
          </button>
        </div>
      </div>

      {canMark && (
        <div className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
          <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#0B1F3A] dark:text-white">Daily Roll Call — {date}</h2>
            <span className="text-xs text-slate-500">Marking Absent automatically logs a parent notification</span>
          </div>
          <table className="w-full text-sm">
            <thead className="border-b border-slate-100 dark:border-slate-800 text-xs text-slate-500">
              <tr>
                <th className="py-3 px-4 text-start font-medium">Student</th>
                <th className="py-3 px-4 text-start font-medium">Class</th>
                <th className="py-3 px-4 text-start font-medium">Recorded Status</th>
                <th className="py-3 px-4 text-end font-medium">Mark</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {students.map((s) => {
                const existing = attendance.find((a) => a.studentId === s.id && a.date === date);
                return (
                  <tr key={s.id}>
                    <td className="py-3 px-4 font-medium text-[#0B1F3A] dark:text-white">{s.fullName}</td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{s.className} · {s.section}</td>
                    <td className="py-3 px-4 capitalize font-medium">
                      {existing ? existing.status : 'Not marked'}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        {(['present', 'absent', 'late', 'leave'] as const).map((st) => (
                          <button
                            key={st}
                            disabled={savingId === s.id}
                            onClick={() => void mark(s, st)}
                            className={`px-2.5 py-1 text-xs rounded-md capitalize cursor-pointer border transition-colors ${
                              existing?.status === st
                                ? st === 'present'
                                  ? 'bg-emerald-700 text-white border-emerald-700'
                                  : st === 'absent'
                                    ? 'bg-red-700 text-white border-red-700'
                                    : st === 'late'
                                      ? 'bg-amber-600 text-white border-amber-600'
                                      : 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                                : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {students.length === 0 && (
                <tr><td colSpan={4} className="py-8 text-center text-slate-500">No students enrolled yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Attendance History Log */}
      <div className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-sm font-semibold text-[#0B1F3A] dark:text-white">Attendance History Ledger</h2>
        </div>
        <table className="w-full text-sm">
          <thead className="border-b border-slate-100 dark:border-slate-800 text-xs text-slate-500">
            <tr>
              <th className="py-2.5 px-4 text-start font-medium">Date</th>
              <th className="py-2.5 px-4 text-start font-medium">Student</th>
              <th className="py-2.5 px-4 text-start font-medium">Class</th>
              <th className="py-2.5 px-4 text-start font-medium">Status</th>
              <th className="py-2.5 px-4 text-start font-medium">Remarks</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {attendance.slice().sort((a, b) => b.date.localeCompare(a.date)).map((a) => (
              <tr key={a.id}>
                <td className="py-2.5 px-4 font-mono tabular-nums text-xs">{a.date}</td>
                <td className="py-2.5 px-4 font-medium">{a.studentName}</td>
                <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300">{a.className} · {a.section}</td>
                <td className="py-2.5 px-4 capitalize font-medium">{a.status}</td>
                <td className="py-2.5 px-4 text-slate-500 text-xs">{a.remarks || '—'}</td>
              </tr>
            ))}
            {attendance.length === 0 && (
              <tr><td colSpan={5} className="py-8 text-center text-slate-500">No attendance records logged yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
