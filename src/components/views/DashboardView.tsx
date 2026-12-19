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
import { CalendarDays, TrendingDown, TrendingUp, Minus, ArrowRight } from 'lucide-react';
import type { Language, PortalModule, SchoolDataset, UserRole } from '../../lib/types';
import { computeAttendanceStats, computeStudentAnalytics } from '../../lib/analytics';

interface DashboardViewProps {
  lang: Language;
  effectiveRole: UserRole;
  dataset: SchoolDataset;
  visibleStudents: SchoolDataset['students'];
  onNavigate: (mod: PortalModule) => void;
  onSeedDemo?: () => void;
  seeding?: boolean;
  mode: 'demo' | 'live';
}

export function DashboardView({
  lang,
  effectiveRole,
  dataset,
  visibleStudents,
  onNavigate,
  onSeedDemo,
  seeding,
  mode,
}: DashboardViewProps) {
  const isParentOrStudent = effectiveRole === 'parent' || effectiveRole === 'student';
  const today = new Date().toISOString().slice(0, 10);
  const allowedIds = new Set(visibleStudents.map((s) => s.id));

  const todayAttendance = dataset.attendance.filter(
    (a) => a.date === today && allowedIds.has(a.studentId)
  );
  const todayAbsences = todayAttendance.filter((a) => a.status === 'absent');
  const overallAtt = computeAttendanceStats(
    dataset.attendance.filter((a) => allowedIds.has(a.studentId))
  );

  // Class-wise student distribution
  const classCountsMap = new Map<string, number>();
  visibleStudents.forEach((s) => {
    classCountsMap.set(s.className, (classCountsMap.get(s.className) || 0) + 1);
  });
  const classData = Array.from(classCountsMap.entries()).map(([name, students]) => ({
    name: name.replace('First Year (11)', '11th').replace('Second Year (12)', '12th'),
    students,
  }));

  // Monthly performance trend from actual recorded marks
  const allowedMarks = dataset.marks.filter((m) => allowedIds.has(m.studentId));
  const monthAgg = new Map<string, { sum: number; count: number }>();
  allowedMarks.forEach((m) => {
    const k = m.academicMonth || 'Current';
    const pct = (m.obtainedMarks / Math.max(1, m.maxMarks)) * 100;
    const prev = monthAgg.get(k) || { sum: 0, count: 0 };
    monthAgg.set(k, { sum: prev.sum + pct, count: prev.count + 1 });
  });
  const monthlyTrend = Array.from(monthAgg.entries()).map(([month, v]) => ({
    month,
    average: Math.round(v.sum / Math.max(1, v.count)),
  }));

  const overallMarksPct =
    allowedMarks.length > 0
      ? Math.round(
          (allowedMarks.reduce((s, m) => s + m.obtainedMarks, 0) /
            Math.max(
              1,
              allowedMarks.reduce((s, m) => s + m.maxMarks, 0)
            )) *
            100
        )
      : null;

  const upcomingHolidays = dataset.holidays
    .filter((h) => h.confirmed && h.endDate >= today)
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .slice(0, 4);

  const upcomingMeetings = dataset.meetings
    .filter((m) => allowedIds.has(m.studentId) && (m.status === 'scheduled' || m.status === 'requested'))
    .slice(0, 4);

  const recentAnnouncements = dataset.announcements.slice(0, 3);

  const featuredStudent = isParentOrStudent ? visibleStudents[0] : null;
  const featuredAnalytics = featuredStudent
    ? computeStudentAnalytics(
        allowedMarks.filter((m) => m.studentId === featuredStudent.id),
        dataset.attendance.filter((a) => a.studentId === featuredStudent.id),
        featuredStudent.fullName
      )
    : null;

  const isEmptyLive = mode === 'live' && dataset.students.length === 0 && dataset.staff.length === 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display-heritage text-2xl sm:text-3xl font-bold text-[#0B1F3A] dark:text-white">
            {lang === 'ur' ? 'اسکول جائزہ ڈیش بورڈ' : 'School Overview'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {dataset.settings.schoolName} · {dataset.settings.academicYear}
          </p>
        </div>
        {isEmptyLive && effectiveRole === 'admin' && onSeedDemo && (
          <button
            onClick={onSeedDemo}
            disabled={seeding}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] dark:bg-[#C89B2B] dark:text-[#0B1F3A] rounded-lg hover:opacity-90 cursor-pointer whitespace-nowrap disabled:opacity-60"
          >
            {seeding ? 'Loading sample records...' : 'Load Sample Dataset into Database'}
          </button>
        )}
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {isParentOrStudent
              ? lang === 'ur' ? 'منسلک طلباء' : 'Linked Children'
              : lang === 'ur' ? 'کل طلباء' : 'Total Students'}
          </p>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-[#0B1F3A] dark:text-white">
            {visibleStudents.length}
          </p>
        </div>
        <div className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {isParentOrStudent
              ? lang === 'ur' ? 'حاضری کی شرح' : 'Attendance Rate'
              : lang === 'ur' ? 'اساتذہ و عملہ' : 'Teachers & Staff'}
          </p>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-[#0B1F3A] dark:text-white">
            {isParentOrStudent
              ? overallAtt.pct !== null ? `${overallAtt.pct}%` : '—'
              : dataset.staff.length}
          </p>
        </div>
        <div className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'ur' ? 'آج غیر حاضر' : "Today's Absences"}
          </p>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-[#0B1F3A] dark:text-white">
            {todayAttendance.length > 0 ? todayAbsences.length : '—'}
          </p>
        </div>
        <div className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'ur' ? 'اوسط تعلیمی کارکردگی' : 'Overall Academic Avg'}
          </p>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-[#0B1F3A] dark:text-white">
            {overallMarksPct !== null ? `${overallMarksPct}%` : '—'}
          </p>
        </div>
      </div>

      {/* Parent featured progress card */}
      {featuredStudent && featuredAnalytics && (
        <div className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              <span>{featuredStudent.className} - {featuredStudent.section}</span>
              <span className="mx-2">·</span>
              <span>Roll {featuredStudent.rollNo}</span>
            </div>
            <h2 className="text-lg font-semibold text-[#0B1F3A] dark:text-white">
              {featuredStudent.fullName}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
              {featuredAnalytics.parentSummary}
            </p>
          </div>
          <div className="flex flex-col items-start md:items-end gap-2 shrink-0">
            <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B1F3A] dark:text-[#DFB74E]">
              {featuredAnalytics.trend === 'improving' && <TrendingUp className="w-4 h-4 text-emerald-600" />}
              {featuredAnalytics.trend === 'declining' && <TrendingDown className="w-4 h-4 text-red-600" />}
              {featuredAnalytics.trend !== 'improving' && featuredAnalytics.trend !== 'declining' && (
                <Minus className="w-4 h-4 text-slate-500" />
              )}
              <span className="capitalize">{featuredAnalytics.trend === 'insufficient' ? 'Awaiting Marks' : featuredAnalytics.trend}</span>
            </div>
            <button
              onClick={() => onNavigate('analytics')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#0B1F3A] dark:text-[#DFB74E] underline underline-offset-4 cursor-pointer"
            >
              <span>Open Full Progress Report</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-[#0B1F3A] dark:text-white">
              {lang === 'ur' ? 'ماہانہ تعلیمی رجحان' : 'Monthly Performance Trend'}
            </h2>
            <button onClick={() => onNavigate('analytics')} className="text-xs text-slate-500 hover:text-[#0B1F3A] dark:hover:text-white cursor-pointer">
              View Analytics
            </button>
          </div>
          {monthlyTrend.length > 0 ? (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" strokeOpacity={0.5} />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} unit="%" />
                  <Tooltip />
                  <Line type="monotone" dataKey="average" stroke="#0B1F3A" strokeWidth={2.5} dot={{ r: 4, fill: '#C89B2B' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-60 flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
              No assessment marks recorded yet.
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-[#0B1F3A] dark:text-white">
              {lang === 'ur' ? 'کلاس وار طلباء' : 'Students by Class'}
            </h2>
            <button onClick={() => onNavigate('students')} className="text-xs text-slate-500 hover:text-[#0B1F3A] dark:hover:text-white cursor-pointer">
              Open Directory
            </button>
          </div>
          {classData.length > 0 ? (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={classData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" strokeOpacity={0.5} />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="students" fill="#0B1F3A" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-60 flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
              No students enrolled yet.
            </div>
          )}
        </div>
      </div>

      {/* Bottom 3-Column Operational Feed */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-[#0B1F3A] dark:text-white">
              {lang === 'ur' ? 'آنے والی تعطیلات' : 'Upcoming Confirmed Holidays'}
            </h2>
            <CalendarDays className="w-4 h-4 text-[#C89B2B]" />
          </div>
          {upcomingHolidays.length > 0 ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {upcomingHolidays.map((h) => (
                <div key={h.id} className="py-3 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-[#0B1F3A] dark:text-white">
                      {lang === 'ur' && h.titleUr ? h.titleUr : h.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">{h.category}</p>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                    {h.startDate}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">No upcoming confirmed holidays added yet.</p>
          )}
        </div>

        <div className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-[#0B1F3A] dark:text-white">
              {lang === 'ur' ? 'آنے والی ملاقاتیں' : 'Upcoming Meetings'}
            </h2>
            <button onClick={() => onNavigate('meetings')} className="text-xs text-slate-500 hover:text-[#0B1F3A] dark:hover:text-white cursor-pointer">
              Manage
            </button>
          </div>
          {upcomingMeetings.length > 0 ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {upcomingMeetings.map((m) => (
                <div key={m.id} className="py-3">
                  <p className="text-sm font-medium text-[#0B1F3A] dark:text-white">{m.studentName}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {m.teacherName} · {m.scheduledDate} · {m.scheduledTime}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">No upcoming meetings scheduled.</p>
          )}
        </div>

        <div className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-[#0B1F3A] dark:text-white">
              {lang === 'ur' ? 'تازہ ترین اعلانات' : 'Recent Announcements'}
            </h2>
            <button onClick={() => onNavigate('announcements')} className="text-xs text-slate-500 hover:text-[#0B1F3A] dark:hover:text-white cursor-pointer">
              See All
            </button>
          </div>
          {recentAnnouncements.length > 0 ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentAnnouncements.map((a) => (
                <div key={a.id} className="py-3">
                  <p className="text-sm font-medium text-[#0B1F3A] dark:text-white">{a.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 capitalize">
                    {a.category} · {a.date}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">No notices published yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
