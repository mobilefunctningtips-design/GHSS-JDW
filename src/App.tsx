import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  CalendarRange,
  ClipboardCheck,
  FileSpreadsheet,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  Users,
  X,
  Briefcase,
  PartyPopper,
} from 'lucide-react';
import { auth, googleProvider, testConnection } from './lib/firebase';
import {
  createExamRecord,
  createGenericDoc,
  createStudentRecord,
  ensureUserProfile,
  loadAllUsersForAdmin,
  loadPortalDataset,
  markAttendanceRecord,
  markNotificationRead,
  promoteStudentRecord,
  removeDocument,
  saveMarkRecord,
  seedSampleDatasetToFirestore,
  updateGenericDoc,
  updateSchoolSettings,
  updateUserPreferences,
  updateUserRoleByAdmin,
} from './lib/dbService';
import { buildDemoDataset, buildEmptyDataset } from './lib/demoData';
import { NAV_LABELS, ROLE_LABELS, UI_TEXT } from './lib/i18n';
import type {
  AnnouncementRecord,
  AttendanceRecord,
  EventRecord,
  ExamRecord,
  HolidayRecord,
  HomeworkRecord,
  Language,
  LibraryBookRecord,
  MarkRecord,
  MeetingRecord,
  PortalModule,
  SchoolDataset,
  SchoolSettings,
  StaffRecord,
  StudentRecord,
  ThemeMode,
  TimetableSlotRecord,
  UserProfile,
  UserRole,
} from './lib/types';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SchoolLogo } from './components/SchoolLogo';
import { LandingPage } from './components/LandingPage';
import { AssistantDrawer } from './components/AssistantDrawer';
import { DashboardView } from './components/views/DashboardView';
import { StudentsView } from './components/views/StudentsView';
import { AnalyticsView } from './components/views/AnalyticsView';
import { AttendanceView } from './components/views/AttendanceView';
import { ExamsView } from './components/views/ExamsView';
import { MeetingsView } from './components/views/MeetingsView';
import { HomeworkView } from './components/views/HomeworkView';
import { StaffView } from './components/views/StaffView';
import {
  AnnouncementsView,
  EventsView,
  HolidaysView,
  NotificationsView,
} from './components/views/CampusFeedViews';
import { OperationsView, SettingsView } from './components/views/OperationsSettingsViews';

const NAV_ITEMS: { id: PortalModule; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', icon: LayoutDashboard },
  { id: 'students', icon: GraduationCap },
  { id: 'analytics', icon: BarChart3 },
  { id: 'attendance', icon: ClipboardCheck },
  { id: 'meetings', icon: Users },
  { id: 'exams', icon: FileSpreadsheet },
  { id: 'homework', icon: BookOpen },
  { id: 'staff', icon: Briefcase },
  { id: 'announcements', icon: Megaphone },
  { id: 'holidays', icon: CalendarDays },
  { id: 'events', icon: PartyPopper },
  { id: 'notifications', icon: Bell },
  { id: 'operations', icon: CalendarRange },
  { id: 'settings', icon: Settings },
];

const DEMO_USER: UserProfile = {
  uid: 'demo_admin',
  displayName: 'Prof. Muhammad Aslam (Demo)',
  role: 'admin',
  preferredLang: 'en',
  theme: 'light',
  email: 'demo@ghbsjdw.edu.pk',
};

function PortalApp() {
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [mode, setMode] = useState<'none' | 'demo' | 'live'>('none');
  const [previewRole, setPreviewRole] = useState<UserRole | null>(null);

  const [lang, setLang] = useState<Language>('en');
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [activeModule, setActiveModule] = useState<PortalModule>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const [dataset, setDataset] = useState<SchoolDataset>(buildEmptyDataset());
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);

  // Sync HTML dir & dark mode class
  useEffect(() => {
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  // Startup connection check & Auth listener
  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setAuthReady(true);
        setUser((prev) => (prev?.uid === 'demo_admin' ? prev : null));
        return;
      }
      try {
        setDataLoading(true);
        const profile = await ensureUserProfile(
          fbUser.uid,
          fbUser.displayName || 'Portal User',
          fbUser.email || '',
          fbUser.photoURL || undefined
        );
        setUser(profile);
        setMode('live');
        setPreviewRole(null);
        setLang(profile.preferredLang);
        setTheme(profile.theme);
        const loaded = await loadPortalDataset(profile);
        setDataset(loaded);
        if (profile.role === 'admin') {
          const users = await loadAllUsersForAdmin();
          setAllUsers(users);
        }
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : 'Unable to load school portal profile.');
      } finally {
        setDataLoading(false);
        setAuthReady(true);
      }
    });
    return unsub;
  }, []);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  }

  async function refreshLive() {
    if (mode !== 'live' || !user) return;
    setDataLoading(true);
    try {
      const loaded = await loadPortalDataset(user);
      setDataset(loaded);
      if (user.role === 'admin') {
        const users = await loadAllUsersForAdmin();
        setAllUsers(users);
      }
    } finally {
      setDataLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Google sign-in was cancelled or blocked. Please allow popups and try again.'
      );
    } finally {
      setAuthLoading(false);
    }
  }

  function handleEnterDemo() {
    setUser(DEMO_USER);
    setMode('demo');
    setPreviewRole('admin');
    setDataset(buildDemoDataset());
    setActiveModule('dashboard');
  }

  async function handleSignOutOrExit() {
    if (mode === 'live') {
      await signOut(auth);
    }
    setUser(null);
    setMode('none');
    setPreviewRole(null);
    setDataset(buildEmptyDataset());
    setAllUsers([]);
  }

  function handleToggleLang() {
    const next: Language = lang === 'en' ? 'ur' : 'en';
    setLang(next);
    if (mode === 'live' && user) {
      void updateUserPreferences(user.uid, { preferredLang: next });
    }
  }

  function handleToggleTheme() {
    const next: ThemeMode = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    if (mode === 'live' && user) {
      void updateUserPreferences(user.uid, { theme: next });
    }
  }

  const effectiveRole: UserRole = previewRole || user?.role || 'parent';

  // Enforce student-level visibility for parent/student perspectives
  const visibleStudents = useMemo(() => {
    if (effectiveRole === 'parent' || effectiveRole === 'student') {
      return dataset.students.filter((s) =>
        mode === 'demo' ? s.parentUid === 'demo_parent_1' : s.parentUid === user?.uid
      );
    }
    return dataset.students;
  }, [dataset.students, effectiveRole, mode, user?.uid]);

  const allowedStudentIds = useMemo(
    () => new Set(visibleStudents.map((s) => s.id)),
    [visibleStudents]
  );

  const visibleAttendance = useMemo(
    () =>
      effectiveRole === 'parent' || effectiveRole === 'student'
        ? dataset.attendance.filter((a) => allowedStudentIds.has(a.studentId))
        : dataset.attendance,
    [dataset.attendance, effectiveRole, allowedStudentIds]
  );

  const visibleMarks = useMemo(
    () =>
      effectiveRole === 'parent' || effectiveRole === 'student'
        ? dataset.marks.filter((m) => allowedStudentIds.has(m.studentId))
        : dataset.marks,
    [dataset.marks, effectiveRole, allowedStudentIds]
  );

  const visibleMeetings = useMemo(
    () =>
      effectiveRole === 'parent' || effectiveRole === 'student'
        ? dataset.meetings.filter((m) => allowedStudentIds.has(m.studentId))
        : dataset.meetings,
    [dataset.meetings, effectiveRole, allowedStudentIds]
  );

  // Global search matches across authorized records
  const searchResults = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (!q) return [];
    const hits: { label: string; sub: string; target: PortalModule }[] = [];
    visibleStudents.forEach((s) => {
      if (s.fullName.toLowerCase().includes(q) || s.admissionNo.toLowerCase().includes(q)) {
        hits.push({ label: s.fullName, sub: `Student · ${s.className}`, target: 'students' });
      }
    });
    dataset.staff.forEach((st) => {
      if (st.fullName.toLowerCase().includes(q) || (st.subject || '').toLowerCase().includes(q)) {
        hits.push({ label: st.fullName, sub: `Staff · ${st.designation}`, target: 'staff' });
      }
    });
    dataset.announcements.forEach((a) => {
      if (a.title.toLowerCase().includes(q)) {
        hits.push({ label: a.title, sub: `Notice · ${a.date}`, target: 'announcements' });
      }
    });
    dataset.holidays.forEach((h) => {
      if (h.title.toLowerCase().includes(q)) {
        hits.push({ label: h.title, sub: `Holiday · ${h.startDate}`, target: 'holidays' });
      }
    });
    return hits.slice(0, 6);
  }, [globalQuery, visibleStudents, dataset.staff, dataset.announcements, dataset.holidays]);

  // Action handlers (Dual Live Firestore + Demo State)
  async function handleAddStudent(input: Omit<StudentRecord, 'id' | 'createdBy'>) {
    if (!user) return;
    if (mode === 'live') {
      await createStudentRecord(user.uid, input);
      await refreshLive();
    } else {
      setDataset((d) => ({
        ...d,
        students: [{ ...input, id: `stu_${Date.now()}`, createdBy: user.uid }, ...d.students],
      }));
    }
    notify('Student record saved.');
  }

  async function handlePromoteStudent(id: string, nextClass: string, section: string, oldClass: string) {
    if (!user) return;
    if (mode === 'live') {
      await promoteStudentRecord(id, nextClass, section, user.uid, oldClass);
      await refreshLive();
    } else {
      setDataset((d) => ({
        ...d,
        students: d.students.map((s) => (s.id === id ? { ...s, className: nextClass, section } : s)),
      }));
    }
    notify(`Promoted to ${nextClass}.`);
  }

  async function handleDeleteStudent(id: string) {
    if (mode === 'live') {
      await removeDocument('students', id);
      await refreshLive();
    } else {
      setDataset((d) => ({ ...d, students: d.students.filter((s) => s.id !== id) }));
    }
    notify('Student record removed.');
  }

  async function handleMarkAttendance(input: Omit<AttendanceRecord, 'id' | 'markedBy'>) {
    if (!user) return;
    if (mode === 'live') {
      await markAttendanceRecord(user.uid, input);
      await refreshLive();
    } else {
      const id = `att_${input.studentId}_${input.date}`;
      setDataset((d) => {
        const rest = d.attendance.filter((a) => !(a.studentId === input.studentId && a.date === input.date));
        const nextNotif =
          input.status === 'absent'
            ? [
                {
                  id: `ntf_${Date.now()}`,
                  recipientUid: input.parentUid || 'demo_parent_1',
                  title: 'Absence Alert',
                  message: `${input.studentName} was marked absent on ${input.date}.`,
                  type: 'absence' as const,
                  read: false,
                  createdBy: user.uid,
                  createdAtLabel: 'Just now',
                },
                ...d.notifications,
              ]
            : d.notifications;
        return {
          ...d,
          attendance: [{ ...input, id, markedBy: user.uid }, ...rest],
          notifications: nextNotif,
        };
      });
    }
    notify(`Marked ${input.studentName} as ${input.status}.`);
  }

  async function handleCreateExam(input: Omit<ExamRecord, 'id' | 'createdBy'>) {
    if (!user) return;
    if (mode === 'live') {
      await createExamRecord(user.uid, input);
      await refreshLive();
    } else {
      setDataset((d) => ({ ...d, exams: [{ ...input, id: `exm_${Date.now()}`, createdBy: user.uid }, ...d.exams] }));
    }
    notify('Examination scheduled.');
  }

  async function handleSaveMark(input: Omit<MarkRecord, 'id' | 'enteredBy'>) {
    if (!user) return;
    if (mode === 'live') {
      await saveMarkRecord(user.uid, input);
      await refreshLive();
    } else {
      setDataset((d) => ({ ...d, marks: [{ ...input, id: `mrk_${Date.now()}`, enteredBy: user.uid }, ...d.marks] }));
    }
    notify('Assessment mark recorded.');
  }

  async function handleCreateMeeting(input: Omit<MeetingRecord, 'id' | 'requestedBy'>) {
    if (!user) return;
    if (mode === 'live') {
      await createGenericDoc('meetings', 'mtg', { ...input, requestedBy: user.uid });
      await refreshLive();
    } else {
      setDataset((d) => ({
        ...d,
        meetings: [{ ...input, id: `mtg_${Date.now()}`, requestedBy: user.uid }, ...d.meetings],
      }));
    }
    notify('Meeting saved.');
  }

  async function handleUpdateMeeting(id: string, patch: Partial<MeetingRecord>) {
    if (mode === 'live') {
      await updateGenericDoc('meetings', id, patch as Record<string, unknown>);
      await refreshLive();
    } else {
      setDataset((d) => ({
        ...d,
        meetings: d.meetings.map((m) => (m.id === id ? { ...m, ...patch } : m)),
      }));
    }
    notify('Meeting updated.');
  }

  async function handleAddHomework(input: Omit<HomeworkRecord, 'id' | 'createdBy'>) {
    if (!user) return;
    if (mode === 'live') {
      await createGenericDoc('homework', 'hw', { ...input, createdBy: user.uid });
      await refreshLive();
    } else {
      setDataset((d) => ({
        ...d,
        homework: [{ ...input, id: `hw_${Date.now()}`, createdBy: user.uid }, ...d.homework],
      }));
    }
    notify('Homework published.');
  }

  async function handleAddStaff(input: Omit<StaffRecord, 'id'>) {
    if (mode === 'live') {
      const { phone, email, address, ...clean } = input;
      void phone; void email; void address;
      await createGenericDoc('staff', 'stf', clean as Record<string, unknown>);
      await refreshLive();
    } else {
      setDataset((d) => ({ ...d, staff: [{ ...input, id: `stf_${Date.now()}` }, ...d.staff] }));
    }
    notify('Staff member added.');
  }

  async function handleDeleteStaff(id: string) {
    if (mode === 'live') {
      await removeDocument('staff', id);
      await refreshLive();
    } else {
      setDataset((d) => ({ ...d, staff: d.staff.filter((s) => s.id !== id) }));
    }
    notify('Staff member removed.');
  }

  async function handleAddAnnouncement(input: Omit<AnnouncementRecord, 'id' | 'createdBy'>) {
    if (!user) return;
    if (mode === 'live') {
      await createGenericDoc('announcements', 'ann', { ...input, createdBy: user.uid });
      await refreshLive();
    } else {
      setDataset((d) => ({
        ...d,
        announcements: [{ ...input, id: `ann_${Date.now()}`, createdBy: user.uid }, ...d.announcements],
      }));
    }
    notify('Announcement published.');
  }

  async function handleDeleteDoc(col: string, id: string) {
    if (mode === 'live') {
      await removeDocument(col, id);
      await refreshLive();
    } else {
      setDataset((d) => ({
        ...d,
        announcements: col === 'announcements' ? d.announcements.filter((x) => x.id !== id) : d.announcements,
        holidays: col === 'holidays' ? d.holidays.filter((x) => x.id !== id) : d.holidays,
      }));
    }
    notify('Record deleted.');
  }

  async function handleAddHoliday(input: Omit<HolidayRecord, 'id' | 'createdBy'>) {
    if (!user) return;
    if (mode === 'live') {
      await createGenericDoc('holidays', 'hol', { ...input, createdBy: user.uid });
      await refreshLive();
    } else {
      setDataset((d) => ({
        ...d,
        holidays: [{ ...input, id: `hol_${Date.now()}`, createdBy: user.uid }, ...d.holidays],
      }));
    }
    notify('Holiday added to official calendar.');
  }

  async function handleAddEvent(input: Omit<EventRecord, 'id' | 'createdBy'>) {
    if (!user) return;
    if (mode === 'live') {
      await createGenericDoc('events', 'evt', { ...input, createdBy: user.uid });
      await refreshLive();
    } else {
      setDataset((d) => ({
        ...d,
        events: [{ ...input, id: `evt_${Date.now()}`, createdBy: user.uid }, ...d.events],
      }));
    }
    notify('Event published.');
  }

  async function handleMarkRead(id: string) {
    if (mode === 'live') {
      await markNotificationRead(id);
      await refreshLive();
    } else {
      setDataset((d) => ({
        ...d,
        notifications: d.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
      }));
    }
  }

  async function handleAddBook(input: Omit<LibraryBookRecord, 'id'>) {
    if (mode === 'live') {
      await createGenericDoc('library', 'lib', input as Record<string, unknown>);
      await refreshLive();
    } else {
      setDataset((d) => ({ ...d, library: [{ ...input, id: `lib_${Date.now()}` }, ...d.library] }));
    }
    notify('Book added to library.');
  }

  async function handleAddSlot(input: Omit<TimetableSlotRecord, 'id'>) {
    if (mode === 'live') {
      await createGenericDoc('timetables', 'tt', input as Record<string, unknown>);
      await refreshLive();
    } else {
      setDataset((d) => ({ ...d, timetables: [{ ...input, id: `tt_${Date.now()}` }, ...d.timetables] }));
    }
    notify('Timetable slot added.');
  }

  async function handleSaveSettings(s: SchoolSettings) {
    if (!user) return;
    if (mode === 'live') {
      await updateSchoolSettings(user.uid, s);
      await refreshLive();
    } else {
      setDataset((d) => ({ ...d, settings: s }));
    }
    notify('Settings updated.');
  }

  async function handleUpdateUserRole(uid: string, role: UserRole) {
    await updateUserRoleByAdmin(uid, role);
    await refreshLive();
    notify('User role updated.');
  }

  async function handleSeedDemo() {
    if (mode !== 'live' || !user) return;
    setSeeding(true);
    try {
      await seedSampleDatasetToFirestore(user.uid);
      await refreshLive();
      notify('Sample school dataset loaded into Firestore.');
    } finally {
      setSeeding(false);
    }
  }

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F6F8FB] dark:bg-[#081221]">
        <div className="text-sm text-slate-600 dark:text-slate-300">Loading GHBS Smart School Portal...</div>
      </div>
    );
  }

  if (mode === 'none' || !user) {
    return (
      <LandingPage
        lang={lang}
        theme={theme}
        authLoading={authLoading}
        authError={authError}
        onToggleLang={handleToggleLang}
        onToggleTheme={handleToggleTheme}
        onGoogleSignIn={() => void handleGoogleSignIn()}
        onEnterDemo={handleEnterDemo}
      />
    );
  }

  const t = UI_TEXT[lang];
  const unreadCount = dataset.notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen flex bg-[#F6F8FB] dark:bg-[#081221] text-[#0B1F3A] dark:text-slate-100">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`no-print fixed lg:sticky top-0 inset-y-0 start-0 z-50 w-64 h-screen bg-[#0B1F3A] text-white flex flex-col shrink-0 transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : lang === 'ur' ? 'translate-x-full lg:translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-2.5 min-w-0">
            <SchoolLogo size={34} />
            <div className="min-w-0">
              <p className="text-xs font-bold truncate text-white">GHBS Portal</p>
              <p className="text-[11px] text-[#DFB74E] truncate">Jamal Din Wali</p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeModule === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveModule(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#C89B2B]/20 text-[#DFB74E] font-semibold'
                    : 'text-slate-300 hover:bg-white/8 hover:text-white font-medium'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{NAV_LABELS[lang][item.id]}</span>
                </span>
                {item.id === 'notifications' && unreadCount > 0 && (
                  <span className="text-[11px] font-mono text-[#DFB74E]">{unreadCount}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-2">
          <div className="px-2">
            <p className="text-xs font-semibold truncate">{user.displayName}</p>
            <p className="text-[11px] text-slate-400 truncate">
              {ROLE_LABELS[lang][effectiveRole]}
            </p>
          </div>
          <button
            onClick={() => void handleSignOutOrExit()}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-slate-300 hover:text-white hover:bg-white/8 rounded-lg cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{mode === 'demo' ? t.exitDemo : t.signOut}</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top bar */}
        <header className="no-print sticky top-0 z-30 h-16 bg-white dark:bg-[#0F1E36] border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="relative flex-1 max-w-md hidden sm:block">
              <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
              <input
                value={globalQuery}
                onChange={(e) => setGlobalQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full ps-9 pe-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#081221]"
              />
              {searchResults.length > 0 && (
                <div className="absolute top-full mt-1 inset-x-0 bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg overflow-hidden z-50">
                  {searchResults.map((hit, idx) => (
                    <button
                      key={`${hit.label}_${idx}`}
                      onClick={() => {
                        setActiveModule(hit.target);
                        setGlobalQuery('');
                      }}
                      className="w-full text-start px-3.5 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 flex justify-between text-xs cursor-pointer"
                    >
                      <span className="font-medium text-[#0B1F3A] dark:text-white">{hit.label}</span>
                      <span className="text-slate-500">{hit.sub}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleToggleLang}
              className="px-2.5 py-1.5 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              {lang === 'en' ? 'اردو' : 'EN'}
            </button>
            <button
              onClick={handleToggleTheme}
              aria-label="Toggle theme"
              className="p-2 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setActiveModule('notifications')}
              aria-label="Notifications"
              className="p-2 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer relative"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -end-1 text-[10px] font-mono bg-[#C89B2B] text-[#0B1F3A] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Demo Mode Notice Banner */}
        {mode === 'demo' && (
          <div className="no-print bg-[#FAF3DE] dark:bg-[#2A2210] border-b border-[#C89B2B]/40 px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B4F08] dark:text-[#F0D385]">
            <span>{t.demoBanner}</span>
            <button
              onClick={() => void handleGoogleSignIn()}
              className="font-semibold underline underline-offset-4 cursor-pointer"
            >
              {t.signInGoogle}
            </button>
          </div>
        )}

        {/* Toast */}
        {toast && (
          <div className="no-print fixed top-20 end-6 z-50 bg-[#0B1F3A] text-white px-4 py-2.5 rounded-lg shadow-lg text-xs border border-[#C89B2B]/40">
            {toast}
          </div>
        )}

        {/* Viewport */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
          {dataLoading ? (
            <div className="py-16 text-center text-sm text-slate-500">Loading authorized records...</div>
          ) : (
            <>
              {activeModule === 'dashboard' && (
                <DashboardView
                  lang={lang}
                  effectiveRole={effectiveRole}
                  dataset={dataset}
                  visibleStudents={visibleStudents}
                  onNavigate={setActiveModule}
                  onSeedDemo={mode === 'live' ? () => void handleSeedDemo() : undefined}
                  seeding={seeding}
                  mode={mode}
                />
              )}
              {activeModule === 'students' && (
                <StudentsView
                  lang={lang}
                  effectiveRole={effectiveRole}
                  schoolName={dataset.settings.schoolName}
                  students={visibleStudents}
                  onAddStudent={handleAddStudent}
                  onPromoteStudent={handlePromoteStudent}
                  onDeleteStudent={handleDeleteStudent}
                />
              )}
              {activeModule === 'analytics' && (
                <AnalyticsView
                  lang={lang}
                  schoolName={dataset.settings.schoolName}
                  students={visibleStudents}
                  marks={visibleMarks}
                  attendance={visibleAttendance}
                />
              )}
              {activeModule === 'attendance' && (
                <AttendanceView
                  lang={lang}
                  effectiveRole={effectiveRole}
                  schoolName={dataset.settings.schoolName}
                  students={visibleStudents}
                  attendance={visibleAttendance}
                  onMarkAttendance={handleMarkAttendance}
                />
              )}
              {activeModule === 'exams' && (
                <ExamsView
                  lang={lang}
                  effectiveRole={effectiveRole}
                  schoolName={dataset.settings.schoolName}
                  students={visibleStudents}
                  exams={dataset.exams}
                  marks={visibleMarks}
                  onCreateExam={handleCreateExam}
                  onSaveMark={handleSaveMark}
                />
              )}
              {activeModule === 'meetings' && (
                <MeetingsView
                  lang={lang}
                  effectiveRole={effectiveRole}
                  students={visibleStudents}
                  staff={dataset.staff}
                  meetings={visibleMeetings}
                  onCreateMeeting={handleCreateMeeting}
                  onUpdateMeeting={handleUpdateMeeting}
                />
              )}
              {activeModule === 'homework' && (
                <HomeworkView
                  lang={lang}
                  effectiveRole={effectiveRole}
                  userName={user.displayName}
                  homework={dataset.homework}
                  onAddHomework={handleAddHomework}
                />
              )}
              {activeModule === 'staff' && (
                <StaffView
                  lang={lang}
                  effectiveRole={effectiveRole}
                  staff={dataset.staff}
                  onAddStaff={handleAddStaff}
                  onDeleteStaff={handleDeleteStaff}
                />
              )}
              {activeModule === 'announcements' && (
                <AnnouncementsView
                  lang={lang}
                  effectiveRole={effectiveRole}
                  announcements={dataset.announcements}
                  onAdd={handleAddAnnouncement}
                  onDelete={(id) => handleDeleteDoc('announcements', id)}
                />
              )}
              {activeModule === 'holidays' && (
                <HolidaysView
                  lang={lang}
                  effectiveRole={effectiveRole}
                  holidays={dataset.holidays}
                  onAdd={handleAddHoliday}
                  onDelete={(id) => handleDeleteDoc('holidays', id)}
                />
              )}
              {activeModule === 'events' && (
                <EventsView
                  lang={lang}
                  effectiveRole={effectiveRole}
                  events={dataset.events}
                  onAdd={handleAddEvent}
                />
              )}
              {activeModule === 'notifications' && (
                <NotificationsView
                  lang={lang}
                  notifications={dataset.notifications}
                  onMarkRead={handleMarkRead}
                />
              )}
              {activeModule === 'operations' && (
                <OperationsView
                  lang={lang}
                  effectiveRole={effectiveRole}
                  dataset={dataset}
                  onAddBook={handleAddBook}
                  onAddSlot={handleAddSlot}
                />
              )}
              {activeModule === 'settings' && (
                <SettingsView
                  lang={lang}
                  theme={theme}
                  mode={mode}
                  user={user}
                  effectiveRole={effectiveRole}
                  dataset={dataset}
                  allUsers={allUsers}
                  onToggleLang={handleToggleLang}
                  onToggleTheme={handleToggleTheme}
                  onPreviewRole={setPreviewRole}
                  onSaveSettings={handleSaveSettings}
                  onUpdateUserRole={handleUpdateUserRole}
                  onSeedDemo={mode === 'live' ? () => void handleSeedDemo() : undefined}
                  seeding={seeding}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Floating School Smart Assistant */}
      <AssistantDrawer
        open={assistantOpen}
        onToggle={() => setAssistantOpen((v) => !v)}
        lang={lang}
        mode={mode}
        user={user}
        effectiveRole={effectiveRole}
        dataset={dataset}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PortalApp />
    </ErrorBoundary>
  );
}
