import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';
import { CircularProgress } from '../components/CircularProgress';
import { StatusBadge } from '../components/StatusBadge';
import { Subject } from '../types/attendance';
import {
  calculateAttendanceMetrics,
  simulateAttendanceChange,
} from '../utils/attendanceMath';

interface CalculatorPageProps {
  subjects: Subject[];
  defaultTarget: number;
  initialSubjectId?: string | null;
  onUpdateSubjectCounts: (id: string, totalClasses: number, attendedClasses: number) => void;
}

export function CalculatorPage({
  subjects,
  defaultTarget,
  initialSubjectId,
  onUpdateSubjectCounts,
}: CalculatorPageProps) {
  const [selectedId, setSelectedId] = useState<string>(() => {
    if (initialSubjectId && subjects.some((s) => s.id === initialSubjectId)) {
      return initialSubjectId;
    }
    return subjects[0]?.id ?? 'custom';
  });

  const selectedSubject = subjects.find((s) => s.id === selectedId) ?? null;

  const [totalClasses, setTotalClasses] = useState<number>(() =>
    selectedSubject ? selectedSubject.totalClasses : 40
  );
  const [attendedClasses, setAttendedClasses] = useState<number>(() =>
    selectedSubject ? selectedSubject.attendedClasses : 28
  );
  const [target, setTarget] = useState<number>(defaultTarget);
  const [planAttend, setPlanAttend] = useState<number>(0);
  const [planSkip, setPlanSkip] = useState<number>(0);
  const [committedMessage, setCommittedMessage] = useState('');

  useEffect(() => {
    if (initialSubjectId && subjects.some((s) => s.id === initialSubjectId)) {
      setSelectedId(initialSubjectId);
    }
  }, [initialSubjectId, subjects]);

  useEffect(() => {
    if (selectedSubject) {
      setTotalClasses(selectedSubject.totalClasses);
      setAttendedClasses(selectedSubject.attendedClasses);
      setPlanAttend(0);
      setPlanSkip(0);
      setCommittedMessage('');
    }
  }, [selectedId, selectedSubject]);

  const safeTotal = Math.max(0, totalClasses);
  const safeAttended = Math.max(0, Math.min(attendedClasses, safeTotal));

  const currentMetrics = calculateAttendanceMetrics(safeAttended, safeTotal, target);
  const simulated = simulateAttendanceChange(
    safeAttended,
    safeTotal,
    planAttend,
    planSkip,
    target
  );

  const delta = simulated.metrics.percentage - currentMetrics.percentage;

  const handleResetSimulation = () => {
    setPlanAttend(0);
    setPlanSkip(0);
    setCommittedMessage('');
  };

  const handleCommitToSubject = () => {
    if (!selectedSubject || (planAttend === 0 && planSkip === 0)) return;
    onUpdateSubjectCounts(selectedSubject.id, simulated.nextTotal, simulated.nextAttended);
    setPlanAttend(0);
    setPlanSkip(0);
    setCommittedMessage(`Updated ${selectedSubject.name} to ${simulated.nextAttended}/${simulated.nextTotal}.`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Input & Simulation Controls */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="lg:col-span-7 glass-surface rounded-3xl p-6 sm:p-8 space-y-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">
              Attendance & Bunk Calculator
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Test how attending or skipping upcoming lectures changes your {target}% eligibility.
            </p>
          </div>
          {(planAttend > 0 || planSkip > 0) && (
            <button
              type="button"
              onClick={handleResetSimulation}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset Forecast</span>
            </button>
          )}
        </div>

        {/* Source Subject Selector */}
        <div>
          <label htmlFor="calc-source" className="block text-xs font-medium text-slate-300 mb-1.5">
            Load From Subject or Enter Custom Numbers
          </label>
          <select
            id="calc-source"
            value={selectedId}
            onChange={(e) => {
              setSelectedId(e.target.value);
              setCommittedMessage('');
            }}
            className="w-full px-4 py-2.5 rounded-xl bg-[#090614]/85 border border-violet-500/25 text-sm text-white focus:border-sky-400 focus:outline-none cursor-pointer"
          >
            {subjects.map((sub) => (
              <option key={sub.id} value={sub.id}>
                {sub.code ? `${sub.code} — ` : ''}
                {sub.name} ({sub.attendedClasses}/{sub.totalClasses})
              </option>
            ))}
            <option value="custom">Custom Numbers (Manual Entry)</option>
          </select>
        </div>

        {/* Base Counts */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="calc-attended" className="block text-xs font-medium text-slate-300 mb-1.5">
              Attended Classes
            </label>
            <input
              id="calc-attended"
              type="number"
              min={0}
              max={safeTotal}
              value={attendedClasses}
              onChange={(e) => {
                const v = Math.max(0, Number.parseInt(e.target.value, 10) || 0);
                setAttendedClasses(v);
                if (v > totalClasses) setTotalClasses(v);
                setSelectedId('custom');
              }}
              className="w-full px-4 py-2.5 rounded-xl bg-[#090614]/80 border border-violet-500/25 font-mono text-sm text-white focus:border-sky-400 focus:outline-none tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="calc-total" className="block text-xs font-medium text-slate-300 mb-1.5">
              Total Classes Held
            </label>
            <input
              id="calc-total"
              type="number"
              min={0}
              value={totalClasses}
              onChange={(e) => {
                const v = Math.max(0, Number.parseInt(e.target.value, 10) || 0);
                setTotalClasses(v);
                if (attendedClasses > v) setAttendedClasses(v);
                setSelectedId('custom');
              }}
              className="w-full px-4 py-2.5 rounded-xl bg-[#090614]/80 border border-violet-500/25 font-mono text-sm text-white focus:border-sky-400 focus:outline-none tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="calc-target" className="block text-xs font-medium text-slate-300 mb-1.5">
              Target Requirement (%)
            </label>
            <input
              id="calc-target"
              type="number"
              min={50}
              max={99}
              value={target}
              onChange={(e) => setTarget(Math.min(99, Math.max(50, Number.parseInt(e.target.value, 10) || 75)))}
              className="w-full px-4 py-2.5 rounded-xl bg-[#090614]/80 border border-violet-500/25 font-mono text-sm text-sky-300 focus:border-sky-400 focus:outline-none tabular-nums"
            />
          </div>
        </div>

        {/* What-If Sliders */}
        <div className="pt-4 border-t border-violet-500/15 space-y-5">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="sim-attend" className="text-sm font-medium text-emerald-300">
                Future Classes to Attend
              </label>
              <span className="font-mono text-sm font-semibold text-white tabular-nums">
                +{planAttend} {planAttend === 1 ? 'class' : 'classes'}
              </span>
            </div>
            <input
              id="sim-attend"
              type="range"
              min={0}
              max={40}
              value={planAttend}
              onChange={(e) => setPlanAttend(Number(e.target.value))}
              className="w-full accent-emerald-400 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="sim-skip" className="text-sm font-medium text-rose-300">
                Future Classes to Skip (Bunk)
              </label>
              <span className="font-mono text-sm font-semibold text-white tabular-nums">
                +{planSkip} {planSkip === 1 ? 'class' : 'classes'}
              </span>
            </div>
            <input
              id="sim-skip"
              type="range"
              min={0}
              max={30}
              value={planSkip}
              onChange={(e) => setPlanSkip(Number(e.target.value))}
              className="w-full accent-rose-400 cursor-pointer"
            />
          </div>
        </div>

        {selectedSubject && (planAttend > 0 || planSkip > 0) && (
          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-400">
              Want to save this simulation to <span className="text-white font-medium">{selectedSubject.name}</span>?
            </p>
            <button
              type="button"
              onClick={handleCommitToSubject}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-violet-600 to-sky-500 hover:from-violet-500 hover:to-sky-400 cursor-pointer"
            >
              <span>Apply to Subject</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {committedMessage && (
          <p className="text-xs font-medium text-emerald-300 inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>{committedMessage}</span>
          </p>
        )}
      </motion.section>

      {/* Projected Output Panel */}
      <motion.aside
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
        className="lg:col-span-5 glass-surface rounded-3xl p-6 sm:p-8 space-y-6"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs text-sky-300 font-medium">Projected Outcome</p>
            <h3 className="font-display text-lg font-semibold text-white mt-0.5">
              {selectedSubject ? selectedSubject.name : 'Custom Calculation'}
            </h3>
          </div>
          <StatusBadge
            status={simulated.metrics.status}
            label={simulated.metrics.statusLabel}
          />
        </div>

        <div className="flex items-center justify-center py-2">
          <CircularProgress
            percentage={simulated.metrics.percentage}
            target={target}
            size={164}
            strokeWidth={11}
            label={planAttend > 0 || planSkip > 0 ? 'Projected' : 'Current'}
          />
        </div>

        <div className="space-y-3 pt-4 border-t border-violet-500/15 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Projected Ratio</span>
            <span className="font-mono text-white tabular-nums">
              {simulated.nextAttended} / {simulated.nextTotal}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-400">Change From Current</span>
            <span
              className={`font-mono font-semibold tabular-nums ${
                delta > 0.01
                  ? 'text-emerald-300'
                  : delta < -0.01
                    ? 'text-rose-300'
                    : 'text-slate-400'
              }`}
            >
              {delta >= 0 ? '+' : ''}
              {delta.toFixed(1)}%
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-400">
              {simulated.metrics.isEligible ? 'Safe Bunks Left' : 'Classes Needed'}
            </span>
            <span className="font-mono font-semibold text-sky-300 tabular-nums">
              {simulated.nextTotal === 0
                ? '—'
                : simulated.metrics.isEligible
                  ? `${simulated.metrics.safeBunks} ${simulated.metrics.safeBunks === 1 ? 'class' : 'classes'}`
                  : simulated.metrics.classesNeeded === Infinity
                    ? 'Impossible'
                    : `${simulated.metrics.classesNeeded} consecutive`}
            </span>
          </div>
        </div>

        <div className="glass-surface-subtle rounded-2xl p-4 text-xs text-slate-300 leading-relaxed">
          {simulated.nextTotal === 0
            ? 'Enter total classes above 0 to calculate eligibility.'
            : simulated.metrics.isEligible
              ? simulated.metrics.safeBunks > 0
                ? `Looking solid! After this plan, you still meet ${target}% and can afford to miss ${simulated.metrics.safeBunks} more ${simulated.metrics.safeBunks === 1 ? 'lecture' : 'lectures'}.`
                : `You hit ${target}% with zero room to spare. Missing even 1 additional lecture will drop you below threshold.`
              : `Still below ${target}%. You will need to attend ${simulated.metrics.classesNeeded} straight classes after this scenario to regain eligibility.`}
        </div>
      </motion.aside>
    </div>
  );
}
