import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Flame,
  Loader2,
  RefreshCw,
  ShieldAlert,
  Siren,
  Sparkles,
  X,
} from 'lucide-react';
import { AttendancePersonality } from '../utils/attendanceMath';
import {
  ATTENDANCE_POLICE_LINES,
  LOADING_DRAMA_MESSAGES,
  ROAST_KANNADA_ENGLISH,
  ROAST_LOW_ATTENDANCE_ENGLISH,
  ROAST_SAFE_HIGH,
  USELESS_BUTTON_SURPRISES,
} from '../utils/funnyNotifications';

interface LoadingDramaOverlayProps {
  visible: boolean;
  onComplete: () => void;
}

export function LoadingDramaOverlay({ visible, onComplete }: LoadingDramaOverlayProps) {
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    if (!visible) {
      setStepIdx(0);
      return;
    }

    const t1 = window.setTimeout(() => setStepIdx(1), 750);
    const t2 = window.setTimeout(() => setStepIdx(2), 1500);
    const t3 = window.setTimeout(() => onComplete(), 2350);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [visible, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[70] bg-[#06040d]/90 backdrop-blur-xl flex items-center justify-center p-6"
          role="status"
          aria-live="polite"
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            className="glass-surface rounded-3xl max-w-md w-full p-8 text-center space-y-6"
          >
            <div className="w-14 h-14 rounded-2xl bg-violet-500/15 border border-violet-400/35 flex items-center justify-center mx-auto">
              <Loader2 className="w-7 h-7 text-sky-400 animate-spin" aria-hidden="true" />
            </div>

            <div className="space-y-2 min-h-[64px]">
              <p className="text-xs font-medium text-sky-300 tracking-wide">
                ATTENDANCE.exe Diagnostics
              </p>
              <AnimatePresence mode="wait">
                <motion.h2
                  key={stepIdx}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="font-display text-xl font-bold text-white"
                >
                  {LOADING_DRAMA_MESSAGES[stepIdx]}
                </motion.h2>
              </AnimatePresence>
            </div>

            <div className="h-2 w-full rounded-full bg-white/[0.08] overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 via-sky-400 to-violet-400"
                initial={{ width: '12%' }}
                animate={{ width: `${((stepIdx + 1) / LOADING_DRAMA_MESSAGES.length) * 100}%` }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>

            <button
              type="button"
              onClick={onComplete}
              className="text-xs text-slate-400 hover:text-white underline cursor-pointer"
            >
              Skip Drama
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface AttendancePolicePopupProps {
  visible: boolean;
  message: string;
  kanglishLine: string;
  onDismiss: () => void;
  onOpenRoast?: () => void;
}

export function AttendancePolicePopup({
  visible,
  message,
  kanglishLine,
  onDismiss,
  onOpenRoast,
}: AttendancePolicePopupProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.94 }}
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
            x: [0, -6, 6, -4, 4, 0],
          }}
          exit={{ opacity: 0, y: 16, scale: 0.95 }}
          transition={{ duration: 0.4 }}
          role="alert"
          className="fixed bottom-5 right-5 z-50 w-[calc(100vw-2.5rem)] max-w-sm glass-surface rounded-2xl p-5 border border-rose-500/45 shadow-[0_16px_48px_-12px_rgba(244,63,94,0.45)]"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-rose-500/20 border border-rose-400/35 flex items-center justify-center shrink-0 mt-0.5">
                <Siren className="w-5 h-5 text-rose-300" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-rose-300">
                  Attendance Police Alert
                </p>
                <p className="text-sm font-semibold text-white leading-snug">
                  {message}
                </p>
                <p className="text-xs text-violet-200/90 italic">
                  {kanglishLine}
                </p>
                {onOpenRoast && (
                  <button
                    type="button"
                    onClick={onOpenRoast}
                    className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-sky-300 hover:text-sky-200 underline cursor-pointer"
                  >
                    <span>Roast My Attendance</span>
                  </button>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={onDismiss}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
              aria-label="Dismiss Attendance Police alert"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface RoastModalProps {
  visible: boolean;
  percentage: number;
  totalClasses: number;
  personality: AttendancePersonality;
  onClose: () => void;
  onPlayRoastSound: () => void;
}

export function RoastModal({
  visible,
  percentage,
  totalClasses,
  personality,
  onClose,
  onPlayRoastSound,
}: RoastModalProps) {
  const [roastIdx, setRoastIdx] = useState(0);
  const [kanIdx, setKanIdx] = useState(0);

  const isLow = totalClasses > 0 && percentage < 75;
  const englishRoast =
    totalClasses === 0
      ? 'Zero classes added yet — add a subject so the roast engine can judge you!'
      : isLow
        ? ROAST_LOW_ATTENDANCE_ENGLISH[roastIdx % ROAST_LOW_ATTENDANCE_ENGLISH.length]
        : ROAST_SAFE_HIGH[roastIdx % ROAST_SAFE_HIGH.length];

  const kanglishRoast =
    totalClasses === 0
      ? 'Classes add maadi guru, system wait maadtha ide!'
      : isLow
        ? ROAST_KANNADA_ENGLISH[kanIdx % ROAST_KANNADA_ENGLISH.length]
        : '75%+ maintain maadidira — sakkath discipline guru!';

  const handleNextRoast = () => {
    setRoastIdx((v) => v + 1);
    setKanIdx((v) => v + 1);
    onPlayRoastSound();
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="roast-modal-title"
        >
          <motion.div
            initial={{ scale: 0.93, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="glass-surface rounded-3xl w-full max-w-lg p-6 sm:p-8 space-y-5 border border-violet-400/30"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center shrink-0">
                  <Flame className="w-5 h-5 text-amber-300" aria-hidden="true" />
                </div>
                <div>
                  <h2 id="roast-modal-title" className="font-display text-xl font-bold text-white">
                    Roast My Attendance
                  </h2>
                  <p className="text-xs text-slate-400 font-mono tabular-nums">
                    Overall: {percentage.toFixed(1)}% · {personality.title}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                aria-label="Close roast modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="glass-surface-subtle rounded-2xl p-4 space-y-1.5">
                <p className="text-xs font-medium text-sky-300">English Roast</p>
                <p className="text-base font-semibold text-white leading-snug">
                  &ldquo;{englishRoast}&rdquo;
                </p>
              </div>

              <div className="glass-surface-subtle rounded-2xl p-4 space-y-1.5">
                <p className="text-xs font-medium text-violet-300">Kannada + English Roast</p>
                <p className="text-base font-semibold text-white leading-snug">
                  &ldquo;{kanglishRoast}&rdquo;
                </p>
              </div>

              {isLow && (
                <p className="text-xs text-rose-300 flex items-center gap-2 pt-1">
                  <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{ATTENDANCE_POLICE_LINES[roastIdx % ATTENDANCE_POLICE_LINES.length]}</span>
                </p>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={handleNextRoast}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-sky-500 hover:from-violet-500 hover:to-sky-400 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>Roast Me Again</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-slate-300 hover:text-white bg-white/[0.05] hover:bg-white/[0.1] cursor-pointer"
              >
                I Accept My Fate
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface UselessButtonModalProps {
  visible: boolean;
  clickCount: number;
  onClose: () => void;
}

export function UselessButtonModal({
  visible,
  clickCount,
  onClose,
}: UselessButtonModalProps) {
  const surprise =
    USELESS_BUTTON_SURPRISES[(Math.max(1, clickCount) - 1) % USELESS_BUTTON_SURPRISES.length];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[65] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="useless-modal-title"
        >
          <motion.div
            initial={{ scale: 0.9, rotate: -2 }}
            animate={{ scale: 1, rotate: [0, -2, 2, -1, 0] }}
            exit={{ scale: 0.94, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="glass-surface rounded-3xl max-w-md w-full p-6 sm:p-8 text-center space-y-4 border border-sky-400/35"
          >
            <div className="w-12 h-12 rounded-2xl bg-sky-500/15 border border-sky-400/35 flex items-center justify-center mx-auto">
              <Sparkles className="w-6 h-6 text-sky-300" aria-hidden="true" />
            </div>
            <p className="font-mono text-xs text-violet-300 tabular-nums">
              Disobedience count: {clickCount}
            </p>
            <h2 id="useless-modal-title" className="font-display text-xl font-bold text-white">
              {surprise.title}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">{surprise.body}</p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-sky-500 hover:from-violet-500 hover:to-sky-400 cursor-pointer"
            >
              Okay, Sorry!
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
