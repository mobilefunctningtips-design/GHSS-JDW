import { useState } from 'react';
import { Plus, Download } from 'lucide-react';
import {
  CLASS_LIST,
  SUBJECT_LIST,
  type ExamRecord,
  type Language,
  type MarkRecord,
  type StudentRecord,
  type UserRole,
} from '../../lib/types';
import { exportStudentReportCardPdf } from '../../lib/exports';

interface ExamsViewProps {
  lang: Language;
  effectiveRole: UserRole;
  schoolName: string;
  students: StudentRecord[];
  exams: ExamRecord[];
  marks: MarkRecord[];
  onCreateExam: (input: Omit<ExamRecord, 'id' | 'createdBy'>) => Promise<void>;
  onSaveMark: (input: Omit<MarkRecord, 'id' | 'enteredBy'>) => Promise<void>;
}

export function ExamsView({
  lang,
  effectiveRole,
  schoolName,
  students,
  exams,
  marks,
  onCreateExam,
  onSaveMark,
}: ExamsViewProps) {
  const canEdit = effectiveRole === 'admin' || effectiveRole === 'teacher';
  const [showExamForm, setShowExamForm] = useState(false);
  const [showMarkForm, setShowMarkForm] = useState(false);

  const [examForm, setExamForm] = useState({
    title: '',
    type: 'monthly' as ExamRecord['type'],
    className: 'Grade 10',
    section: 'A',
    subject: 'Mathematics',
    examDate: new Date().toISOString().slice(0, 10),
    academicMonth: 'Dec 2026',
    maxMarks: 100,
  });

  const [markForm, setMarkForm] = useState({
    examId: exams[0]?.id || '',
    studentId: students[0]?.id || '',
    obtainedMarks: '',
    weekLabel: 'Week 2',
    teacherRemarks: '',
  });

  async function submitExam(e: React.FormEvent) {
    e.preventDefault();
    if (!examForm.title.trim()) return;
    await onCreateExam({ ...examForm, maxMarks: Number(examForm.maxMarks) || 100 });
    setShowExamForm(false);
    setExamForm({ ...examForm, title: '' });
  }

  async function submitMark(e: React.FormEvent) {
    e.preventDefault();
    const exam = exams.find((x) => x.id === markForm.examId) || exams[0];
    const student = students.find((s) => s.id === markForm.studentId) || students[0];
    if (!exam || !student) return;
    await onSaveMark({
      examId: exam.id,
      examTitle: exam.title,
      studentId: student.id,
      studentName: student.fullName,
      className: student.className,
      section: student.section,
      subject: exam.subject,
      academicMonth: exam.academicMonth || 'Dec 2026',
      weekLabel: markForm.weekLabel,
      obtainedMarks: Number(markForm.obtainedMarks) || 0,
      maxMarks: exam.maxMarks,
      teacherRemarks: markForm.teacherRemarks,
      parentUid: student.parentUid,
    });
    setShowMarkForm(false);
    setMarkForm({ ...markForm, obtainedMarks: '', teacherRemarks: '' });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display-heritage text-2xl sm:text-3xl font-bold text-[#0B1F3A] dark:text-white">
            {lang === 'ur' ? 'امتحانات، نمبرز اور رپورٹس' : 'Examinations & Report Cards'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Class tests, monthly assessments, midterms, finals & downloadable PDF report cards
          </p>
        </div>
        {canEdit && (
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setShowExamForm((v) => !v)} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer">
              <Plus className="w-3.5 h-3.5" /> Schedule Exam
            </button>
            <button onClick={() => setShowMarkForm((v) => !v)} className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] dark:bg-[#C89B2B] dark:text-[#0B1F3A] rounded-lg cursor-pointer">
              <Plus className="w-3.5 h-3.5" /> Enter Marks
            </button>
          </div>
        )}
      </div>

      {showExamForm && canEdit && (
        <form onSubmit={submitExam} className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input required placeholder="Assessment Title" value={examForm.title} onChange={(e) => setExamForm({ ...examForm, title: e.target.value })} className="sm:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
          <select value={examForm.type} onChange={(e) => setExamForm({ ...examForm, type: e.target.value as ExamRecord['type'] })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1E36]">
            <option value="class_test">Class Test</option>
            <option value="monthly">Monthly Assessment</option>
            <option value="midterm">Midterm Exam</option>
            <option value="final">Final-Term Exam</option>
          </select>
          <select value={examForm.className} onChange={(e) => setExamForm({ ...examForm, className: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1E36]">
            {CLASS_LIST.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={examForm.subject} onChange={(e) => setExamForm({ ...examForm, subject: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1E36]">
            {SUBJECT_LIST.map((sub) => <option key={sub} value={sub}>{sub}</option>)}
          </select>
          <input type="date" value={examForm.examDate} onChange={(e) => setExamForm({ ...examForm, examDate: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
          <input placeholder="Month (e.g. Dec 2026)" value={examForm.academicMonth} onChange={(e) => setExamForm({ ...examForm, academicMonth: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
          <input type="number" min={1} max={1200} placeholder="Max Marks" value={examForm.maxMarks} onChange={(e) => setExamForm({ ...examForm, maxMarks: Number(e.target.value) })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
          <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] dark:bg-[#C89B2B] dark:text-[#0B1F3A] rounded-lg cursor-pointer">Save Exam</button>
        </form>
      )}

      {showMarkForm && canEdit && (
        <form onSubmit={submitMark} className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <select value={markForm.examId || exams[0]?.id || ''} onChange={(e) => setMarkForm({ ...markForm, examId: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1E36]">
            {exams.map((ex) => <option key={ex.id} value={ex.id}>{ex.title} ({ex.subject}, /{ex.maxMarks})</option>)}
          </select>
          <select value={markForm.studentId || students[0]?.id || ''} onChange={(e) => setMarkForm({ ...markForm, studentId: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1E36]">
            {students.map((s) => <option key={s.id} value={s.id}>{s.fullName} ({s.className})</option>)}
          </select>
          <input required type="number" min={0} placeholder="Obtained Marks" value={markForm.obtainedMarks} onChange={(e) => setMarkForm({ ...markForm, obtainedMarks: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
          <input placeholder="Week Label (e.g. Week 2)" value={markForm.weekLabel} onChange={(e) => setMarkForm({ ...markForm, weekLabel: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
          <input placeholder="Teacher Remarks" value={markForm.teacherRemarks} onChange={(e) => setMarkForm({ ...markForm, teacherRemarks: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
          <button type="submit" disabled={exams.length === 0 || students.length === 0} className="px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] dark:bg-[#C89B2B] dark:text-[#0B1F3A] rounded-lg cursor-pointer disabled:opacity-50">Save Mark</button>
        </form>
      )}

      {/* Exam Schedule */}
      <div className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-sm font-semibold text-[#0B1F3A] dark:text-white">Examination & Assessment Schedule</h2>
        </div>
        <table className="w-full text-sm">
          <thead className="border-b border-slate-100 dark:border-slate-800 text-xs text-slate-500">
            <tr>
              <th className="py-2.5 px-4 text-start font-medium">Title</th>
              <th className="py-2.5 px-4 text-start font-medium">Type</th>
              <th className="py-2.5 px-4 text-start font-medium">Class</th>
              <th className="py-2.5 px-4 text-start font-medium">Subject</th>
              <th className="py-2.5 px-4 text-start font-medium">Date</th>
              <th className="py-2.5 px-4 text-end font-medium">Max Marks</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {exams.map((ex) => (
              <tr key={ex.id}>
                <td className="py-2.5 px-4 font-medium text-[#0B1F3A] dark:text-white">{ex.title}</td>
                <td className="py-2.5 px-4 capitalize text-slate-600 dark:text-slate-300">{ex.type.replace('_', ' ')}</td>
                <td className="py-2.5 px-4">{ex.className}</td>
                <td className="py-2.5 px-4">{ex.subject}</td>
                <td className="py-2.5 px-4 font-mono tabular-nums text-xs">{ex.examDate}</td>
                <td className="py-2.5 px-4 font-mono tabular-nums text-end">{ex.maxMarks}</td>
              </tr>
            ))}
            {exams.length === 0 && (
              <tr><td colSpan={6} className="py-8 text-center text-slate-500">No examinations scheduled yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Results & Marks */}
      <div className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-sm font-semibold text-[#0B1F3A] dark:text-white">Recorded Subject Marks</h2>
        </div>
        <table className="w-full text-sm">
          <thead className="border-b border-slate-100 dark:border-slate-800 text-xs text-slate-500">
            <tr>
              <th className="py-2.5 px-4 text-start font-medium">Student</th>
              <th className="py-2.5 px-4 text-start font-medium">Subject</th>
              <th className="py-2.5 px-4 text-start font-medium">Assessment</th>
              <th className="py-2.5 px-4 text-end font-medium">Score</th>
              <th className="py-2.5 px-4 text-start font-medium">Remarks</th>
              <th className="py-2.5 px-4 text-end font-medium">Report Card</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {marks.map((m) => {
              const stu = students.find((s) => s.id === m.studentId);
              return (
                <tr key={m.id}>
                  <td className="py-2.5 px-4 font-medium">{m.studentName}</td>
                  <td className="py-2.5 px-4">{m.subject}</td>
                  <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300">{m.examTitle || m.academicMonth}</td>
                  <td className="py-2.5 px-4 text-end font-mono tabular-nums font-semibold">
                    {m.obtainedMarks}/{m.maxMarks} ({Math.round((m.obtainedMarks / Math.max(1, m.maxMarks)) * 100)}%)
                  </td>
                  <td className="py-2.5 px-4 text-xs text-slate-500">{m.teacherRemarks || '—'}</td>
                  <td className="py-2.5 px-4 text-end">
                    {stu && (
                      <button
                        onClick={() =>
                          exportStudentReportCardPdf(
                            schoolName,
                            stu,
                            marks.filter((mk) => mk.studentId === stu.id),
                            null,
                            'See Analytics'
                          )
                        }
                        className="inline-flex items-center gap-1 text-xs underline underline-offset-4 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" /> PDF
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
            {marks.length === 0 && (
              <tr><td colSpan={6} className="py-8 text-center text-slate-500">No marks recorded yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
