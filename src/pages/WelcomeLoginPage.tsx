import { FormEvent, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  Calculator,
  CheckCircle2,
  LayoutDashboard,
  LogOut,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { StudentProfile } from '../types/attendance';
import { DEFAULT_TARGET_PERCENTAGE } from '../utils/attendanceMath';

interface WelcomeLoginPageProps {
  existingSubjectCount: number;
  activeStudent?: StudentProfile | null;
  focusLogin?: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onPlayClick: () => void;
  onUselessClick: () => void;
  onReturnToDashboard?: () => void;
  onLogout?: () => void;
  onLogin: (
    profile: {
      name: string;
      registerNumber: string;
      department?: string;
      semester?: string;
      targetPercentage: number;
    },
    withSampleData: boolean
  ) => void;
}

export function WelcomeLoginPage({
  existingSubjectCount,
  activeStudent,
  focusLogin,
  soundEnabled,
  onToggleSound,
  onPlayClick,
  onUselessClick,
  onReturnToDashboard,
  onLogout,
  onLogin,
}: WelcomeLoginPageProps) {
  const [name, setName] = useState('');
  const [registerNumber, setRegisterNumber] = useState('');
  const [department, setDepartment] = useState('');
  const [semester, setSemester] = useState('');
  const [targetPercentage, setTargetPercentage] = useState(DEFAULT_TARGET_PERCENTAGE);
  const [preloadSample, setPreloadSample] = useState(existingSubjectCount === 0);
  const [imgError, setImgError] = useState(false);
  const [error, setError] = useState('');
  const [verificationStep, setVerificationStep] = useState<0 | 1>(0);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (focusLogin && !activeStudent) {
      nameInputRef.current?.focus();
    }
  }, [focusLogin, activeStudent]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedReg = registerNumber.trim();

    if (!trimmedName) {
      setError('Please enter your full name.');
      return;
    }
    if (!trimmedReg || trimmedReg.length < 3) {
      setError('Please enter a valid register number (at least 3 characters).');
      return;
    }

    setError('');
    onPlayClick();

    // Dramatic Login: require two clicks with suspicious verification prompt
    if (verificationStep === 0) {
      setVerificationStep(1);
      return;
    }

    onLogin(
      {
        name: trimmedName,
        registerNumber: trimmedReg,
        department: department.trim(),
        semester: semester.trim(),
        targetPercentage,
      },
      preloadSample
    );
  };

  return (
    <div className="min-h-screen app-backdrop text-slate-100 flex flex-col justify-between">
      {/* Top minimal brand bar */}
      <header className="w-full max-w-6xl mx-auto px-6 py-6 flex items-center justify-between gap-6">
        <span className="font-display text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0">
          ATTENDANCE<span className="text-sky-400">.exe</span>
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleSound}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-300 hover:text-white bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 transition-colors cursor-pointer whitespace-nowrap neon-focus"
            aria-label={soundEnabled ? 'Mute sound effects' : 'Unmute sound effects'}
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            )}
            <span>{soundEnabled ? 'Sound On' : 'Muted'}</span>
          </button>
        </div>
      </header>

      {/* Main 2-column split */}
      <main className="w-full max-w-6xl mx-auto px-6 py-6 lg:py-10 flex-1 flex items-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 w-full items-stretch">
          {/* Left Showcase Column */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 glass-surface rounded-3xl overflow-hidden flex flex-col justify-between"
          >
            <div className="p-8 sm:p-10 space-y-5">
              <p className="text-xs font-medium text-sky-300 tracking-wide">
                75% Survival & Bunk Intelligence System
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.12]">
                Stay clear of the 75% attendance cliff.
              </h1>
              <p className="text-base text-slate-300 leading-relaxed max-w-xl">
                Accurate subject-wise calculations paired with ruthless English & Kannada roasts, Attendance Police alerts, and a what-if bunk simulator.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="glass-surface-subtle rounded-2xl p-4">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 mb-2" aria-hidden="true" />
                  <p className="text-sm font-semibold text-white">Exact 75% Math</p>
                  <p className="text-xs text-slate-400 mt-1">Instant safe-bunk or recovery counts</p>
                </div>
                <div className="glass-surface-subtle rounded-2xl p-4">
                  <Calculator className="w-4 h-4 text-sky-400 mb-2" aria-hidden="true" />
                  <p className="text-sm font-semibold text-white">Personality Tiers</p>
                  <p className="text-xs text-slate-400 mt-1">From Principal&apos;s Favourite to Tourist</p>
                </div>
                <div className="glass-surface-subtle rounded-2xl p-4">
                  <Sparkles className="w-4 h-4 text-violet-400 mb-2" aria-hidden="true" />
                  <p className="text-sm font-semibold text-white">Attendance Police</p>
                  <p className="text-xs text-slate-400 mt-1">English & Kannada roasts when low</p>
                </div>
              </div>
            </div>

            <div className="relative h-56 sm:h-64 w-full overflow-hidden border-t border-violet-500/15 bg-[#0b0718]">
              {!imgError ? (
                <img
                  src="/src/assets/images/welcome_obsidian_prism_1796364036633.jpg"
                  alt="Futuristic obsidian glass geometric prisms with neon violet and electric blue rim lighting"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-violet-950/60 via-[#0b0718] to-sky-950/50">
                  <ShieldCheck className="w-12 h-12 text-violet-400/70" aria-hidden="true" />
                </div>
              )}
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#090614] via-transparent to-[#120d22]/40 pointer-events-none"
                aria-hidden="true"
              />
            </div>
          </motion.section>

          {/* Right Dramatic Student Login Card (or Active Session Card when visiting Home) */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 glass-surface rounded-3xl p-8 sm:p-10 flex flex-col justify-center"
          >
            {activeStudent ? (
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-medium text-sky-300">Signed In Session</p>
                  <h2 className="font-display text-2xl font-bold text-white mt-1">
                    Welcome back, {activeStudent.name}
                  </h2>
                  <p className="font-mono text-xs text-violet-300 mt-1">
                    {activeStudent.registerNumber}
                    {activeStudent.department ? ` · ${activeStudent.department}` : ''}
                    {activeStudent.semester ? ` · ${activeStudent.semester}` : ''}
                  </p>
                </div>

                <p className="text-sm text-slate-300 leading-relaxed">
                  You are viewing the Welcome home page. Return to your Student Dashboard anytime or log out to switch to another student account.
                </p>

                <div className="space-y-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onPlayClick();
                      onReturnToDashboard?.();
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-sky-500 hover:from-violet-500 hover:to-sky-400 transition-all shadow-[0_0_28px_-6px_rgba(139,92,246,0.75)] cursor-pointer neon-focus"
                  >
                    <LayoutDashboard className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Return to Dashboard</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onPlayClick();
                      onLogout?.();
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-medium text-rose-200 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 transition-colors cursor-pointer neon-focus"
                  >
                    <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Logout to Student Login</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
            <div className="mb-7">
              <h2 className="font-display text-2xl font-bold text-white">Student Sign In</h2>
              <p className="text-sm text-slate-400 mt-1.5">
                Enter your details to open your subject dashboard.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label htmlFor="student-name" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Student Name
                </label>
                <input
                  ref={nameInputRef}
                  id="student-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (verificationStep === 1) setVerificationStep(0);
                  }}
                  placeholder="e.g. Aarav Sharma"
                  autoComplete="name"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#090614]/80 border border-violet-500/25 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label htmlFor="register-number" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Register Number
                </label>
                <input
                  id="register-number"
                  type="text"
                  value={registerNumber}
                  onChange={(e) => {
                    setRegisterNumber(e.target.value);
                    if (verificationStep === 1) setVerificationStep(0);
                  }}
                  placeholder="e.g. 22BCE1048"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#090614]/80 border border-violet-500/25 font-mono text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none transition-colors uppercase"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="department" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Department (Optional)
                  </label>
                  <input
                    id="department"
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="e.g. CSE"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090614]/80 border border-violet-500/25 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label htmlFor="semester" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Semester (Optional)
                  </label>
                  <input
                    id="semester"
                    type="text"
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    placeholder="e.g. Sem 5"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#090614]/80 border border-violet-500/25 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="target-pct" className="text-xs font-medium text-slate-300">
                    Minimum Attendance Requirement
                  </label>
                  <span className="font-mono text-xs font-semibold text-sky-300 tabular-nums">
                    {targetPercentage}%
                  </span>
                </div>
                <input
                  id="target-pct"
                  type="range"
                  min={60}
                  max={90}
                  step={5}
                  value={targetPercentage}
                  onChange={(e) => setTargetPercentage(Number(e.target.value))}
                  className="w-full accent-violet-500 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] font-mono text-slate-500 mt-1">
                  <span>60%</span>
                  <span>75% Standard</span>
                  <span>90%</span>
                </div>
              </div>

              {existingSubjectCount === 0 && (
                <label className="flex items-start gap-3 pt-1 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={preloadSample}
                    onChange={(e) => setPreloadSample(e.target.checked)}
                    className="mt-0.5 rounded border-violet-500/40 bg-[#090614] text-violet-500 focus:ring-sky-400"
                  />
                  <span className="text-xs text-slate-300 leading-relaxed">
                    Start with 5 sample college subjects so I can explore right away (editable anytime).
                  </span>
                </label>
              )}

              {/* Dramatic Login Step 1 Interrogation Banner */}
              {verificationStep === 1 && !error && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, x: -4 }}
                  animate={{ opacity: 1, scale: 1, x: [0, -5, 5, -3, 3, 0] }}
                  transition={{ duration: 0.35 }}
                  className="rounded-xl bg-amber-500/12 border border-amber-400/35 px-4 py-3 space-y-1"
                >
                  <p className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Identity verification... Are you really a student?</span>
                  </p>
                  <p className="text-xs text-slate-300">
                    The system spotted &ldquo;{name.trim()}&rdquo; trying to log in. Click one more time to swear you actually attend this college.
                  </p>
                </motion.div>
              )}

              {error && (
                <p
                  role="alert"
                  className="text-xs font-medium text-rose-300 bg-rose-500/10 border border-rose-500/25 rounded-xl px-3.5 py-2.5 flex items-center gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </p>
              )}

              <button
                type="submit"
                className={`w-full mt-2 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white transition-all duration-150 cursor-pointer neon-focus ${
                  verificationStep === 1
                    ? 'bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 shadow-[0_0_28px_-6px_rgba(245,158,11,0.7)]'
                    : 'bg-gradient-to-r from-violet-600 to-sky-500 hover:from-violet-500 hover:to-sky-400 shadow-[0_0_28px_-6px_rgba(139,92,246,0.75)]'
                }`}
              >
                <span>
                  {verificationStep === 1 ? 'Yes, I Actually Go Here — Enter' : 'Open Dashboard'}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </form>
              </>
            )}
          </motion.section>
        </div>
      </main>

      <footer className="w-full max-w-6xl mx-auto px-6 py-5 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-4">
        <span>ATTENDANCE.exe · 75% is not a suggestion</span>
        <button
          type="button"
          onClick={onUselessClick}
          className="text-[11px] px-2.5 py-1 rounded-lg bg-white/[0.03] hover:bg-rose-500/15 text-slate-400 hover:text-rose-200 border border-white/10 transition-colors cursor-pointer"
        >
          Don&apos;t Click Me
        </button>
      </footer>
    </div>
  );
}
