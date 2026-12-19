import { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
} from 'recharts';
import { Download, Minus, TrendingDown, TrendingUp } from 'lucide-react';
import type { AttendanceRecord, Language, MarkRecord, StudentRecord } from '../../lib/types';
import { computeStudentAnalytics } from '../../lib/analytics';
import { exportStudentReportCardPdf } from '../../lib/exports';

interface AnalyticsViewProps {
  lang: Language;
  schoolName: string;
  students: StudentRecord[];
  marks: MarkRecord[];
  attendance: AttendanceRecord[];
}

export function AnalyticsView({ lang, schoolName, students, marks, attendance }: AnalyticsViewProps) {
  const [selectedId, setSelectedId] = useState<string>(students[0]?.id || '');

  const activeStudent = students.find((s) => s.id === selectedId) || students[0] || null;
  const studentMarks = useMemo(
    () => (activeStudent ? marks.filter((m) => m.studentId === activeStudent.id) : []),
    [marks, activeStudent]
  );
  const studentAttendance = useMemo(
    () => (activeStudent ? attendance.filter((a) => a.studentId === activeStudent.id) : []),
    [attendance, activeStudent]
  );

  const stats = useMemo(
    () =>
      activeStudent
        ? computeStudentAnalytics(studentMarks, studentAttendance, activeStudent.fullName)
        : null,
    [activeStudent, studentMarks, studentAttendance]
  );

  if (!activeStudent || !stats) {
    return (
      <div className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center text-slate-500 dark:text-slate-400">
        No authorized students available yet. Add students and assessment marks to view real academic analytics.
      </div>
    );
  }

  const trendLabel =
    stats.trend === 'improving'
      ? lang === 'ur' ? 'بہتری کی طرف' : 'Improving'
      : stats.trend === 'declining'
        ? lang === 'ur' ? 'کمی کا رجحان' : 'Declining'
        : stats.trend === 'consistent'
          ? lang === 'ur' ? 'مستقل مزاج' : 'Consistent'
          : 'Awaiting Data';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display-heritage text-2xl sm:text-3xl font-bold text-[#0B1F3A] dark:text-white">
            {lang === 'ur' ? 'طلباء کی تعلیمی کارکردگی اور تجزیہ' : 'Performance & Progress Analytics'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Built strictly from authorized assessment marks and attendance records
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={activeStudent.id}
            onChange={(e) => setSelectedId(e.target.value)}
            className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1E36]"
          >
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.fullName} ({s.className})
              </option>
            ))}
          </select>
          <button
            onClick={() =>
              exportStudentReportCardPdf(schoolName, activeStudent, studentMarks, stats.attendancePct, trendLabel)
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] dark:bg-[#C89B2B] dark:text-[#0B1F3A] rounded-lg cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>PDF Report Card</span>
          </button>
        </div>
      </div>

      {/* Parent-Friendly Summary & Trend Indicator */}
      <div className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {activeStudent.className} - {activeStudent.section} · Roll {activeStudent.rollNo} · {activeStudent.admissionNo}
            </p>
            <h2 className="text-lg font-semibold text-[#0B1F3A] dark:text-white">{activeStudent.fullName}</h2>
          </div>
          <div className="inline-flex items-center gap-2 text-sm font-semibold">
            {stats.trend === 'improving' && <TrendingUp className="w-5 h-5 text-emerald-600" />}
            {stats.trend === 'declining' && <TrendingDown className="w-5 h-5 text-red-600" />}
            {(stats.trend === 'consistent' || stats.trend === 'insufficient') && <Minus className="w-5 h-5 text-amber-600" />}
            <span className={
              stats.trend === 'improving'
                ? 'text-emerald-700 dark:text-emerald-400'
                : stats.trend === 'declining'
                  ? 'text-red-700 dark:text-red-400'
                  : 'text-amber-700 dark:text-amber-400'
            }>
              {trendLabel}
            </span>
          </div>
        </div>
        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{stats.parentSummary}</p>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div>
            <span className="text-xs text-slate-500 block">Overall Average</span>
            <span className="text-xl font-bold font-mono tabular-nums text-[#0B1F3A] dark:text-white">
              {stats.overallAverage !== null ? `${stats.overallAverage}%` : '—'}
            </span>
          </div>
          <div>
            <span className="text-xs text-slate-500 block">Prev vs Current Month</span>
            <span className="text-xl font-bold font-mono tabular-nums text-[#0B1F3A] dark:text-white">
              {stats.previousMonthAvg !== null && stats.currentMonthAvg !== null
                ? `${stats.previousMonthAvg}% → ${stats.currentMonthAvg}%`
                : '—'}
            </span>
          </div>
          <div>
            <span className="text-xs text-slate-500 block">Improvement Delta</span>
            <span className="text-xl font-bold font-mono tabular-nums text-[#0B1F3A] dark:text-white">
              {stats.improvementDelta !== null
                ? `${stats.improvementDelta >= 0 ? '+' : ''}${stats.improvementDelta}%`
                : '—'}
            </span>
          </div>
          <div>
            <span className="text-xs text-slate-500 block">Attendance vs Marks</span>
            <span className="text-xl font-bold font-mono tabular-nums text-[#0B1F3A] dark:text-white">
              {stats.attendancePct !== null ? `${stats.attendancePct}% Att.` : 'No Att.'}
            </span>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <h3 className="text-base font-semibold text-[#0B1F3A] dark:text-white mb-4">Subject-wise Performance (%)</h3>
          {stats.subjects.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.subjects}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" strokeOpacity={0.5} />
                  <XAxis dataKey="subject" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="average" fill="#0B1F3A" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-sm text-slate-500">No subject marks yet.</div>
          )}
        </div>

        <div className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <h3 className="text-base font-semibold text-[#0B1F3A] dark:text-white mb-4">Monthly Progress Graph</h3>
          {stats.monthlySeries.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.monthlySeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" strokeOpacity={0.5} />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="average" stroke="#C89B2B" strokeWidth={3} dot={{ r: 5, fill: '#0B1F3A' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-sm text-slate-500">Add monthly assessments to plot progress.</div>
          )}
        </div>
      </div>

      {/* Strengths, Needs Attention & Weekly Reports */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <h3 className="text-base font-semibold text-[#0B1F3A] dark:text-white">Strengths & Areas Needing Attention</h3>
          <div>
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 mb-2">Strongest Subjects (≥ 75%)</p>
            {stats.strengths.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {stats.strengths.map((s) => (
                  <div key={s.subject} className="py-2 flex justify-between text-sm">
                    <span>{s.subject}</span>
                    <span className="font-mono tabular-nums font-medium">{s.average}%</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">No subjects above 75% recorded yet.</p>
            )}
          </div>
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <p className="text-xs font-medium text-red-700 dark:text-red-400 mb-2">Needs Extra Attention (&lt; 70%)</p>
            {stats.needsAttention.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {stats.needsAttention.map((s) => (
                  <div key={s.subject} className="py-2 flex justify-between text-sm">
                    <span>{s.subject}</span>
                    <span className="font-mono tabular-nums font-medium">{s.average}%</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">No subject currently below 70%.</p>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <h3 className="text-base font-semibold text-[#0B1F3A] dark:text-white mb-4">Weekly Assessment Breakdown</h3>
          {stats.weeklySeries.length > 0 ? (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.weeklySeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" strokeOpacity={0.5} />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="average" fill="#1B3B6B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-56 flex items-center justify-center text-sm text-slate-500">No weekly test records entered.</div>
          )}
        </div>
      </div>
    </div>
  );
}
