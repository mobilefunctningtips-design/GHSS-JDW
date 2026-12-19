import type { AttendanceRecord, MarkRecord } from './types';

export type ProgressTrend = 'improving' | 'consistent' | 'declining' | 'insufficient';

export interface SubjectSummary {
  subject: string;
  average: number;
  obtained: number;
  max: number;
  assessments: number;
}

export interface MonthlyPoint {
  month: string;
  average: number;
  count: number;
  sortKey: number;
}

export interface StudentAnalytics {
  overallAverage: number | null;
  attendancePct: number | null;
  attendanceBreakdown: { present: number; absent: number; late: number; leave: number; total: number };
  subjects: SubjectSummary[];
  monthlySeries: MonthlyPoint[];
  weeklySeries: { label: string; average: number; subject: string }[];
  previousMonthAvg: number | null;
  currentMonthAvg: number | null;
  improvementDelta: number | null;
  trend: ProgressTrend;
  strengths: SubjectSummary[];
  needsAttention: SubjectSummary[];
  parentSummary: string;
}

const MONTH_INDEX: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6,
  jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
};

function monthSortKey(label: string): number {
  const parts = label.trim().split(/\s+/);
  const mon = MONTH_INDEX[(parts[0] || '').slice(0, 3).toLowerCase()] || 0;
  const yr = Number(parts[1]) || 2026;
  return yr * 100 + mon;
}

export function computeAttendanceStats(records: AttendanceRecord[]) {
  const breakdown = { present: 0, absent: 0, late: 0, leave: 0, total: records.length };
  for (const r of records) {
    if (r.status === 'present') breakdown.present += 1;
    else if (r.status === 'absent') breakdown.absent += 1;
    else if (r.status === 'late') breakdown.late += 1;
    else if (r.status === 'leave') breakdown.leave += 1;
  }
  if (breakdown.total === 0) return { pct: null, breakdown };
  // Late counts as attended (present on campus)
  const attended = breakdown.present + breakdown.late;
  return { pct: Math.round((attended / breakdown.total) * 100), breakdown };
}

export function computeStudentAnalytics(
  marks: MarkRecord[],
  attendance: AttendanceRecord[],
  studentName: string
): StudentAnalytics {
  const { pct: attendancePct, breakdown: attendanceBreakdown } = computeAttendanceStats(attendance);

  if (marks.length === 0) {
    return {
      overallAverage: null,
      attendancePct,
      attendanceBreakdown,
      subjects: [],
      monthlySeries: [],
      weeklySeries: [],
      previousMonthAvg: null,
      currentMonthAvg: null,
      improvementDelta: null,
      trend: 'insufficient',
      strengths: [],
      needsAttention: [],
      parentSummary: `No assessment marks have been recorded for ${studentName} yet. Once teachers publish results, subject trends and improvement guidance will appear here automatically.`,
    };
  }

  let totalObt = 0;
  let totalMax = 0;
  const subjectMap = new Map<string, { obtained: number; max: number; count: number }>();
  const monthMap = new Map<string, { pctSum: number; count: number }>();

  for (const m of marks) {
    const safeMax = Math.max(1, Number(m.maxMarks) || 100);
    const safeObt = Math.max(0, Math.min(safeMax, Number(m.obtainedMarks) || 0));
    const pct = (safeObt / safeMax) * 100;
    totalObt += safeObt;
    totalMax += safeMax;

    const sub = subjectMap.get(m.subject) || { obtained: 0, max: 0, count: 0 };
    sub.obtained += safeObt;
    sub.max += safeMax;
    sub.count += 1;
    subjectMap.set(m.subject, sub);

    const monLabel = (m.academicMonth || 'Unspecified').trim();
    const mon = monthMap.get(monLabel) || { pctSum: 0, count: 0 };
    mon.pctSum += pct;
    mon.count += 1;
    monthMap.set(monLabel, mon);
  }

  const overallAverage = Math.round((totalObt / Math.max(1, totalMax)) * 100);

  const subjects: SubjectSummary[] = Array.from(subjectMap.entries())
    .map(([subject, s]) => ({
      subject,
      obtained: s.obtained,
      max: s.max,
      assessments: s.count,
      average: Math.round((s.obtained / Math.max(1, s.max)) * 100),
    }))
    .sort((a, b) => b.average - a.average);

  const monthlySeries: MonthlyPoint[] = Array.from(monthMap.entries())
    .map(([month, m]) => ({
      month,
      average: Math.round(m.pctSum / Math.max(1, m.count)),
      count: m.count,
      sortKey: monthSortKey(month),
    }))
    .sort((a, b) => a.sortKey - b.sortKey);

  const weeklySeries = marks.slice(-8).map((m, idx) => ({
    label: m.weekLabel ? `${m.weekLabel} (${m.subject.slice(0, 4)})` : `T${idx + 1} (${m.subject.slice(0, 4)})`,
    average: Math.round((m.obtainedMarks / Math.max(1, m.maxMarks)) * 100),
    subject: m.subject,
  }));

  let previousMonthAvg: number | null = null;
  let currentMonthAvg: number | null = null;
  let improvementDelta: number | null = null;
  let trend: ProgressTrend = 'consistent';

  if (monthlySeries.length >= 2) {
    previousMonthAvg = monthlySeries[monthlySeries.length - 2].average;
    currentMonthAvg = monthlySeries[monthlySeries.length - 1].average;
    improvementDelta = currentMonthAvg - previousMonthAvg;
    if (improvementDelta >= 4) trend = 'improving';
    else if (improvementDelta <= -4) trend = 'declining';
    else trend = 'consistent';
  } else if (monthlySeries.length === 1) {
    currentMonthAvg = monthlySeries[0].average;
    trend = 'consistent';
  }

  const strengths = subjects.filter((s) => s.average >= 75).slice(0, 3);
  const needsAttention = subjects.filter((s) => s.average < 70).reverse().slice(0, 3);

  const trendPhrase =
    trend === 'improving'
      ? `improving (+${improvementDelta}% vs. previous month)`
      : trend === 'declining'
        ? `declining (${improvementDelta}% vs. previous month)`
        : 'consistent across recorded assessments';

  const strongText = strengths.length > 0 ? `Strongest area: ${strengths.map((s) => `${s.subject} (${s.average}%)`).join(', ')}.` : '';
  const weakText =
    needsAttention.length > 0
      ? `Needs extra revision in: ${needsAttention.map((s) => `${s.subject} (${s.average}%)`).join(', ')}.`
      : 'No subject is currently below the 70% attention threshold.';
  const attText =
    attendancePct !== null ? `Attendance stands at ${attendancePct}% across ${attendanceBreakdown.total} recorded school days.` : '';

  return {
    overallAverage,
    attendancePct,
    attendanceBreakdown,
    subjects,
    monthlySeries,
    weeklySeries,
    previousMonthAvg,
    currentMonthAvg,
    improvementDelta,
    trend,
    strengths,
    needsAttention,
    parentSummary: `${studentName}'s recorded average is ${overallAverage}%, showing a ${trendPhrase} trend. ${strongText} ${weakText} ${attText}`.trim(),
  };
}
