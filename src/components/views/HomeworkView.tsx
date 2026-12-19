import { useState } from 'react';
import { Plus, CheckCircle2 } from 'lucide-react';
import { CLASS_LIST, SUBJECT_LIST, type HomeworkRecord, type Language, type UserRole } from '../../lib/types';

interface HomeworkViewProps {
  lang: Language;
  effectiveRole: UserRole;
  userName: string;
  homework: HomeworkRecord[];
  onAddHomework: (h: Omit<HomeworkRecord, 'id' | 'createdBy'>) => Promise<void>;
}

export function HomeworkView({ lang, effectiveRole, userName, homework, onAddHomework }: HomeworkViewProps) {
  const canCreate = effectiveRole === 'admin' || effectiveRole === 'teacher';
  const [showForm, setShowForm] = useState(false);
  const [completedLocal, setCompletedLocal] = useState<Set<string>>(new Set());
  const [form, setForm] = useState({
    title: '',
    subject: 'Mathematics',
    className: 'Grade 10',
    section: 'A',
    dueDate: new Date().toISOString().slice(0, 10),
    instructions: '',
  });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() || !form.instructions.trim()) return;
    await onAddHomework({ ...form, creatorName: userName });
    setShowForm(false);
    setForm({ ...form, title: '', instructions: '' });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display-heritage text-2xl sm:text-3xl font-bold text-[#0B1F3A] dark:text-white">
            {lang === 'ur' ? 'ہوم ورک اور اسائنمنٹس' : 'Homework & Learning'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Subject-wise assignments, submission deadlines, and completion status
          </p>
        </div>
        {canCreate && (
          <button
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] dark:bg-[#C89B2B] dark:text-[#0B1F3A] rounded-lg cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Assign Homework
          </button>
        )}
      </div>

      {showForm && canCreate && (
        <form onSubmit={submit} className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input required placeholder="Assignment Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="sm:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
          <select value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1E36]">
            {SUBJECT_LIST.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={form.className} onChange={(e) => setForm({ ...form, className: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F1E36]">
            {CLASS_LIST.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent" />
          <textarea required placeholder="Homework instructions..." value={form.instructions} onChange={(e) => setForm({ ...form, instructions: e.target.value })} className="sm:col-span-3 px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent min-h-[72px]" />
          <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-[#0B1F3A] dark:bg-[#C89B2B] dark:text-[#0B1F3A] rounded-lg cursor-pointer">
            Publish Assignment
          </button>
        </form>
      )}

      <div className="grid md:grid-cols-2 gap-5">
        {homework.map((h) => {
          const done = completedLocal.has(h.id);
          return (
            <div key={h.id} className="bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {h.subject} · {h.className} · Due {h.dueDate}
                  </p>
                  <h3 className="text-base font-semibold text-[#0B1F3A] dark:text-white mt-0.5">{h.title}</h3>
                </div>
                <button
                  onClick={() =>
                    setCompletedLocal((prev) => {
                      const next = new Set(prev);
                      if (next.has(h.id)) next.delete(h.id);
                      else next.add(h.id);
                      return next;
                    })
                  }
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-md border cursor-pointer shrink-0 ${
                    done
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{done ? 'Completed' : 'Mark Done'}</span>
                </button>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{h.instructions}</p>
              <p className="text-xs text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                Assigned by {h.creatorName || 'Faculty'}
              </p>
            </div>
          );
        })}
        {homework.length === 0 && (
          <div className="md:col-span-2 bg-white dark:bg-[#0F1E36] border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center text-slate-500">
            No homework assignments published yet.
          </div>
        )}
      </div>
    </div>
  );
}
