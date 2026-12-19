import { useState } from 'react';
import { Bell, CalendarDays, Plus, Trash2, Check } from 'lucide-react';
import type {
  AnnouncementRecord,
  EventRecord,
  HolidayRecord,
  Language,
  NotificationRecord,
  UserRole,
} from '../../lib/types';

export function AnnouncementsView({
  lang,
  effectiveRole,
  announcements,
  onAdd,
  onDelete,
}: {
  lang: Language;
  effectiveRole: UserRole;
  announcements: AnnouncementRecord[];
  onAdd: (a: Omit<AnnouncementRecord, 'id' | 'createdBy'>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const canPost = effectiveRole === 'admin' || effectiveRole === 'teacher';
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({
    title: '',
    body: '',
    category: 'general' as AnnouncementRecord['category'],
    date: new Date().toISOString().slice(0, 10),
    isPinned: false,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display-heritage text-2xl sm:text-3xl font-bold text-[#0B1F3A] dark:text-white">
            {lang === 'ur' ? 'اسکول اعلانات و نوٹس بورڈ' : 'News & Announcements'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Official school notices, exam alerts, closures & circulars</p>
        </div>
        {canPost && (
          <button onClick={() => setShow((v) => !v)} className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] dark:bg-[#C89B2B] dark:text-[#0B1F3A] rounded-lg cursor-pointer">
            <Plus className="w-3.5 h-3.5" /> Publish Notice
          </button>
        )}
      </div>

      {show && canPost && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!form.title.trim() || !form.body.trim()) return;
            await onAdd(form);
            setShow(false);
            setForm({ ...form, title: '', body: '' });
          }}
          className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3"
        >
          <div className="grid sm:grid-cols-3 gap-3">
            <input required placeholder="Notice Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="sm:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as AnnouncementRecord['category'] })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1E36]">
              <option value="general">General</option>
              <option value="exam">Examination</option>
              <option value="holiday">Holiday</option>
              <option value="event">Event</option>
              <option value="urgent">Urgent</option>
              <option value="closure">Emergency Closure</option>
            </select>
          </div>
          <textarea required placeholder="Notice description..." value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent min-h-[84px]" />
          <div className="flex items-center justify-between">
            <label className="text-xs flex items-center gap-2">
              <input type="checkbox" checked={form.isPinned} onChange={(e) => setForm({ ...form, isPinned: e.target.checked })} />
              Pin to top
            </label>
            <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] dark:bg-[#C89B2B] dark:text-[#0B1F3A] rounded-lg cursor-pointer">Publish</button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {announcements.map((a) => (
          <article key={a.id} className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                  {a.category} · {a.date}{a.isPinned ? ' · Pinned' : ''}
                </p>
                <h2 className="text-lg font-semibold text-[#0B1F3A] dark:text-white mt-0.5">{a.title}</h2>
              </div>
              {effectiveRole === 'admin' && (
                <button onClick={() => void onDelete(a.id)} className="p-1.5 text-red-600 rounded hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer">
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">{a.body}</p>
          </article>
        ))}
        {announcements.length === 0 && (
          <div className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center text-slate-500">
            No announcements published yet.
          </div>
        )}
      </div>
    </div>
  );
}

export function HolidaysView({
  lang,
  effectiveRole,
  holidays,
  onAdd,
  onDelete,
}: {
  lang: Language;
  effectiveRole: UserRole;
  holidays: HolidayRecord[];
  onAdd: (h: Omit<HolidayRecord, 'id' | 'createdBy'>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const isAdmin = effectiveRole === 'admin';
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({
    title: '',
    titleUr: '',
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date().toISOString().slice(0, 10),
    category: 'national' as HolidayRecord['category'],
    description: '',
    confirmed: true,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display-heritage text-2xl sm:text-3xl font-bold text-[#0B1F3A] dark:text-white">
            {lang === 'ur' ? 'رسمی تعطیلات کیلنڈر' : 'Official Holiday Calendar'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Only officially confirmed national, religious, cultural, and vacation dates are displayed
          </p>
        </div>
        {isAdmin && (
          <button onClick={() => setShow((v) => !v)} className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] dark:bg-[#C89B2B] dark:text-[#0B1F3A] rounded-lg cursor-pointer">
            <Plus className="w-3.5 h-3.5" /> Add Holiday
          </button>
        )}
      </div>

      {show && isAdmin && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!form.title.trim()) return;
            await onAdd(form);
            setShow(false);
            setForm({ ...form, title: '', titleUr: '', description: '' });
          }}
          className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-3"
        >
          <input required placeholder="Holiday Name (English)" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
          <input placeholder="نام (اردو)" value={form.titleUr} onChange={(e) => setForm({ ...form, titleUr: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as HolidayRecord['category'] })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1E36]">
            <option value="national">National Holiday</option>
            <option value="religious">Religious / Eid</option>
            <option value="cultural">Cultural</option>
            <option value="vacation">School Vacation</option>
            <option value="emergency">Emergency Closure</option>
          </select>
          <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
          <input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
          <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
          <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] dark:bg-[#C89B2B] dark:text-[#0B1F3A] rounded-lg cursor-pointer">Save Confirmed Holiday</button>
        </form>
      )}

      <div className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
        {holidays.slice().sort((a, b) => a.startDate.localeCompare(b.startDate)).map((h) => (
          <div key={h.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <CalendarDays className="w-5 h-5 text-[#C89B2B] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-[#0B1F3A] dark:text-white">
                  {lang === 'ur' && h.titleUr ? h.titleUr : h.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 capitalize mt-0.5">
                  {h.category} · {h.confirmed ? 'Officially Confirmed' : 'Pending'}
                </p>
                {h.description && <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{h.description}</p>}
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
                {h.startDate === h.endDate ? h.startDate : `${h.startDate} → ${h.endDate}`}
              </span>
              {isAdmin && (
                <button onClick={() => void onDelete(h.id)} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded cursor-pointer">
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
        {holidays.length === 0 && (
          <div className="p-10 text-center text-slate-500 text-sm">No official holiday dates added yet.</div>
        )}
      </div>
    </div>
  );
}

export function EventsView({
  lang,
  effectiveRole,
  events,
  onAdd,
}: {
  lang: Language;
  effectiveRole: UserRole;
  events: EventRecord[];
  onAdd: (e: Omit<EventRecord, 'id' | 'createdBy'>) => Promise<void>;
}) {
  const isAdmin = effectiveRole === 'admin';
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({
    title: '',
    category: 'sports' as EventRecord['category'],
    eventDate: new Date().toISOString().slice(0, 10),
    location: '',
    description: '',
  });

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display-heritage text-2xl sm:text-3xl font-bold text-[#0B1F3A] dark:text-white">
            {lang === 'ur' ? 'اسکول تقریبات و سرگرمیاں' : 'Events & Activities'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Sports days, annual functions, science fairs, educational trips & celebrations</p>
        </div>
        {isAdmin && (
          <button onClick={() => setShow((v) => !v)} className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] dark:bg-[#C89B2B] dark:text-[#0B1F3A] rounded-lg cursor-pointer">
            <Plus className="w-3.5 h-3.5" /> Add Event
          </button>
        )}
      </div>

      {show && isAdmin && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!form.title.trim() || !form.description.trim()) return;
            await onAdd(form);
            setShow(false);
            setForm({ ...form, title: '', location: '', description: '' });
          }}
          className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-3"
        >
          <input required placeholder="Event Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as EventRecord['category'] })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1E36]">
            <option value="sports">Sports Day</option>
            <option value="annual">Annual Function</option>
            <option value="competition">Competition</option>
            <option value="trip">Educational Trip</option>
            <option value="celebration">Celebration</option>
            <option value="cultural">Cultural Activity</option>
          </select>
          <input type="date" value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
          <input placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
          <input required placeholder="Event Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="sm:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
          <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] dark:bg-[#C89B2B] dark:text-[#0B1F3A] rounded-lg cursor-pointer">Save Event</button>
        </form>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {events.map((ev) => (
          <div key={ev.id} className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col">
            {ev.imageUrl && (
              <img src={ev.imageUrl} alt={ev.title} referrerPolicy="no-referrer" className="w-full h-44 object-cover" />
            )}
            <div className="p-5 flex-1 flex flex-col justify-between gap-2">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                  {ev.category} · {ev.eventDate}
                </p>
                <h3 className="text-base font-semibold text-[#0B1F3A] dark:text-white mt-0.5">{ev.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">{ev.description}</p>
              </div>
              {ev.location && <p className="text-xs text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">Venue: {ev.location}</p>}
            </div>
          </div>
        ))}
        {events.length === 0 && (
          <div className="md:col-span-3 bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center text-slate-500">
            No school events posted yet.
          </div>
        )}
      </div>
    </div>
  );
}

export function NotificationsView({
  lang,
  notifications,
  onMarkRead,
}: {
  lang: Language;
  notifications: NotificationRecord[];
  onMarkRead: (id: string) => Promise<void>;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display-heritage text-2xl sm:text-3xl font-bold text-[#0B1F3A] dark:text-white">
          {lang === 'ur' ? 'اطلاعات مرکز' : 'Notifications'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          {notifications.filter((n) => !n.read).length} unread alerts · Absence, exams, homework, meetings & holidays
        </p>
      </div>

      <div className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
        {notifications.map((n) => (
          <div key={n.id} className={`p-5 flex items-start justify-between gap-4 ${n.read ? 'opacity-70' : ''}`}>
            <div className="flex items-start gap-3">
              <Bell className={`w-4 h-4 mt-1 shrink-0 ${n.read ? 'text-slate-400' : 'text-[#C89B2B]'}`} />
              <div>
                <p className="text-sm font-semibold text-[#0B1F3A] dark:text-white">{n.title}</p>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">{n.message}</p>
                <p className="text-xs text-slate-400 mt-1 capitalize">{n.type} · {n.createdAtLabel || (n.read ? 'Read' : 'Unread')}</p>
              </div>
            </div>
            {!n.read && (
              <button
                onClick={() => void onMarkRead(n.id)}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs border border-slate-200 dark:border-slate-700 rounded-md cursor-pointer shrink-0"
              >
                <Check className="w-3.5 h-3.5" /> Mark Read
              </button>
            )}
          </div>
        ))}
        {notifications.length === 0 && (
          <div className="p-10 text-center text-slate-500 text-sm">No notifications yet.</div>
        )}
      </div>
    </div>
  );
}
