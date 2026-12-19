import { useState, useRef, useEffect } from 'react';
import { Bot, Send, X, Loader2 } from 'lucide-react';
import type { ChatMessage, Language, SchoolDataset, UserProfile, UserRole } from '../lib/types';
import { UI_TEXT } from '../lib/i18n';
import { computeStudentAnalytics } from '../lib/analytics';

interface AssistantDrawerProps {
  open: boolean;
  onToggle: () => void;
  lang: Language;
  mode: 'demo' | 'live';
  user: UserProfile;
  effectiveRole: UserRole;
  dataset: SchoolDataset;
}

export function AssistantDrawer({
  open,
  onToggle,
  lang,
  mode,
  user,
  effectiveRole,
  dataset,
}: AssistantDrawerProps) {
  const t = UI_TEXT[lang];
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text:
        lang === 'ur'
          ? 'السلام علیکم! میں اسکول اسمارٹ اسسٹنٹ ہوں۔ آپ مجاز ریکارڈ کے مطابق حاضری، تعلیمی کارکردگی، تعطیلات، اعلانات، اساتذہ اور ملاقاتوں کے بارے میں پوچھ سکتے ہیں۔'
          : 'Assalam-o-Alaikum! I am the School Smart Assistant. Ask me about attendance, academic progress, weak subjects, upcoming parent-teacher meetings, confirmed holidays, notices, or exam schedules within your authorized access.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  // Strictly scope context sent to the server based on logged-in / previewed role
  function buildAuthorizedContext() {
    const isParentOrStudent = effectiveRole === 'parent' || effectiveRole === 'student';
    const visibleStudents = isParentOrStudent
      ? dataset.students.filter((s) =>
          mode === 'demo' ? s.parentUid === 'demo_parent_1' : s.parentUid === user.uid
        )
      : dataset.students;

    const allowedIds = new Set(visibleStudents.map((s) => s.id));
    const visibleAttendance = dataset.attendance.filter((a) => allowedIds.has(a.studentId));
    const visibleMarks = dataset.marks.filter((m) => allowedIds.has(m.studentId));
    const visibleMeetings = isParentOrStudent
      ? dataset.meetings.filter((m) => allowedIds.has(m.studentId))
      : dataset.meetings;

    const studentSummaries = visibleStudents.slice(0, 20).map((s) => {
      const sMarks = visibleMarks.filter((m) => m.studentId === s.id);
      const sAtt = visibleAttendance.filter((a) => a.studentId === s.id);
      const stats = computeStudentAnalytics(sMarks, sAtt, s.fullName);
      return {
        name: s.fullName,
        class: `${s.className} - ${s.section}`,
        rollNo: s.rollNo,
        admissionNo: s.admissionNo,
        status: s.status,
        overallAveragePct: stats.overallAverage,
        attendancePct: stats.attendancePct,
        attendanceBreakdown: stats.attendanceBreakdown,
        trend: stats.trend,
        improvementDeltaPct: stats.improvementDelta,
        strengths: stats.strengths,
        needsAttention: stats.needsAttention,
        monthlySeries: stats.monthlySeries,
        marksDetail: sMarks.map((m) => ({
          subject: m.subject,
          exam: m.examTitle || m.examId,
          month: m.academicMonth,
          obtained: m.obtainedMarks,
          max: m.maxMarks,
          remarks: m.teacherRemarks,
        })),
      };
    });

    return {
      school: dataset.settings.schoolName,
      academicYear: dataset.settings.academicYear,
      role: effectiveRole,
      authorizedStudents: studentSummaries,
      upcomingMeetings: visibleMeetings.slice(0, 15).map((m) => ({
        student: m.studentName,
        teacher: m.teacherName,
        date: m.scheduledDate,
        time: m.scheduledTime,
        purpose: m.purpose,
        status: m.status,
      })),
      confirmedHolidays: dataset.holidays
        .filter((h) => h.confirmed)
        .slice(0, 20)
        .map((h) => ({ title: h.title, titleUr: h.titleUr, startDate: h.startDate, endDate: h.endDate, category: h.category })),
      announcements: dataset.announcements.slice(0, 10).map((a) => ({
        title: a.title,
        category: a.category,
        date: a.date,
        summary: a.body.slice(0, 240),
      })),
      examSchedules: dataset.exams.slice(0, 15).map((e) => ({
        title: e.title,
        type: e.type,
        class: e.className,
        subject: e.subject,
        date: e.examDate,
        maxMarks: e.maxMarks,
      })),
      staffDirectory: dataset.staff.slice(0, 15).map((st) => ({
        name: st.fullName,
        designation: st.designation,
        subject: st.subject,
        qualification: st.qualification,
        assignedClasses: st.assignedClasses,
      })),
      homework: dataset.homework.slice(0, 10).map((h) => ({
        title: h.title,
        subject: h.subject,
        class: h.className,
        dueDate: h.dueDate,
      })),
    };
  }

  async function sendQuestion(textToSend?: string) {
    const q = (textToSend ?? input).trim();
    if (!q || loading) return;
    setInput('');

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      sender: 'user',
      text: q,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q,
          language: lang,
          userRole: effectiveRole,
          userName: user.displayName,
          mode,
          context: buildAuthorizedContext(),
          history: messages.slice(-6).map((m) => ({ sender: m.sender, text: m.text })),
        }),
      });
      const data = (await response.json()) as { answer?: string; error?: string };
      if (!response.ok || !data.answer) {
        throw new Error(data.error || 'Assistant could not answer right now.');
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          sender: 'assistant',
          text: data.answer!,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e_${Date.now()}`,
          sender: 'assistant',
          text: err instanceof Error ? err.message : 'Unable to reach School Smart Assistant right now.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const quickPrompts =
    lang === 'ur'
      ? [
          'حاضری کا خلاصہ دکھائیں',
          'کون سے مضامین میں بہتری درکار ہے؟',
          'آنے والی تعطیلات کون سی ہیں؟',
          'اگلی والدین ملاقات کب ہے؟',
        ]
      : [
          'What is the attendance summary?',
          'Which subjects need improvement?',
          'What are the upcoming confirmed holidays?',
          'When is the next parent-teacher meeting?',
        ];

  return (
    <div className="no-print">
      {/* Floating launcher icon */}
      {!open && (
        <button
          onClick={onToggle}
          aria-label={t.assistantTitle}
          className="fixed bottom-5 end-5 z-40 w-13 h-13 rounded-full bg-[#0B1F3A] text-[#DFB74E] border border-[#C89B2B]/50 shadow-lg hover:bg-[#122B4F] transition-colors flex items-center justify-center cursor-pointer"
        >
          <Bot className="w-6 h-6" />
        </button>
      )}

      {/* Drawer panel */}
      {open && (
        <aside className="fixed bottom-5 end-5 z-50 w-[min(92vw,410px)] h-[min(78vh,600px)] bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl flex flex-col overflow-hidden">
          <div className="bg-[#0B1F3A] text-white px-4 py-3.5 flex items-center justify-between border-b border-[#C89B2B]/40">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-[#C89B2B]/20 text-[#DFB74E] flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate">{t.assistantTitle}</p>
                <p className="text-[11px] text-slate-300 truncate">
                  {mode === 'demo' ? 'Scoped to Demo Sample Data' : 'Scoped to Authorized Live Records'}
                </p>
              </div>
            </div>
            <button
              onClick={onToggle}
              aria-label="Close assistant"
              className="p-1.5 rounded-md hover:bg-white/10 text-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F6F8FB] dark:bg-[#081221]">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] px-3.5 py-2.5 rounded-xl text-sm whitespace-pre-wrap leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-[#0B1F3A] text-white'
                      : 'bg-white dark:bg-[#0F1E36] text-[#0B1F3A] dark:text-slate-100 border border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {m.text}
                </div>
                <span className="text-[10px] text-slate-400 mt-1 px-1">{m.timestamp}</span>
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 py-1">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>{lang === 'ur' ? 'جواب تیار کیا جا رہا ہے...' : 'Checking authorized school records...'}</span>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="px-3 pt-2 pb-1 bg-white dark:bg-[#0F1E36] border-t border-slate-200 dark:border-slate-800 flex gap-1.5 overflow-x-auto">
            {quickPrompts.map((p) => (
              <button
                key={p}
                onClick={() => sendQuestion(p)}
                disabled={loading}
                className="text-[11px] px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                {p}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendQuestion();
            }}
            className="p-3 bg-white dark:bg-[#0F1E36] flex items-center gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.assistantPlaceholder}
              maxLength={1000}
              className="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#081221] text-[#0B1F3A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#C89B2B]/50"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="p-2.5 rounded-lg bg-[#0B1F3A] text-[#DFB74E] hover:bg-[#122B4F] transition-colors cursor-pointer disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </aside>
      )}
    </div>
  );
}
