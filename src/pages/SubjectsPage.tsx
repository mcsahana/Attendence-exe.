import { FormEvent, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Calculator,
  Edit3,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { AppPage, EligibilityStatus, Subject } from '../types/attendance';
import { calculateAttendanceMetrics } from '../utils/attendanceMath';

interface SubjectsPageProps {
  subjects: Subject[];
  targetPercentage: number;
  onUpdateSubject: (id: string, updates: Partial<Omit<Subject, 'id'>>) => void;
  onDeleteSubject: (id: string) => void;
  onLogClass: (id: string, attended: boolean) => void;
  onNavigate: (page: AppPage) => void;
  onSimulateSubject: (subjectId: string) => void;
}

type FilterOption = 'all' | EligibilityStatus;
type SortOption = 'risk' | 'highest' | 'name';

export function SubjectsPage({
  subjects,
  targetPercentage,
  onUpdateSubject,
  onDeleteSubject,
  onLogClass,
  onNavigate,
  onSimulateSubject,
}: SubjectsPageProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterOption>('all');
  const [sortBy, setSortBy] = useState<SortOption>('risk');
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Edit form state
  const [editCode, setEditCode] = useState('');
  const [editName, setEditName] = useState('');
  const [editTeacher, setEditTeacher] = useState('');
  const [editTotal, setEditTotal] = useState('0');
  const [editAttended, setEditAttended] = useState('0');
  const [editError, setEditError] = useState('');

  const openEdit = (sub: Subject) => {
    setEditingSubject(sub);
    setEditCode(sub.code);
    setEditName(sub.name);
    setEditTeacher(sub.teacherName);
    setEditTotal(String(sub.totalClasses));
    setEditAttended(String(sub.attendedClasses));
    setEditError('');
  };

  const handleSaveEdit = (e: FormEvent) => {
    e.preventDefault();
    if (!editingSubject) return;
    const total = Number.parseInt(editTotal, 10);
    const attended = Number.parseInt(editAttended, 10);

    if (!editName.trim()) {
      setEditError('Subject name is required.');
      return;
    }
    if (!editTeacher.trim()) {
      setEditError('Teacher name is required.');
      return;
    }
    if (Number.isNaN(total) || total < 0 || Number.isNaN(attended) || attended < 0) {
      setEditError('Class counts must be non-negative numbers.');
      return;
    }
    if (attended > total) {
      setEditError('Attended classes cannot exceed total classes.');
      return;
    }

    onUpdateSubject(editingSubject.id, {
      code: editCode.trim().toUpperCase(),
      name: editName.trim(),
      teacherName: editTeacher.trim(),
      totalClasses: total,
      attendedClasses: attended,
    });
    setEditingSubject(null);
  };

  const enriched = useMemo(() => {
    const q = search.trim().toLowerCase();
    return subjects
      .map((sub) => ({
        sub,
        metrics: calculateAttendanceMetrics(sub.attendedClasses, sub.totalClasses, targetPercentage),
      }))
      .filter(({ sub, metrics }) => {
        if (filter !== 'all' && metrics.status !== filter) return false;
        if (!q) return true;
        return (
          sub.name.toLowerCase().includes(q) ||
          sub.code.toLowerCase().includes(q) ||
          sub.teacherName.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'risk') return a.metrics.percentage - b.metrics.percentage;
        if (sortBy === 'highest') return b.metrics.percentage - a.metrics.percentage;
        return a.sub.name.localeCompare(b.sub.name);
      });
  }, [subjects, search, filter, sortBy, targetPercentage]);

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="glass-surface rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search subject, code, or teacher..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#090614]/80 border border-violet-500/25 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Segmented filter */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#090614]/80 border border-violet-500/20">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'eligible', label: 'Eligible' },
                { id: 'borderline', label: 'Borderline' },
                { id: 'shortage', label: 'Shortage' },
              ] as { id: FilterOption; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  filter === tab.id
                    ? 'bg-violet-600/40 text-white border border-violet-400/35'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Sort subjects"
            className="px-3 py-2 rounded-xl bg-[#090614]/80 border border-violet-500/25 text-xs font-medium text-slate-200 focus:border-sky-400 focus:outline-none cursor-pointer"
          >
            <option value="risk">Lowest % first</option>
            <option value="highest">Highest % first</option>
            <option value="name">Subject A–Z</option>
          </select>
        </div>
      </div>

      {/* Empty or Filtered Empty State */}
      {subjects.length === 0 ? (
        <div className="glass-surface rounded-3xl p-10 text-center">
          <p className="text-base font-semibold text-white">No subjects added yet</p>
          <p className="text-sm text-slate-400 mt-1">
            Add your semester courses to track attendance percentages and 75% eligibility.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('add-subject')}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-sky-500 cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Subject</span>
          </button>
        </div>
      ) : enriched.length === 0 ? (
        <div className="glass-surface rounded-3xl p-10 text-center">
          <p className="text-base font-semibold text-white">No matching subjects</p>
          <p className="text-sm text-slate-400 mt-1">
            Try clearing your search or switching the eligibility filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setFilter('all');
            }}
            className="mt-4 px-4 py-2 rounded-xl text-xs font-medium text-sky-300 bg-white/[0.05] hover:bg-white/[0.1] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          {enriched.map(({ sub, metrics }) => {
            const barColor =
              metrics.status === 'eligible'
                ? 'from-violet-500 to-sky-400'
                : metrics.status === 'borderline'
                  ? 'from-violet-500 to-amber-400'
                  : 'from-violet-500 to-rose-400';

            return (
              <article
                key={sub.id}
                className="glass-surface rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        {sub.code && <span className="font-mono text-violet-300">{sub.code}</span>}
                        {sub.code && <span aria-hidden="true">·</span>}
                        <span className="truncate">{sub.teacherName}</span>
                      </div>
                      <h3 className="font-display text-lg font-semibold text-white mt-1 truncate">
                        {sub.name}
                      </h3>
                    </div>
                    <span className="font-mono text-2xl font-bold text-white tabular-nums shrink-0">
                      {metrics.percentage.toFixed(1)}%
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="relative h-2 w-full rounded-full bg-white/[0.06]">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${barColor} transition-all duration-500`}
                      style={{ width: `${Math.min(100, metrics.percentage)}%` }}
                    />
                    <div
                      className="absolute top-[-3px] bottom-[-3px] w-px bg-sky-300/75"
                      style={{ left: `${targetPercentage}%` }}
                      title={`${targetPercentage}% threshold`}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <StatusBadge status={metrics.status} label={metrics.statusLabel} />
                    <span className="font-mono text-slate-300 tabular-nums">
                      {sub.attendedClasses}/{sub.totalClasses} attended · {metrics.missedClasses} missed
                    </span>
                  </div>

                  <p className="text-xs text-slate-400">
                    {sub.totalClasses === 0
                      ? 'Add classes or tap +Attended / +Missed below.'
                      : metrics.isEligible
                        ? metrics.safeBunks > 0
                          ? `Safe margin: you can skip ${metrics.safeBunks} upcoming ${metrics.safeBunks === 1 ? 'class' : 'classes'}.`
                          : `Exact threshold met — do not miss the next class.`
                        : `Recovery plan: attend ${metrics.classesNeeded} consecutive ${metrics.classesNeeded === 1 ? 'class' : 'classes'} to reach ${targetPercentage}%.`}
                  </p>
                </div>

                {/* Actions Footer */}
                <div className="pt-3 border-t border-violet-500/15 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onLogClass(sub.id, true)}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/25 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      + Attended
                    </button>
                    <button
                      type="button"
                      onClick={() => onLogClass(sub.id, false)}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      + Missed
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onSimulateSubject(sub.id)}
                      title="Simulate in Calculator"
                      className="p-2 rounded-lg text-slate-300 hover:text-sky-300 bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 transition-colors cursor-pointer"
                      aria-label={`Simulate ${sub.name}`}
                    >
                      <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(sub)}
                      title="Edit subject"
                      className="p-2 rounded-lg text-slate-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 transition-colors cursor-pointer"
                      aria-label={`Edit ${sub.name}`}
                    >
                      <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    {confirmDeleteId === sub.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteSubject(sub.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-white bg-rose-600 hover:bg-rose-500 cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1.5 rounded-lg text-xs text-slate-300 hover:text-white cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(sub.id)}
                        title="Delete subject"
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-300 bg-white/[0.04] hover:bg-rose-500/10 border border-white/10 transition-colors cursor-pointer"
                        aria-label={`Delete ${sub.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </motion.div>
      )}

      {/* Edit Modal */}
      {editingSubject && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-subject-title"
        >
          <div className="glass-surface rounded-3xl w-full max-w-lg p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <h2 id="edit-subject-title" className="font-display text-xl font-bold text-white">
                Edit Subject
              </h2>
              <button
                type="button"
                onClick={() => setEditingSubject(null)}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                aria-label="Close edit dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-1">
                  <label htmlFor="edit-code" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Code
                  </label>
                  <input
                    id="edit-code"
                    type="text"
                    value={editCode}
                    onChange={(e) => setEditCode(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090614]/80 border border-violet-500/25 font-mono text-sm text-white uppercase focus:border-sky-400 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="edit-name" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Subject Name
                  </label>
                  <input
                    id="edit-name"
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090614]/80 border border-violet-500/25 text-sm text-white focus:border-sky-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="edit-teacher" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Teacher Name
                </label>
                <input
                  id="edit-teacher"
                  type="text"
                  value={editTeacher}
                  onChange={(e) => setEditTeacher(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#090614]/80 border border-violet-500/25 text-sm text-white focus:border-sky-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="edit-total" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Total Classes
                  </label>
                  <input
                    id="edit-total"
                    type="number"
                    min={0}
                    value={editTotal}
                    onChange={(e) => setEditTotal(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090614]/80 border border-violet-500/25 font-mono text-sm text-white focus:border-sky-400 focus:outline-none tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="edit-attended" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Attended Classes
                  </label>
                  <input
                    id="edit-attended"
                    type="number"
                    min={0}
                    value={editAttended}
                    onChange={(e) => setEditAttended(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090614]/80 border border-violet-500/25 font-mono text-sm text-white focus:border-sky-400 focus:outline-none tabular-nums"
                  />
                </div>
              </div>

              {editError && (
                <p role="alert" className="text-xs font-medium text-rose-300 bg-rose-500/10 border border-rose-500/25 rounded-xl px-3.5 py-2">
                  {editError}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingSubject(null)}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-slate-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-sky-500 hover:from-violet-500 hover:to-sky-400 cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
