import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  BellRing,
  Check,
  CheckCheck,
  Copy,
  Flame,
  PartyPopper,
  RefreshCw,
  ShieldAlert,
  Siren,
  Sparkles,
} from 'lucide-react';
import { NotificationTone, StudentProfile, Subject } from '../types/attendance';
import {
  EXCUSE_ROULETTE_LINES,
  ROAST_KANNADA_ENGLISH,
  generateFunnyNotifications,
} from '../utils/funnyNotifications';

interface NotificationsPageProps {
  student: StudentProfile;
  subjects: Subject[];
  readIds: string[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: (ids: string[]) => void;
  onOpenRoast: () => void;
  onSummonPolice: () => void;
  onOpenChat: () => void;
}

type ToneFilter = 'all' | NotificationTone;

export function NotificationsPage({
  student,
  subjects,
  readIds,
  onMarkRead,
  onMarkAllRead,
  onOpenRoast,
  onSummonPolice,
  onOpenChat,
}: NotificationsPageProps) {
  const [toneFilter, setToneFilter] = useState<ToneFilter>('all');
  const [excuseIdx, setExcuseIdx] = useState(0);
  const [kanglishIdx, setKanglishIdx] = useState(0);
  const [copiedExcuse, setCopiedExcuse] = useState(false);

  const notifications = useMemo(() => {
    return generateFunnyNotifications(subjects, student).map((n) => ({
      ...n,
      read: readIds.includes(n.id),
    }));
  }, [subjects, student, readIds]);

  const filtered = useMemo(() => {
    if (toneFilter === 'all') return notifications;
    return notifications.filter((n) => n.tone === toneFilter);
  }, [notifications, toneFilter]);

  const unreadIds = notifications.filter((n) => !n.read).map((n) => n.id);
  const currentExcuse = EXCUSE_ROULETTE_LINES[excuseIdx];
  const currentKanglish = ROAST_KANNADA_ENGLISH[kanglishIdx];

  const handleNextExcuse = () => {
    setExcuseIdx((prev) => (prev + 1) % EXCUSE_ROULETTE_LINES.length);
    setCopiedExcuse(false);
  };

  const handleCopyExcuse = async () => {
    try {
      await navigator.clipboard.writeText(currentExcuse);
      setCopiedExcuse(true);
      setTimeout(() => setCopiedExcuse(false), 1800);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const toneIcon = (tone: NotificationTone) => {
    switch (tone) {
      case 'critical':
        return <ShieldAlert className="w-4 h-4 text-rose-300 shrink-0" aria-hidden="true" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />;
      case 'celebration':
        return <PartyPopper className="w-4 h-4 text-emerald-300 shrink-0" aria-hidden="true" />;
      case 'meme':
        return <Sparkles className="w-4 h-4 text-sky-300 shrink-0" aria-hidden="true" />;
    }
  };

  const toneLabel: Record<NotificationTone, string> = {
    critical: 'Attendance Police',
    warning: 'Borderline',
    celebration: 'Safe Flex',
    meme: 'Campus Roast',
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Main Feed */}
      <div className="lg:col-span-8 space-y-5">
        <div className="glass-surface rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#090614]/80 border border-violet-500/20">
            {(
              [
                { id: 'all', label: 'All Alerts' },
                { id: 'critical', label: 'Police' },
                { id: 'warning', label: 'Borderline' },
                { id: 'celebration', label: 'Safe Flex' },
                { id: 'meme', label: 'Roasts' },
              ] as { id: ToneFilter; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setToneFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  toneFilter === tab.id
                    ? 'bg-violet-600/40 text-white border border-violet-400/35'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenRoast}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-violet-600 to-sky-500 hover:from-violet-500 hover:to-sky-400 cursor-pointer whitespace-nowrap"
            >
              <Flame className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Roast Me</span>
            </button>
            <button
              type="button"
              onClick={onSummonPolice}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-200 bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 cursor-pointer whitespace-nowrap"
            >
              <Siren className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Police Alert</span>
            </button>
            {unreadIds.length > 0 && (
              <button
                type="button"
                onClick={() => onMarkAllRead(unreadIds)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-sky-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 transition-colors cursor-pointer whitespace-nowrap"
              >
                <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Mark Read</span>
              </button>
            )}
          </div>
        </div>

        <div className="space-y-3">
          {filtered.length === 0 ? (
            <div className="glass-surface rounded-3xl p-8 text-center">
              <BellRing className="w-8 h-8 text-violet-300 mx-auto mb-3" aria-hidden="true" />
              <p className="text-base font-semibold text-white">No alerts in this category</p>
              <p className="text-xs text-slate-400 mt-1">
                Switch filters or add subjects to generate personalized attendance humor.
              </p>
            </div>
          ) : (
            filtered.map((item, idx) => (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: Math.min(idx * 0.03, 0.18) }}
                className={`glass-surface rounded-2xl p-5 sm:p-6 transition-opacity ${
                  item.read ? 'opacity-75' : 'opacity-100'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      {toneIcon(item.tone)}
                      <span className="font-medium text-slate-200">{toneLabel[item.tone]}</span>
                      {item.subjectName && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-violet-300 truncate">{item.subjectName}</span>
                        </>
                      )}
                      {!item.read && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-sky-300 font-medium">Unread</span>
                        </>
                      )}
                    </div>

                    <h3 className="font-display text-base sm:text-lg font-semibold text-white">
                      {item.title}
                    </h3>

                    <p className="text-sm text-slate-300 leading-relaxed">{item.message}</p>

                    <p className="text-xs text-violet-300/90 italic pt-1">{item.quips}</p>
                  </div>

                  {!item.read && (
                    <button
                      type="button"
                      onClick={() => onMarkRead(item.id)}
                      title="Mark as read"
                      className="p-2 rounded-lg text-slate-300 hover:text-emerald-300 bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 transition-colors shrink-0 cursor-pointer"
                      aria-label={`Mark "${item.title}" as read`}
                    >
                      <Check className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </motion.article>
            ))
          )}
        </div>
      </div>

      {/* Side Utilities: Kannada + English Roast Box & Excuse Generator */}
      <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
        <div className="glass-surface rounded-3xl p-6 space-y-4">
          <div>
            <p className="text-xs font-medium text-violet-300">Desi Campus Special</p>
            <h3 className="font-display text-lg font-semibold text-white mt-1">
              Kannada + English Roasts
            </h3>
          </div>
          <div className="glass-surface-subtle rounded-2xl p-4 min-h-[88px] flex items-center">
            <p className="text-sm font-medium text-white leading-relaxed">
              &ldquo;{currentKanglish}&rdquo;
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setKanglishIdx((i) => (i + 1) % ROAST_KANNADA_ENGLISH.length)}
              className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold text-white bg-violet-600/80 hover:bg-violet-500 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Next Roast</span>
            </button>
            <button
              type="button"
              onClick={onOpenChat}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-sky-200 bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/30 transition-colors cursor-pointer"
            >
              <span>Open Chatbot</span>
            </button>
          </div>
        </div>

        <div className="glass-surface rounded-3xl p-6 space-y-4">
          <div>
            <p className="text-xs font-medium text-sky-300">8:30 AM Lecture Survival Kit</p>
            <h3 className="font-display text-lg font-semibold text-white mt-1">
              Excuse Generator
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Use strictly for entertainment — showing up still works better for your 75% ratio.
            </p>
          </div>

          <div className="glass-surface-subtle rounded-2xl p-4 min-h-[96px] flex items-center">
            <p className="text-sm text-slate-100 leading-relaxed">&ldquo;{currentExcuse}&rdquo;</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleNextExcuse}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-violet-600 to-sky-500 hover:from-violet-500 hover:to-sky-400 transition-all cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>New Excuse</span>
            </button>
            <button
              type="button"
              onClick={handleCopyExcuse}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-200 bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 transition-colors cursor-pointer"
            >
              {copiedExcuse ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
