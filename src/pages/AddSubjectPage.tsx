import { FormEvent, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, CheckCircle2, Plus } from 'lucide-react';
import { CircularProgress } from '../components/CircularProgress';
import { StatusBadge } from '../components/StatusBadge';
import { AppPage, Subject } from '../types/attendance';
import { calculateAttendanceMetrics } from '../utils/attendanceMath';

interface AddSubjectPageProps {
  targetPercentage: number;
  onAddSubject: (input: Omit<Subject, 'id' | 'updatedAt'>) => void;
  onNavigate: (page: AppPage) => void;
}

export function AddSubjectPage({
  targetPercentage,
  onAddSubject,
  onNavigate,
}: AddSubjectPageProps) {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [teacherName, setTeacherName] = useState('');
  const [totalClasses, setTotalClasses] = useState('20');
  const [attendedClasses, setAttendedClasses] = useState('16');
  const [credits, setCredits] = useState('3');
  const [error, setError] = useState('');
  const [savedName, setSavedName] = useState('');

  const parsedTotal = Math.max(0, Number.parseInt(totalClasses, 10) || 0);
  const parsedAttended = Math.max(0, Number.parseInt(attendedClasses, 10) || 0);
  const previewMetrics = calculateAttendanceMetrics(
    Math.min(parsedAttended, parsedTotal),
    parsedTotal,
    targetPercentage
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanTeacher = teacherName.trim();
    const cleanCode = code.trim().toUpperCase();
    const total = Number.parseInt(totalClasses, 10);
    const attended = Number.parseInt(attendedClasses, 10);
    const parsedCredits = Number.parseInt(credits, 10);

    if (!cleanName) {
      setError('Please enter the subject name.');
      return;
    }
    if (!cleanTeacher) {
      setError('Please enter the teacher or professor name.');
      return;
    }
    if (Number.isNaN(total) || total < 0) {
      setError('Total classes must be 0 or greater.');
      return;
    }
    if (Number.isNaN(attended) || attended < 0) {
      setError('Attended classes must be 0 or greater.');
      return;
    }
    if (attended > total) {
      setError('Attended classes cannot exceed total classes held.');
      return;
    }

    setError('');
    onAddSubject({
      code: cleanCode,
      name: cleanName,
      teacherName: cleanTeacher,
      totalClasses: total,
      attendedClasses: attended,
      credits: Number.isNaN(parsedCredits) ? undefined : Math.max(1, parsedCredits),
    });

    setSavedName(cleanName);
    setCode('');
    setName('');
    setTeacherName('');
    setTotalClasses('0');
    setAttendedClasses('0');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onNavigate('subjects')}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-300 hover:text-white transition-colors cursor-pointer neon-focus"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Subjects</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Card */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7 glass-surface rounded-3xl p-6 sm:p-8"
        >
          <div className="mb-6">
            <h2 className="font-display text-2xl font-bold text-white">Add New Subject</h2>
            <p className="text-sm text-slate-400 mt-1">
              Enter your course details, faculty name, and class counts to compute eligibility.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-1">
                <label htmlFor="subject-code" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Subject Code
                </label>
                <input
                  id="subject-code"
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="e.g. CS305"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#090614]/80 border border-violet-500/25 font-mono text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none uppercase"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="subject-name" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Subject Name
                </label>
                <input
                  id="subject-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Database Management Systems"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#090614]/80 border border-violet-500/25 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label htmlFor="teacher-name" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Teacher / Professor Name
                </label>
                <input
                  id="teacher-name"
                  type="text"
                  value={teacherName}
                  onChange={(e) => setTeacherName(e.target.value)}
                  placeholder="e.g. Prof. R. Krishnan"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#090614]/80 border border-violet-500/25 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                />
              </div>
              <div className="sm:col-span-1">
                <label htmlFor="subject-credits" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Credits (Optional)
                </label>
                <input
                  id="subject-credits"
                  type="number"
                  min={1}
                  max={10}
                  value={credits}
                  onChange={(e) => setCredits(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#090614]/80 border border-violet-500/25 font-mono text-sm text-white focus:border-sky-400 focus:outline-none tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="total-classes" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Total Classes Held
                </label>
                <input
                  id="total-classes"
                  type="number"
                  min={0}
                  value={totalClasses}
                  onChange={(e) => setTotalClasses(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#090614]/80 border border-violet-500/25 font-mono text-sm text-white focus:border-sky-400 focus:outline-none tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="attended-classes" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Attended Classes
                </label>
                <input
                  id="attended-classes"
                  type="number"
                  min={0}
                  value={attendedClasses}
                  onChange={(e) => setAttendedClasses(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#090614]/80 border border-violet-500/25 font-mono text-sm text-white focus:border-sky-400 focus:outline-none tabular-nums"
                />
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="text-xs font-medium text-rose-300 bg-rose-500/10 border border-rose-500/25 rounded-xl px-4 py-2.5"
              >
                {error}
              </p>
            )}

            {savedName && !error && (
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-medium text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 rounded-xl px-4 py-3">
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Added &ldquo;{savedName}&rdquo; to your subjects.</span>
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('subjects')}
                  className="underline text-emerald-200 hover:text-white cursor-pointer"
                >
                  View All Subjects
                </button>
              </div>
            )}

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-sky-500 hover:from-violet-500 hover:to-sky-400 transition-all shadow-[0_0_24px_-6px_rgba(139,92,246,0.7)] cursor-pointer neon-focus"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Save Subject</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 transition-colors cursor-pointer neon-focus"
              >
                Done
              </button>
            </div>
          </form>
        </motion.section>

        {/* Live Calculation Preview */}
        <motion.aside
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 glass-surface rounded-3xl p-6 sm:p-8 space-y-6"
        >
          <div>
            <p className="text-xs font-medium text-sky-300">Live Eligibility Preview</p>
            <h3 className="font-display text-lg font-semibold text-white mt-1 truncate">
              {name.trim() || 'Untitled Subject'}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5 truncate">
              {code.trim() ? `${code.trim().toUpperCase()} · ` : ''}
              {teacherName.trim() || 'Faculty Name'}
            </p>
          </div>

          <div className="flex items-center justify-center py-2">
            <CircularProgress
              percentage={previewMetrics.percentage}
              target={targetPercentage}
              size={152}
              strokeWidth={10}
              label={`Target ${targetPercentage}%`}
            />
          </div>

          <div className="space-y-3 pt-2 border-t border-violet-500/15 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Eligibility Status</span>
              <StatusBadge status={previewMetrics.status} label={previewMetrics.statusLabel} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Classes Ratio</span>
              <span className="font-mono text-white tabular-nums">
                {Math.min(parsedAttended, parsedTotal)} / {parsedTotal}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">
                {previewMetrics.isEligible ? 'Safe Bunks Available' : 'Recovery Needed'}
              </span>
              <span className="font-mono font-semibold text-sky-300 tabular-nums">
                {parsedTotal === 0
                  ? '—'
                  : previewMetrics.isEligible
                    ? `${previewMetrics.safeBunks} ${previewMetrics.safeBunks === 1 ? 'class' : 'classes'}`
                    : `${previewMetrics.classesNeeded} consecutive`}
              </span>
            </div>
            {parsedAttended > parsedTotal && (
              <p className="text-xs text-amber-300">
                Note: Attended count exceeds total classes held.
              </p>
            )}
          </div>
        </motion.aside>
      </div>
    </div>
  );
}
