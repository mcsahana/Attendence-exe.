import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  Calculator,
  CheckCircle2,
  Flame,
  Home,
  LogOut,
  MessageCircle,
  Plus,
  Siren,
  Sparkles,
} from 'lucide-react';
import { CircularProgress } from '../components/CircularProgress';
import { StatusBadge } from '../components/StatusBadge';
import { AppPage, StudentProfile, Subject } from '../types/attendance';
import {
  calculateAggregateMetrics,
  calculateAttendanceMetrics,
  getAttendancePersonality,
} from '../utils/attendanceMath';

interface DashboardPageProps {
  student: StudentProfile;
  subjects: Subject[];
  unreadCount: number;
  onNavigate: (page: AppPage) => void;
  onLogClass: (id: string, attended: boolean) => void;
  onLoadSamples: () => void;
  onSimulateSubject: (subjectId: string) => void;
  onOpenRoast: () => void;
  onSummonPolice: () => void;
  onLogout: () => void;
}

export function DashboardPage({
  student,
  subjects,
  unreadCount,
  onNavigate,
  onLogClass,
  onLoadSamples,
  onSimulateSubject,
  onOpenRoast,
  onSummonPolice,
  onLogout,
}: DashboardPageProps) {
  const target = student.targetPercentage || 75;
  const agg = calculateAggregateMetrics(subjects, target);
  const personality = getAttendancePersonality(agg.overall.percentage, agg.totalClasses);

  const sortedByRisk = [...subjects].sort((a, b) => {
    const ma = calculateAttendanceMetrics(a.attendedClasses, a.totalClasses, target);
    const mb = calculateAttendanceMetrics(b.attendedClasses, b.totalClasses, target);
    return ma.percentage - mb.percentage;
  });

  const personalityAccent: Record<typeof personality.tone, string> = {
    emerald: 'text-emerald-300 border-emerald-400/30 bg-emerald-500/10',
    sky: 'text-sky-300 border-sky-400/30 bg-sky-500/10',
    amber: 'text-amber-300 border-amber-400/30 bg-amber-500/10',
    rose: 'text-rose-300 border-rose-400/30 bg-rose-500/10',
    slate: 'text-slate-300 border-white/15 bg-white/[0.05]',
  };

  if (subjects.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="glass-surface rounded-3xl p-8 sm:p-12 text-center max-w-2xl mx-auto mt-6"
      >
        <div className="w-12 h-12 rounded-2xl bg-violet-500/15 border border-violet-400/30 flex items-center justify-center mx-auto mb-5">
          <BookOpen className="w-6 h-6 text-sky-400" aria-hidden="true" />
        </div>
        <h2 className="font-display text-2xl font-bold text-white">
          Welcome, {student.name}
        </h2>
        <p className="text-sm text-slate-400 mt-2 max-w-md mx-auto leading-relaxed">
          You have not added any subjects yet. Add your college courses so the Attendance Police and {target}% calculator can evaluate your survival chances.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 mt-7">
          <button
            type="button"
            onClick={() => onNavigate('add-subject')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-sky-500 hover:from-violet-500 hover:to-sky-400 transition-all shadow-[0_0_24px_-6px_rgba(139,92,246,0.7)] cursor-pointer neon-focus"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add First Subject</span>
          </button>
          <button
            type="button"
            onClick={onLoadSamples}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-slate-200 bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 transition-colors cursor-pointer neon-focus"
          >
            <Sparkles className="w-4 h-4 text-violet-300" aria-hidden="true" />
            <span>Load 5 Sample Subjects</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('welcome')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-200 bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 transition-colors cursor-pointer neon-focus"
          >
            <Home className="w-4 h-4 text-sky-400" aria-hidden="true" />
            <span>Home</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-rose-200 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 transition-colors cursor-pointer neon-focus"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>
      </motion.div>
    );
  }

  const anyShortage = !agg.overall.isEligible || agg.borderlineCount + agg.shortageCount > 0;

  return (
    <div className="space-y-6">
      {/* Attendance Police Banner when any subject or aggregate is below target */}
      {anyShortage && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-surface rounded-2xl px-5 py-4 border border-rose-500/35 flex flex-wrap items-center justify-between gap-4"
        >
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <Siren className="w-5 h-5 text-rose-300 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white">
                Attendance Police have entered the chat! 75% is not a suggestion!
              </p>
              <p className="text-xs text-rose-200/90 mt-0.5">
                {agg.overall.percentage < 75
                  ? 'Are you a student or a guest at this college? College ge bartirodu festival ge maatra na?'
                  : `${agg.borderlineCount + agg.shortageCount} subject(s) are below ${target}% — Attendance nodi system gu shock aythu!`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenRoast}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-rose-600/80 hover:bg-rose-500 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Flame className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Roast My Attendance</span>
            </button>
          </div>
        </motion.div>
      )}

      {/* Hero Summary Row */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="glass-surface rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
      >
        <div className="space-y-3 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="font-mono text-sky-300">{student.registerNumber}</span>
            {student.department && (
              <>
                <span aria-hidden="true">·</span>
                <span>{student.department}</span>
              </>
            )}
            {student.semester && (
              <>
                <span aria-hidden="true">·</span>
                <span>{student.semester}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <StatusBadge status={agg.overall.status} label={agg.overall.statusLabel} />
          </div>

          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
            {agg.overall.isEligible
              ? `You are meeting the ${target}% threshold overall.`
              : `Overall attendance is ${agg.overall.percentage.toFixed(1)}% — recovery needed.`}
          </h2>

          <p className="text-sm text-slate-300 leading-relaxed">
            {agg.totalClasses === 0
              ? 'Log classes inside your subjects to start calculating eligibility.'
              : agg.overall.isEligible
                ? agg.overall.safeBunks > 0
                  ? `Across all ${subjects.length} subjects, you have attended ${agg.attendedClasses} of ${agg.totalClasses} classes and can safely skip up to ${agg.overall.safeBunks} total ${agg.overall.safeBunks === 1 ? 'class' : 'classes'} while staying above ${target}%.`
                  : `Across all ${subjects.length} subjects, you have attended ${agg.attendedClasses} of ${agg.totalClasses} classes. Zero buffer before dropping under ${target}%.`
                : `You need ${agg.overall.classesNeeded} consecutive attended classes overall to cross ${target}% aggregate attendance.`}
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={onOpenRoast}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-sky-500 hover:from-violet-500 hover:to-sky-400 transition-colors cursor-pointer neon-focus"
            >
              <Flame className="w-4 h-4" aria-hidden="true" />
              <span>Roast My Attendance</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('calculator')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-medium text-slate-200 bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 transition-colors cursor-pointer neon-focus"
            >
              <Calculator className="w-4 h-4 text-sky-400" aria-hidden="true" />
              <span>Simulator</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('chat')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-medium text-slate-200 bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 transition-colors cursor-pointer neon-focus"
            >
              <MessageCircle className="w-4 h-4 text-sky-400" aria-hidden="true" />
              <span>Kanglish Chat</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('notifications')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-medium text-slate-200 bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 transition-colors cursor-pointer neon-focus"
            >
              <Bell className="w-4 h-4 text-violet-300" aria-hidden="true" />
              <span>Funny Alerts{unreadCount > 0 ? ` (${unreadCount})` : ''}</span>
            </button>
            <button
              type="button"
              onClick={onSummonPolice}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium text-rose-200 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 transition-colors cursor-pointer neon-focus"
            >
              <Siren className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Call Police</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('welcome')}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium text-slate-200 bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 transition-colors cursor-pointer neon-focus"
            >
              <Home className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
              <span>Home</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium text-rose-200 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 transition-colors cursor-pointer neon-focus"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        <CircularProgress
          percentage={agg.overall.percentage}
          target={target}
          size={156}
          strokeWidth={11}
          label="Aggregate"
        />
      </motion.section>

      {/* Attendance Personality Card */}
      <section
        className={`rounded-2xl p-5 sm:p-6 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${personalityAccent[personality.tone]}`}
        aria-label="Attendance Personality"
      >
        <div className="flex items-start gap-3.5">
          <Award className="w-6 h-6 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs opacity-90">
              <span>Attendance Personality</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{personality.rangeLabel}</span>
            </div>
            <h3 className="font-display text-xl font-bold text-white mt-0.5">
              {personality.title}
            </h3>
            <p className="text-xs sm:text-sm text-slate-200/90 mt-1">{personality.tagline}</p>
          </div>
        </div>
        <span className="font-mono text-xs text-slate-300 shrink-0 tabular-nums">
          90–100% Favourite · 75–89% Survivor · 50–74% Criminal · &lt;50% Tourist
        </span>
      </section>

      {/* 4-column KPI strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Key attendance metrics">
        <div className="glass-surface rounded-2xl p-5">
          <p className="text-xs text-slate-400">Overall Attendance</p>
          <p className="font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums mt-1.5">
            {agg.overall.percentage.toFixed(1)}%
          </p>
          <p className="text-xs text-slate-400 mt-1 tabular-nums">
            Target {target}%
          </p>
        </div>

        <div className="glass-surface rounded-2xl p-5">
          <p className="text-xs text-slate-400">Classes Attended</p>
          <p className="font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums mt-1.5">
            {agg.attendedClasses}
            <span className="text-base font-normal text-slate-400">/{agg.totalClasses}</span>
          </p>
          <p className="text-xs text-slate-400 mt-1 tabular-nums">
            {agg.totalClasses - agg.attendedClasses} total missed
          </p>
        </div>

        <div className="glass-surface rounded-2xl p-5">
          <p className="text-xs text-slate-400">Eligible Subjects</p>
          <p className="font-mono text-2xl sm:text-3xl font-bold text-emerald-300 tabular-nums mt-1.5">
            {agg.eligibleCount}
            <span className="text-base font-normal text-slate-400">/{subjects.length}</span>
          </p>
          <p className="text-xs text-slate-400 mt-1 inline-flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
            <span>Meeting {target}%</span>
          </p>
        </div>

        <div className="glass-surface rounded-2xl p-5">
          <p className="text-xs text-slate-400">Subjects Below Target</p>
          <p
            className={`font-mono text-2xl sm:text-3xl font-bold tabular-nums mt-1.5 ${
              agg.borderlineCount + agg.shortageCount > 0 ? 'text-rose-300' : 'text-sky-300'
            }`}
          >
            {agg.borderlineCount + agg.shortageCount}
          </p>
          <p className="text-xs text-slate-400 mt-1 inline-flex items-center gap-1">
            <AlertTriangle
              className={`w-3.5 h-3.5 ${
                agg.borderlineCount + agg.shortageCount > 0 ? 'text-amber-400' : 'text-sky-400'
              }`}
              aria-hidden="true"
            />
            <span>
              {agg.shortageCount > 0
                ? `${agg.shortageCount} critical`
                : agg.borderlineCount > 0
                  ? `${agg.borderlineCount} borderline`
                  : 'All clear'}
            </span>
          </p>
        </div>
      </section>

      {/* Subject-wise quick monitor */}
      <section className="glass-surface rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="font-display text-lg font-semibold text-white">
              Subject Breakdown
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Ordered from lowest percentage first so you can rescue critical courses.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('subjects')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-300 hover:text-sky-200 transition-colors cursor-pointer neon-focus"
          >
            <span>Manage All Subjects</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="divide-y divide-violet-500/15">
          {sortedByRisk.map((sub) => {
            const m = calculateAttendanceMetrics(sub.attendedClasses, sub.totalClasses, target);
            const subPersonality = getAttendancePersonality(m.percentage, sub.totalClasses);
            const barColor =
              m.status === 'eligible'
                ? 'from-violet-500 to-sky-400'
                : m.status === 'borderline'
                  ? 'from-violet-500 to-amber-400'
                  : 'from-violet-500 to-rose-400';

            return (
              <div
                key={sub.id}
                className="py-4 first:pt-0 last:pb-0 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    {sub.code && (
                      <span className="font-mono text-xs text-violet-300">{sub.code}</span>
                    )}
                    <span className="text-sm font-semibold text-white truncate">
                      {sub.name}
                    </span>
                    <span className="text-xs text-slate-500" aria-hidden="true">·</span>
                    <span className="text-xs text-slate-400 truncate">{sub.teacherName}</span>
                    <span className="text-xs text-slate-500" aria-hidden="true">·</span>
                    <StatusBadge status={m.status} label={m.statusLabel} />
                    {sub.totalClasses > 0 && (
                      <>
                        <span className="text-xs text-slate-500" aria-hidden="true">·</span>
                        <span className="text-xs text-violet-300">{subPersonality.title}</span>
                      </>
                    )}
                  </div>

                  {/* Progress Bar with 75% marker */}
                  <div className="relative h-2 w-full rounded-full bg-white/[0.06] overflow-visible">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${barColor} transition-all duration-500`}
                      style={{ width: `${Math.min(100, m.percentage)}%` }}
                    />
                    <div
                      className="absolute top-[-3px] bottom-[-3px] w-px bg-sky-300/70"
                      style={{ left: `${target}%` }}
                      title={`${target}% eligibility threshold`}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                    <span className="font-mono tabular-nums">
                      {sub.attendedClasses}/{sub.totalClasses} classes attended
                    </span>
                    <span>
                      {sub.totalClasses === 0
                        ? 'No sessions recorded yet'
                        : m.isEligible
                          ? m.safeBunks > 0
                            ? `Can safely miss ${m.safeBunks} ${m.safeBunks === 1 ? 'class' : 'classes'}`
                            : 'Zero bunk buffer left'
                          : `Attend ${m.classesNeeded} consecutive ${m.classesNeeded === 1 ? 'class' : 'classes'} to hit ${target}%`}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between lg:justify-end gap-3 shrink-0">
                  <span className="font-mono text-lg font-bold text-white tabular-nums w-16 text-left lg:text-right">
                    {m.percentage.toFixed(1)}%
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onLogClass(sub.id, true)}
                      title="Mark 1 class attended"
                      className="px-3 py-1.5 rounded-lg text-xs font-medium text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/25 transition-colors whitespace-nowrap cursor-pointer neon-focus"
                    >
                      + Attended
                    </button>
                    <button
                      type="button"
                      onClick={() => onLogClass(sub.id, false)}
                      title="Mark 1 class missed"
                      className="px-3 py-1.5 rounded-lg text-xs font-medium text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 transition-colors whitespace-nowrap cursor-pointer neon-focus"
                    >
                      + Missed
                    </button>
                    <button
                      type="button"
                      onClick={() => onSimulateSubject(sub.id)}
                      title="Open in Attendance Calculator"
                      className="p-2 rounded-lg text-slate-300 hover:text-sky-300 bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 transition-colors cursor-pointer neon-focus"
                      aria-label={`Simulate attendance for ${sub.name}`}
                    >
                      <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
