import { ReactNode, useState } from 'react';
import {
  Bell,
  BookOpen,
  Calculator,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  Plus,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AppPage, StudentProfile } from '../types/attendance';

interface AppShellProps {
  currentPage: AppPage;
  onNavigate: (page: AppPage) => void;
  student: StudentProfile;
  unreadNotifications: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onUselessClick: () => void;
  onLogout: () => void;
  children: ReactNode;
}

const NAV_ITEMS: { id: AppPage; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'welcome', label: 'Home', icon: Home },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'subjects', label: 'Subject Details', icon: BookOpen },
  { id: 'add-subject', label: 'Add Subject', icon: Plus },
  { id: 'calculator', label: 'Calculator', icon: Calculator },
  { id: 'notifications', label: 'Funny Alerts', icon: Bell },
  { id: 'chat', label: 'Kanglish Chat', icon: MessageCircle },
];

const PAGE_TITLES: Record<AppPage, string> = {
  welcome: 'Welcome',
  dashboard: 'Student Dashboard',
  subjects: 'Subject-Wise Attendance',
  'add-subject': 'Add Subject',
  calculator: 'Attendance Calculator',
  notifications: 'Funny Notifications',
  chat: 'Kannada-English Chatbot',
};

export function AppShell({
  currentPage,
  onNavigate,
  student,
  unreadNotifications,
  soundEnabled,
  onToggleSound,
  onUselessClick,
  onLogout,
  children,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (page: AppPage) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen app-backdrop text-slate-100 flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-violet-500/15 bg-[#090614]/85 backdrop-blur-xl sticky top-0 h-screen">
        <div className="px-6 py-5 border-b border-violet-500/15">
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className="text-left focus-visible:outline-2 focus-visible:outline-sky-400 rounded-md"
          >
            <span className="font-display text-xl font-bold tracking-tight text-white whitespace-nowrap">
              ATTENDANCE<span className="text-sky-400">.exe</span>
            </span>
          </button>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors duration-150 whitespace-nowrap neon-focus ${
                  active
                    ? 'bg-violet-600/20 text-white border border-violet-400/35 shadow-[0_0_24px_-8px_rgba(139,92,246,0.65)]'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] border border-transparent'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${active ? 'text-sky-400' : 'text-slate-400'}`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'notifications' && unreadNotifications > 0 && (
                  <span className="font-mono text-xs text-sky-300 tabular-nums shrink-0">
                    {unreadNotifications}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-violet-500/15 space-y-3">
          <div className="px-2">
            <p className="text-sm font-semibold text-white truncate">{student.name}</p>
            <p className="font-mono text-xs text-violet-300/80 truncate mt-0.5">
              {student.registerNumber}
              {student.semester ? ` · ${student.semester}` : ''}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleSound}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 transition-colors whitespace-nowrap cursor-pointer neon-focus"
              aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            >
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-sky-400 shrink-0" aria-hidden="true" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
              )}
              <span>{soundEnabled ? 'Sound On' : 'Muted'}</span>
            </button>

            <button
              type="button"
              onClick={onLogout}
              title="Logout to Student Login"
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-rose-200 hover:text-white bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 transition-colors whitespace-nowrap cursor-pointer neon-focus"
              aria-label="Logout"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>

          {/* Tiny Useless Button */}
          <button
            type="button"
            onClick={onUselessClick}
            className="w-full py-1.5 px-2 rounded-lg text-[11px] font-medium text-slate-500 hover:text-rose-200 bg-transparent hover:bg-rose-500/10 border border-white/5 hover:border-rose-500/30 transition-colors cursor-pointer"
          >
            Don&apos;t Click Me
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-violet-500/15 bg-[#070511]/80 backdrop-blur-xl">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="lg:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 neon-focus"
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
              <div className="min-w-0">
                <h1 className="font-display text-base sm:text-lg font-semibold text-white truncate">
                  {PAGE_TITLES[currentPage]}
                </h1>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-2 text-xs text-slate-400 whitespace-nowrap">
              <span className="text-slate-200 font-medium truncate max-w-[160px]">{student.name}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-violet-300">{student.registerNumber}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">Target {student.targetPercentage}%</span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onToggleSound}
                className="lg:hidden p-2 rounded-xl text-slate-300 hover:text-white bg-white/[0.05] border border-white/10 cursor-pointer"
                aria-label={soundEnabled ? 'Mute sounds' : 'Unmute sounds'}
              >
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-sky-400" aria-hidden="true" />
                ) : (
                  <VolumeX className="w-4 h-4 text-slate-400" aria-hidden="true" />
                )}
              </button>
              {currentPage !== 'add-subject' ? (
                <button
                  type="button"
                  onClick={() => handleNav('add-subject')}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-medium text-white bg-gradient-to-r from-violet-600 to-sky-500 hover:from-violet-500 hover:to-sky-400 transition-all duration-150 shadow-[0_0_24px_-6px_rgba(56,189,248,0.6)] whitespace-nowrap shrink-0 neon-focus cursor-pointer"
                >
                  <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Add Subject</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleNav('subjects')}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-medium text-slate-200 bg-white/[0.06] hover:bg-white/[0.1] border border-white/10 transition-colors whitespace-nowrap shrink-0 neon-focus cursor-pointer"
                >
                  <span>View Subjects</span>
                </button>
              )}
            </div>
          </div>

          {/* Mobile Drawer */}
          {mobileMenuOpen && (
            <div className="lg:hidden border-t border-violet-500/15 bg-[#090614]/95 px-4 py-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      active
                        ? 'bg-violet-600/20 text-white border border-violet-400/30'
                        : 'text-slate-300 hover:bg-white/[0.05]'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="w-4 h-4 text-sky-400" aria-hidden="true" />
                      <span>{item.label}</span>
                    </span>
                    {item.id === 'notifications' && unreadNotifications > 0 && (
                      <span className="font-mono text-xs text-sky-300 tabular-nums">
                        {unreadNotifications}
                      </span>
                    )}
                  </button>
                );
              })}
              <div className="pt-2 mt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 px-2">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-white truncate">{student.name}</p>
                  <p className="font-mono text-xs text-violet-300 truncate">{student.registerNumber}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onUselessClick();
                      setMobileMenuOpen(false);
                    }}
                    className="px-2.5 py-1.5 rounded-lg text-[11px] font-medium text-slate-400 hover:text-rose-200 bg-white/[0.04] border border-white/10"
                  >
                    Don&apos;t Click Me
                  </button>
                  <button
                    type="button"
                    onClick={onLogout}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-200 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
