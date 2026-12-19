import { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Bot,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Moon,
  Sun,
  Users,
} from 'lucide-react';
import { SCHOOL_IMAGES, type Language, type ThemeMode } from '../lib/types';
import { UI_TEXT } from '../lib/i18n';
import { SchoolLogo } from './SchoolLogo';

interface LandingPageProps {
  lang: Language;
  theme: ThemeMode;
  authLoading: boolean;
  authError: string | null;
  onToggleLang: () => void;
  onToggleTheme: () => void;
  onGoogleSignIn: () => void;
  onEnterDemo: () => void;
}

export function LandingPage({
  lang,
  theme,
  authLoading,
  authError,
  onToggleLang,
  onToggleTheme,
  onGoogleSignIn,
  onEnterDemo,
}: LandingPageProps) {
  const t = UI_TEXT[lang];
  const [heroFailed, setHeroFailed] = useState(false);

  const pillars = [
    {
      icon: BarChart3,
      title: lang === 'ur' ? 'تعلیمی کارکردگی اور تجزیہ' : 'Student Progress Analytics',
      desc:
        lang === 'ur'
          ? 'مضمون وار نتائج، ماہانہ گراف اور حاضری بمقابلہ تعلیمی بہتری کا شفاف جائزہ۔'
          : 'Subject-wise averages, month-over-month deltas, and clear Improving / Consistent / Declining indicators.',
    },
    {
      icon: ClipboardCheck,
      title: lang === 'ur' ? 'ڈیجیٹل حاضری اور اطلاعات' : 'Attendance & Absence Alerts',
      desc:
        lang === 'ur'
          ? 'روزانہ کی کلاس وار حاضری، کیلنڈر، رپورٹس اور والدین کے لیے فوری غیر حاضری اطلاع۔'
          : 'Daily roll-call for Present, Absent, Late, and Leave with downloadable PDF & Excel reports.',
    },
    {
      icon: Users,
      title: lang === 'ur' ? 'والدین و اساتذہ رابطہ' : 'Parent-Teacher Connect',
      desc:
        lang === 'ur'
          ? 'ملاقات کا شیڈول، استاد کی آراء، ہوم ورک جمع کرانا اور ہر والد کے لیے صرف اپنے بچے کا ریکارڈ۔'
          : 'Private, student-specific parent access with meeting scheduling, notes, and homework tracking.',
    },
    {
      icon: Bot,
      title: lang === 'ur' ? 'اسکول اسمارٹ اسسٹنٹ' : 'School Smart Assistant',
      desc:
        lang === 'ur'
          ? 'مجاز اسکول ریکارڈ سے حاضری، امتحانات اور تعطیلات کے بارے میں اردو یا انگریزی میں فوری جواب۔'
          : 'Context-aware assistant answering attendance, progress, holiday, and notice queries strictly within your role.',
    },
  ];

  const officialHolidays = [
    { name: lang === 'ur' ? 'یومِ قائدِ اعظم' : 'Quaid-e-Azam Day', date: 'Dec 25' },
    { name: lang === 'ur' ? 'یومِ یکجہتی کشمیر' : 'Kashmir Solidarity Day', date: 'Feb 05' },
    { name: lang === 'ur' ? 'یومِ پاکستان' : 'Pakistan Day', date: 'Mar 23' },
    { name: lang === 'ur' ? 'یومِ آزادی' : 'Independence Day', date: 'Aug 14' },
    { name: lang === 'ur' ? 'یومِ اقبال' : 'Iqbal Day', date: 'Nov 09' },
  ];

  return (
    <div className="min-h-screen bg-[#F6F8FB] dark:bg-[#081221] text-[#0B1F3A] dark:text-slate-100">
      {/* Strict 3-zone top bar */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#0B1F3A]/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a href="#top" className="text-lg font-bold tracking-tight text-[#0B1F3A] dark:text-white whitespace-nowrap shrink-0">
            GHBS Jamal Din Wali
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a href="#modules" className="hover:text-[#0B1F3A] dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              {lang === 'ur' ? 'شعبے' : 'Modules'}
            </a>
            <a href="#portals" className="hover:text-[#0B1F3A] dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              {lang === 'ur' ? 'پورٹلز' : 'Portals'}
            </a>
            <a href="#calendar" className="hover:text-[#0B1F3A] dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              {lang === 'ur' ? 'تعطیلات' : 'Holidays'}
            </a>
            <a href="#campus" className="hover:text-[#0B1F3A] dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              {lang === 'ur' ? 'کیمپس' : 'Campus'}
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={onGoogleSignIn}
              disabled={authLoading}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] dark:bg-[#C89B2B] dark:text-[#0B1F3A] rounded-lg hover:bg-[#122B4F] dark:hover:bg-[#DFB74E] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              {authLoading ? 'Signing in...' : t.signInGoogle}
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Hero */}
      <main id="top" className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
        <div className="grid lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between gap-8">
            <div className="space-y-6">
              <div className="flex items-center gap-3.5">
                <SchoolLogo size={48} />
                <div className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                  <span>{t.appName}</span>
                  <span className="mx-2 text-slate-400" aria-hidden="true">·</span>
                  <span>District Rahim Yar Khan</span>
                </div>
              </div>

              <h1 className="font-display-heritage text-4xl sm:text-5xl font-bold leading-[1.12] tracking-tight text-[#0B1F3A] dark:text-white text-balance">
                {t.schoolFull}
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
                {lang === 'ur'
                  ? 'ایک محفوظ اور جدید اسکول مینجمنٹ و پیرنٹ کنیکٹ پورٹل جو طلباء کی تعلیمی پیشرفت، حاضری، امتحانات، اساتذہ کے اوقاتِ کار اور والدین کی ملاقاتوں کو ایک جگہ یکجا کرتا ہے۔'
                  : 'A unified academic management and parent communication platform built for transparent student progress tracking, verified attendance, examinations, staff coordination, and direct guardian access.'}
              </p>

              {authError && (
                <div className="p-3.5 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-sm text-red-700 dark:text-red-300">
                  {authError}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={onGoogleSignIn}
                  disabled={authLoading}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#0B1F3A] dark:bg-[#C89B2B] dark:text-[#0B1F3A] rounded-lg hover:bg-[#122B4F] dark:hover:bg-[#DFB74E] transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
                >
                  <span>{t.signInGoogle}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={onEnterDemo}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#0B1F3A] dark:text-slate-100 bg-white dark:bg-[#0F1E36] border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-[#152845] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {t.exploreDemo}
                </button>
              </div>
            </div>

            {/* Quiet workspace controls below hero actions */}
            <div className="flex flex-wrap items-center gap-6 pt-6 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
              <button
                onClick={onToggleLang}
                className="font-medium underline underline-offset-4 hover:text-[#0B1F3A] dark:hover:text-white cursor-pointer"
              >
                {lang === 'en' ? 'اردو میں دیکھیں (RTL)' : 'Switch to English'}
              </button>
              <button
                onClick={onToggleTheme}
                className="inline-flex items-center gap-1.5 font-medium hover:text-[#0B1F3A] dark:hover:text-white cursor-pointer"
              >
                {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                <span>{theme === 'dark' ? t.lightMode : t.darkMode}</span>
              </button>
              <span className="text-slate-400">·</span>
              <span>Role-protected Google Sign-In</span>
            </div>
          </div>

          {/* Balanced Right Hero Image */}
          <div className="lg:col-span-6 relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 min-h-[340px] lg:min-h-[460px]">
            {heroFailed ? (
              <div className="w-full h-full bg-[#0B1F3A] flex flex-col items-center justify-center p-10 text-center text-white">
                <SchoolLogo size={72} />
                <p className="mt-4 font-display-heritage text-xl">{t.schoolFull}</p>
              </div>
            ) : (
              <img
                src={SCHOOL_IMAGES.campusHero}
                alt="Government Higher Boys Secondary School Jamal Din Wali Campus"
                referrerPolicy="no-referrer"
                onError={() => setHeroFailed(true)}
                className="w-full h-full object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#061121]/85 via-[#061121]/25 to-transparent" />
            <div className="absolute bottom-0 inset-x-0 p-6 sm:p-8 text-white">
              <p className="text-xs font-medium text-[#DFB74E] tracking-wide mb-1">
                {lang === 'ur' ? 'تعلیمی سیشن 2026–2027' : 'Academic Session 2026–2027'}
              </p>
              <p className="text-lg font-semibold">
                {lang === 'ur'
                  ? 'اعلیٰ معیار کی ثانوی اور اعلیٰ ثانوی تعلیم'
                  : 'Secondary & Higher Secondary Academic Campus'}
              </p>
            </div>
          </div>
        </div>

        {/* Role Strip */}
        <section id="portals" className="mt-14 pt-10 border-t border-slate-200 dark:border-slate-800">
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { title: lang === 'ur' ? 'پرنسپل / ایڈمن' : 'Admin & Principal', desc: 'Master oversight, roles, calendar & reports' },
              { title: lang === 'ur' ? 'اساتذہ' : 'Teachers', desc: 'Attendance, marks, homework & PTM notes' },
              { title: lang === 'ur' ? 'والدین' : 'Parents', desc: 'Private child progress, alerts & meetings' },
              { title: lang === 'ur' ? 'طلباء' : 'Students', desc: 'Homework, exams, timetable & results' },
              { title: lang === 'ur' ? 'اسکول عملہ' : 'School Staff', desc: 'Directory, library & campus operations' },
            ].map((role) => (
              <div
                key={role.title}
                className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-5"
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-[#0B1F3A] dark:text-white mb-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#C89B2B] shrink-0" />
                  <span>{role.title}</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{role.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Core Modules Grid */}
        <section id="modules" className="mt-16">
          <h2 className="font-display-heritage text-2xl sm:text-3xl font-bold text-[#0B1F3A] dark:text-white mb-8">
            {lang === 'ur' ? 'بنیادی تعلیمی و انتظامی سہولیات' : 'Core Academic & Governance Modules'}
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            {pillars.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex items-start gap-4"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#0B1F3A]/8 dark:bg-[#C89B2B]/15 text-[#0B1F3A] dark:text-[#DFB74E] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-[#0B1F3A] dark:text-white mb-1">{item.title}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Calendar & Campus Preview */}
        <section id="calendar" className="mt-16 grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-6">
            <div className="flex items-center gap-2.5 mb-5">
              <CalendarDays className="w-5 h-5 text-[#C89B2B]" />
              <h2 className="text-lg font-semibold text-[#0B1F3A] dark:text-white">
                {lang === 'ur' ? 'قومی اور رسمی تعطیلات' : 'National & Academic Holidays'}
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              {lang === 'ur'
                ? 'حتمی تاریخیں پرنسپل/ایڈمن کی طرف سے پورٹل کیلنڈر میں شائع اور اپڈیٹ کی جاتی ہیں۔'
                : 'Official dates are confirmed and updated by the Principal inside the portal calendar.'}
            </p>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {officialHolidays.map((h) => (
                <div key={h.name} className="py-3 flex items-center justify-between text-sm">
                  <span className="font-medium text-[#0B1F3A] dark:text-slate-100">{h.name}</span>
                  <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">{h.date}</span>
                </div>
              ))}
            </div>
          </div>

          <div id="campus" className="lg:col-span-7 grid sm:grid-cols-2 gap-6">
            <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1E36]">
              <img
                src={SCHOOL_IMAGES.scienceEvent}
                alt="Science and renewable energy exhibition hall"
                referrerPolicy="no-referrer"
                className="w-full h-44 object-cover"
              />
              <div className="p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Academic Activities</p>
                <h3 className="text-sm font-semibold text-[#0B1F3A] dark:text-white">Science, Physics & Computer Labs</h3>
              </div>
            </div>
            <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1E36]">
              <img
                src={SCHOOL_IMAGES.sportsEvent}
                alt="GHBS school cricket ground and athletics field"
                referrerPolicy="no-referrer"
                className="w-full h-44 object-cover"
              />
              <div className="p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Co-Curricular</p>
                <h3 className="text-sm font-semibold text-[#0B1F3A] dark:text-white">Cricket Grounds & Annual Sports Day</h3>
              </div>
            </div>
            <div className="sm:col-span-2 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1E36] grid sm:grid-cols-5">
              <img
                src={SCHOOL_IMAGES.libraryHall}
                alt="School library reading hall"
                referrerPolicy="no-referrer"
                className="sm:col-span-2 w-full h-40 sm:h-full object-cover"
              />
              <div className="sm:col-span-3 p-5 flex flex-col justify-center">
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Central Heritage Library</p>
                <h3 className="text-base font-semibold text-[#0B1F3A] dark:text-white mb-1.5">
                  Digital Catalog, Issue Logs & Study Hours
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Track available textbook copies, student loans, return due dates, and Urdu/English literature collections directly inside Campus Operations.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="mt-16 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1F3A]">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <span>© 2026 Government Higher Boys Secondary School Jamal Din Wali</span>
          <span>Smart School Management & Parent Connect</span>
        </div>
      </footer>
    </div>
  );
}
