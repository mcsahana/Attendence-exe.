import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Bot,
  MessageSquareText,
  RotateCcw,
  Send,
  Sparkles,
  User,
} from 'lucide-react';
import { StudentProfile, Subject } from '../types/attendance';
import {
  calculateAggregateMetrics,
  calculateAttendanceMetrics,
  getAttendancePersonality,
} from '../utils/attendanceMath';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

interface KanglishChatPageProps {
  student: StudentProfile;
  subjects: Subject[];
  onPlayClick: () => void;
  onPlayReply: () => void;
}

const SAMPLE_SUGGESTIONS = [
  'Nanna hesaru Archana',
  'Oota aaytha?',
  'Nanna attendance 50 ide',
  'Swalpa help maadi',
  'En madthidiya?',
  'Naale class bunk maadbahuda?',
  '75% ge eshtu class attend maadbeku?',
  'Nanna subjects status heli guru',
];

export function KanglishChatPage({
  student,
  subjects,
  onPlayClick,
  onPlayReply,
}: KanglishChatPageProps) {
  const target = student.targetPercentage || 75;
  const agg = useMemo(() => calculateAggregateMetrics(subjects, target), [subjects, target]);
  const personality = useMemo(
    () => getAttendancePersonality(agg.overall.percentage, agg.totalClasses),
    [agg]
  );

  const initialGreeting = useMemo<ChatMessage>(() => {
    const pct = agg.overall.percentage.toFixed(1);
    const intro =
      agg.totalClasses === 0
        ? `Namaskara ${student.name}! Naanu Guru Bot. Kannada alli English letters use maadi type maadi (example: "Swalpa help maadi" or "Oota aaytha?"). Subjects add maadidmele nimma attendance kooda check maadona!`
        : agg.overall.isEligible
          ? `Namaskara ${student.name}! Nimma overall attendance ${pct}% ide (${personality.title}) — sakkath guru! En aadru kelbeka? Kannada-English alli type maadi!`
          : `Ayyo ${student.name}! Nimma attendance ${pct}% ide (${personality.title}) — Attendance Police huduktha iddare! Tension beda, Kannada-English alli maathadona, swalpa help maadthini.`;

    return {
      id: 'welcome-msg',
      role: 'model',
      text: intro,
    };
  }, [student.name, agg.totalClasses, agg.overall.percentage, agg.overall.isEligible, personality.title]);

  const [messages, setMessages] = useState<ChatMessage[]>([initialGreeting]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const buildContextPayload = () => ({
    studentName: student.name,
    registerNumber: student.registerNumber,
    targetPercentage: target,
    overallPercentage: agg.overall.percentage,
    attendedClasses: agg.attendedClasses,
    totalClasses: agg.totalClasses,
    personality: personality.title,
    safeBunks: agg.overall.safeBunks,
    classesNeeded: agg.overall.classesNeeded,
    subjects: subjects.map((sub) => {
      const m = calculateAttendanceMetrics(sub.attendedClasses, sub.totalClasses, target);
      return {
        name: sub.name,
        code: sub.code,
        teacherName: sub.teacherName,
        attended: sub.attendedClasses,
        total: sub.totalClasses,
        percentage: m.percentage,
        safeBunks: m.safeBunks,
        classesNeeded: m.classesNeeded,
      };
    }),
  });

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || loading) return;

    onPlayClick();
    setError('');

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory
            .filter((m) => m.id !== 'welcome-msg')
            .map((m) => ({ role: m.role, text: m.text })),
          context: buildContextPayload(),
        }),
      });

      const data = (await res.json()) as { reply?: string; error?: string };

      if (!res.ok || !data.reply) {
        throw new Error(data.error || 'Could not get a reply from Guru Bot.');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          role: 'model',
          text: data.reply!,
        },
      ]);
      onPlayReply();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleReset = () => {
    onPlayClick();
    setMessages([initialGreeting]);
    setError('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Main Chat Container */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="lg:col-span-8 glass-surface rounded-3xl flex flex-col h-[calc(100vh-11rem)] min-h-[540px] max-h-[760px] overflow-hidden"
      >
        {/* Chat Top Bar */}
        <div className="px-6 py-4 border-b border-violet-500/15 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-600/30 to-sky-500/30 border border-violet-400/35 flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5 text-sky-300" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-lg font-semibold text-white truncate">
                Guru Bot · Kannada-English Chat
              </h2>
              <p className="text-xs text-slate-400 truncate">
                Type Kannada in English letters (no Kannada keyboard needed) · {agg.overall.percentage.toFixed(1)}% overall
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>New Chat</span>
          </button>
        </div>

        {/* Message History */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-4">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18 }}
                className={`flex items-end gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="w-7 h-7 rounded-xl bg-violet-600/25 border border-violet-400/30 flex items-center justify-center shrink-0">
                    <Bot className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
                  </div>
                )}

                <div
                  className={`max-w-[82%] sm:max-w-[74%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    isUser
                      ? 'bg-gradient-to-r from-violet-600 to-sky-500 text-white rounded-br-md shadow-[0_6px_24px_-8px_rgba(56,189,248,0.5)]'
                      : 'glass-surface-subtle text-slate-100 border border-violet-500/20 rounded-bl-md'
                  }`}
                >
                  {msg.text}
                </div>

                {isUser && (
                  <div className="w-7 h-7 rounded-xl bg-sky-500/20 border border-sky-400/30 flex items-center justify-center shrink-0">
                    <User className="w-3.5 h-3.5 text-sky-200" aria-hidden="true" />
                  </div>
                )}
              </motion.div>
            );
          })}

          {loading && (
            <div className="flex items-end gap-2.5 justify-start">
              <div className="w-7 h-7 rounded-xl bg-violet-600/25 border border-violet-400/30 flex items-center justify-center shrink-0">
                <Bot className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
              </div>
              <div className="glass-surface-subtle rounded-2xl rounded-bl-md px-4 py-3 text-xs text-slate-300 border border-violet-500/20">
                Guru Bot type maadtha iddane...
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-2xl bg-rose-500/12 border border-rose-500/30 px-4 py-3 text-xs text-rose-200 flex items-center justify-between gap-3"
            >
              <span>{error}</span>
              <button
                type="button"
                onClick={() => {
                  const lastUser = [...messages].reverse().find((m) => m.role === 'user');
                  if (lastUser) {
                    setMessages((prev) => prev.slice(0, -1));
                    void sendMessage(lastUser.text);
                  }
                }}
                className="underline font-semibold text-white shrink-0 cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}

          <div ref={scrollEndRef} />
        </div>

        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          className="p-4 border-t border-violet-500/15 bg-[#090614]/75 flex items-center gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type Kanglish or English... e.g. 'Swalpa help maadi' or 'Oota aaytha?'"
            disabled={loading}
            className="flex-1 px-4 py-3 rounded-xl bg-[#0c081a] border border-violet-500/25 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-sky-500 hover:from-violet-500 hover:to-sky-400 disabled:opacity-40 transition-all cursor-pointer shrink-0 neon-focus"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </motion.section>

      {/* Right Column: Sample Transliteration Suggestions + Guide */}
      <aside className="lg:col-span-4 space-y-5">
        <div className="glass-surface rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <MessageSquareText className="w-4 h-4 text-sky-400" aria-hidden="true" />
            <h3 className="font-display text-base font-semibold text-white">
              Try Sample Messages
            </h3>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Click any Kanglish or mixed Kannada-English prompt below to test Guru Bot immediately:
          </p>

          <div className="flex flex-wrap gap-2">
            {SAMPLE_SUGGESTIONS.map((sample) => (
              <button
                key={sample}
                type="button"
                disabled={loading}
                onClick={() => void sendMessage(sample)}
                className="text-left px-3 py-2 rounded-xl text-xs font-medium text-slate-200 hover:text-white bg-white/[0.04] hover:bg-violet-600/25 border border-violet-500/20 hover:border-sky-400/40 transition-colors cursor-pointer disabled:opacity-50"
              >
                {sample}
              </button>
            ))}
          </div>
        </div>

        <div className="glass-surface rounded-3xl p-6 space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-violet-300" aria-hidden="true" />
            <h3 className="font-display text-base font-semibold text-white">
              How Kanglish Mode Works
            </h3>
          </div>
          <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
            <li>• Type Kannada words naturally in English letters — no Kannada keyboard needed.</li>
            <li>• Mix Kannada &amp; English freely (e.g., &ldquo;Nanna attendance 50 ide, en maadli?&rdquo;).</li>
            <li>• Guru Bot reads your live dashboard subjects and gives accurate 75% math with funny replies.</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
