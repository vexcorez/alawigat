'use client';

import { useState, useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, LogOut, ShieldCheck, Compass, Search, Settings, Menu, X } from 'lucide-react';
import { TurtleMascot } from '@/components/ui/OwlLogo';
import {
  DeskIcon,
  PracticeBoltIcon,
  LearnBookIcon,
  MockTargetIcon,
  DiagnosticCompassIcon,
  StatsChartIcon,
  SketchPenIcon,
} from '@/components/ui/BrandIcons';
import CommandPalette from '@/components/navigation/CommandPalette';
import PWAInstallBanner from '@/components/pwa/PWAInstallBanner';
import PortableWhiteboard from '@/components/whiteboard/PortableWhiteboard';
import OnboardingWalkthrough from '@/components/onboarding/OnboardingWalkthrough';
import SettingsModal from '@/components/settings/SettingsModal';
import { BOUNCY_SPRING, ScrollProgressRibbon } from '@/components/ui/MotionPrimitives';
import { getSupabaseBrowserClient, isSupabaseConfigured } from '@/lib/supabase/client';

interface AppShellProps {
  children: React.ReactNode;
}

const BASE_NAV_ITEMS = [
  { href: '/dashboard', label: 'Desk', mobileLabel: 'Desk', icon: DeskIcon },
  { href: '/diagnostic', label: 'Check', mobileLabel: 'Check', icon: DiagnosticCompassIcon },
  { href: '/foundation', label: 'Learn', mobileLabel: 'Learn', icon: LearnBookIcon },
  { href: '/practice', label: 'Drill', mobileLabel: 'Drill', icon: PracticeBoltIcon },
  { href: '/arena', label: 'Mock', mobileLabel: 'Mock', icon: MockTargetIcon },
  { href: '/analytics', label: 'Stats', mobileLabel: 'Stats', icon: StatsChartIcon },
];

export default function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [tabletNavOpen, setTabletNavOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isWhiteboardOpen, setIsWhiteboardOpen] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [osShortcut, setOsShortcut] = useState<'⌘K' | 'Ctrl+K'>('Ctrl+K');
  const [isAdmin, setIsAdmin] = useState(false);
  const [authStatus, setAuthStatus] = useState<'checking' | 'authed' | 'local'>('checking');
  const [currentUser, setCurrentUser] = useState<{
    name: string;
    email: string;
    isSignedIn: boolean;
  }>({
    name: 'Student',
    email: '',
    isSignedIn: false,
  });

  useEffect(() => {
    const isHome = pathname === '/';
    if (!isSupabaseConfigured) {
      setAuthStatus('local');
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setAuthStatus('local');
      return;
    }

    let active = true;

    const loadProfile = async (userId: string, email: string | undefined, metaName?: string) => {
      try {
        const { data: profile } = await supabase
          .from('profiles')
          .select('is_admin, display_name')
          .eq('id', userId)
          .maybeSingle();

        if (!active) return;
        const resolvedName =
          profile?.display_name || metaName || email?.split('@')[0] || 'Student';
        setIsAdmin(Boolean(profile?.is_admin));
        setCurrentUser({
          name: resolvedName,
          email: email || '',
          isSignedIn: true,
        });
        setAuthStatus('authed');
      } catch {
        if (!active) return;
        setCurrentUser({
          name: metaName || email?.split('@')[0] || 'Student',
          email: email || '',
          isSignedIn: true,
        });
        setAuthStatus('authed');
      }
    };

    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!active) return;
      if (user) {
        void loadProfile(user.id, user.email, user.user_metadata?.full_name);
      } else if (!isHome) {
        setIsAdmin(false);
        setCurrentUser({ name: 'Student', email: '', isSignedIn: false });
        router.replace(`/login?next=${encodeURIComponent(pathname || '/dashboard')}`);
      } else {
        setAuthStatus('local');
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      const user = session?.user;
      if (user) {
        window.setTimeout(() => {
          if (active) {
            void loadProfile(user.id, user.email, user.user_metadata?.full_name);
          }
        }, 0);
      } else if (!isHome) {
        setIsAdmin(false);
        setCurrentUser({ name: 'Student', email: '', isSignedIn: false });
        router.replace(`/login?next=${encodeURIComponent(pathname || '/dashboard')}`);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [pathname, router]);

  useEffect(() => {
    if (!showUserDropdown) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowUserDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showUserDropdown]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const isMac = /(Mac|iPhone|iPod|iPad)/i.test(
        window.navigator.platform || window.navigator.userAgent
      );
      setOsShortcut(isMac ? '⌘K' : 'Ctrl+K');
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    setTabletNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleOpenSettings = () => setIsSettingsOpen(true);
    const handleOpenScratchpad = () => setIsWhiteboardOpen(true);
    const handleToggleScratchpad = () => setIsWhiteboardOpen((prev) => !prev);
    window.addEventListener('open-gat-settings', handleOpenSettings);
    window.addEventListener('open-gat-scratchpad', handleOpenScratchpad);
    window.addEventListener('toggle-gat-scratchpad', handleToggleScratchpad);
    return () => {
      window.removeEventListener('open-gat-settings', handleOpenSettings);
      window.removeEventListener('open-gat-scratchpad', handleOpenScratchpad);
      window.removeEventListener('toggle-gat-scratchpad', handleToggleScratchpad);
    };
  }, []);

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('gat-scratchpad-state', { detail: { open: isWhiteboardOpen } })
    );
  }, [isWhiteboardOpen]);

  const handleSignOut = async () => {
    setShowUserDropdown(false);
    try {
      const supabase = getSupabaseBrowserClient();
      if (supabase) await supabase.auth.signOut();
    } catch {}
    router.push('/login');
  };

  const isHome = pathname === '/';
  const isPracticeOrArena = pathname === '/practice' || pathname === '/arena';
  const currentNavItem = BASE_NAV_ITEMS.find(
    (item) =>
      pathname === item.href ||
      (item.href !== '/dashboard' && pathname?.startsWith(`${item.href}/`))
  );
  const currentNavLabel =
    currentNavItem?.label ||
    (pathname?.startsWith('/admin')
      ? 'Admin'
      : pathname?.startsWith('/settings')
      ? 'Settings'
      : 'AlawiGAT');

  if (isHome) {
    return (
      <>
        <ScrollProgressRibbon />
        {children}
        <PWAInstallBanner />
        <CommandPalette
          isOpen={isCommandPaletteOpen}
          onClose={() => setIsCommandPaletteOpen(false)}
        />
      </>
    );
  }

  if (isSupabaseConfigured && authStatus === 'checking') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg-primary)] nb-grid gap-4">
        <TurtleMascot variant="study" className="w-20 h-20" animateHover={false} />
        <span className="font-mono text-xs font-extrabold uppercase tracking-wider">
          Loading session…
        </span>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] nb-grid text-[var(--text-primary)] font-sans selection:bg-[var(--accent)] selection:text-[#0D120F] relative">
      <ScrollProgressRibbon />

      {/* Solid Zero-Blur Neo-Brutalist Header (Logo only - no text next to mascot) */}
      <header className="sticky top-0 z-40 h-16 border-b-2 border-[var(--ink-border)] bg-[var(--bg-primary)] px-3 sm:px-5 lg:px-6 xl:px-8 flex items-center justify-between gap-2 select-none">
        <div className="flex items-center gap-2.5 sm:gap-3 xl:gap-5 min-w-0">
          {isPracticeOrArena && (
            <button
              type="button"
              onClick={() => setTabletNavOpen(true)}
              className="hidden md:inline-flex xl:hidden nb-btn h-10 px-3 rounded-lg bg-[var(--card-bg)] text-[var(--text-primary)] items-center gap-1.5 text-xs font-mono font-black uppercase cursor-pointer shrink-0"
              aria-label="Open navigation menu"
            >
              <Menu className="w-4 h-4" />
              <span>Nav</span>
            </button>
          )}

          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center shrink-0 tactile-press"
            aria-label="AlawiGAT Desk"
          >
            <TurtleMascot variant="logo" className="w-11 h-11 sm:w-12 sm:h-12" />
          </Link>

          <span className="hidden md:inline-flex xl:hidden items-center px-2.5 py-1 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--panel-subtle)] font-mono text-[11px] font-black uppercase tracking-wider text-[var(--text-primary)] whitespace-nowrap shrink-0">
            {currentNavLabel}
          </span>

          <nav aria-label="Primary Navigation" className="hidden xl:flex items-center gap-1.5 min-w-0">
            {BASE_NAV_ITEMS.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== '/dashboard' && pathname?.startsWith(`${item.href}/`));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-extrabold uppercase tracking-wide whitespace-nowrap shrink-0 border-2 transition-all tactile-press ${
                    isActive
                      ? 'bg-[var(--accent)] text-[#0D120F] border-[#0D120F] shadow-[2px_2px_0px_#0D120F]'
                      : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--ink-border)] hover:bg-[var(--card-bg)]'
                  }`}
                >
                  <item.icon className="w-6 h-6 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right Utility Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsCommandPaletteOpen(true)}
            className="nb-btn h-9 md:h-10 px-2.5 md:px-3 rounded-lg bg-[var(--card-bg)] text-[var(--text-primary)] text-xs font-mono font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            title={`Quick search (${osShortcut})`}
            aria-label="Search"
          >
            <Search className="w-4 h-4" />
            <span className="hidden sm:inline">{osShortcut}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsWhiteboardOpen((prev) => !prev)}
            className={`hidden sm:inline-flex nb-btn items-center justify-center w-9 h-9 md:w-10 md:h-10 rounded-lg cursor-pointer ${
              isWhiteboardOpen
                ? 'bg-[var(--warm)] text-[#0D120F]'
                : 'bg-[var(--card-bg)] text-[var(--text-primary)]'
            }`}
            title="Scratchpad"
            aria-label="Scratchpad"
          >
            <SketchPenIcon className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            className="nb-btn inline-flex items-center justify-center w-9 h-9 md:w-10 md:h-10 rounded-lg bg-[var(--card-bg)] text-[var(--text-primary)] cursor-pointer"
            title="Settings"
            aria-label="Settings"
          >
            <Settings className="w-4 h-4" />
          </button>

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setShowUserDropdown((prev) => !prev)}
              className="nb-btn h-9 md:h-10 pl-1.5 pr-2.5 rounded-lg bg-[var(--card-bg)] text-[var(--text-primary)] flex items-center gap-2 text-xs font-extrabold whitespace-nowrap cursor-pointer"
              aria-expanded={showUserDropdown}
              aria-label="Account"
            >
              <div className="w-6 h-6 rounded-md bg-[var(--accent)] border-2 border-[#0D120F] text-[#0D120F] flex items-center justify-center text-[11px] font-mono font-extrabold shrink-0">
                {currentUser.name.charAt(0).toUpperCase()}
              </div>
              <span className="hidden xl:inline max-w-[100px] truncate">{currentUser.name}</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showUserDropdown ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
              {showUserDropdown && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.96 }}
                  transition={BOUNCY_SPRING}
                  className="absolute right-0 mt-2.5 w-56 nb-card rounded-xl p-2 z-50 text-xs"
                >
                  <div className="px-2.5 py-2 border-b-2 border-[var(--ink-border)] mb-1.5">
                    <div className="font-extrabold flex items-center justify-between gap-2">
                      <span className="truncate">{currentUser.name}</span>
                      {isAdmin && (
                        <span className="px-1.5 py-0.5 bg-[var(--warm)] border border-[#0D120F] text-[#0D120F] text-[9px] font-mono font-extrabold uppercase">
                          Admin
                        </span>
                      )}
                    </div>
                    {currentUser.email && (
                      <div className="text-[11px] text-[var(--text-muted)] truncate mt-0.5 font-mono">
                        {currentUser.email}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setShowUserDropdown(false);
                      setIsOnboardingOpen(true);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-[var(--panel-subtle)] font-bold text-left cursor-pointer"
                  >
                    <Compass className="w-4 h-4" />
                    <span>Quick Guide</span>
                  </button>

                  {isAdmin && (
                    <Link
                      href="/admin"
                      onClick={() => setShowUserDropdown(false)}
                      className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg bg-[var(--accent-soft)] font-extrabold mt-0.5"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Admin Panel</span>
                    </Link>
                  )}

                  <div className="border-t-2 border-[var(--ink-border)] mt-1.5 pt-1.5">
                    {currentUser.isSignedIn ? (
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-[var(--danger-soft)] text-[var(--danger)] font-extrabold cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    ) : (
                      <Link
                        href="/login"
                        onClick={() => setShowUserDropdown(false)}
                        className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-[var(--accent-soft)] font-extrabold"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign In</span>
                      </Link>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      <div className="flex-1 flex items-start min-w-0">
        {/* Custom Tablet Left Navigation Rail (768px to 1279px) */}
        {!isPracticeOrArena && (
          <aside
            aria-label="Tablet Navigation"
            className="hidden md:flex xl:hidden flex-col justify-between items-center w-[84px] shrink-0 border-r-2 border-[var(--ink-border)] bg-[var(--bg-primary)] sticky top-16 h-[calc(100dvh-4rem)] py-3 px-2 z-30 select-none"
          >
            <nav className="w-full flex flex-col gap-1.5">
              {BASE_NAV_ITEMS.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== '/dashboard' && pathname?.startsWith(`${item.href}/`));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`w-full py-2.5 px-1 rounded-xl border-2 flex flex-col items-center justify-center gap-1 transition-all tactile-press ${
                      isActive
                        ? 'bg-[var(--accent)] border-[#0D120F] text-[#0D120F] shadow-[3px_3px_0px_#0D120F] font-black'
                        : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--ink-border)] hover:bg-[var(--card-bg)] font-bold'
                    }`}
                  >
                    <item.icon className="w-6 h-6 shrink-0" />
                    <span className="text-[10px] font-mono uppercase tracking-tight leading-none">
                      {item.label}
                    </span>
                  </Link>
                );
              })}
            </nav>

            <div className="w-full flex flex-col gap-1.5 pt-2 border-t-2 border-[var(--ink-border)]">
              <button
                type="button"
                onClick={() => setIsWhiteboardOpen((prev) => !prev)}
                className={`w-full py-2.5 px-1 rounded-xl border-2 flex flex-col items-center justify-center gap-1 cursor-pointer tactile-press ${
                  isWhiteboardOpen
                    ? 'bg-[var(--warm)] border-[#0D120F] text-[#0D120F] shadow-[2px_2px_0px_#0D120F] font-black'
                    : 'border-[var(--ink-border)] bg-[var(--card-bg)] text-[var(--text-primary)] font-bold'
                }`}
                title="Toggle Scratchpad"
                aria-label="Toggle Scratchpad"
              >
                <SketchPenIcon className="w-5 h-5" />
                <span className="text-[10px] font-mono uppercase tracking-tight leading-none">
                  Pad
                </span>
              </button>

              {isAdmin && (
                <Link
                  href="/admin"
                  className={`w-full py-2 px-1 rounded-xl border-2 flex flex-col items-center justify-center gap-1 tactile-press ${
                    pathname?.startsWith('/admin')
                      ? 'bg-[var(--warm)] border-[#0D120F] text-[#0D120F] shadow-[2px_2px_0px_#0D120F] font-black'
                      : 'border-[var(--ink-border)] bg-[var(--accent-soft)] text-[var(--text-primary)] font-bold'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span className="text-[9px] font-mono uppercase tracking-tight leading-none">
                    Admin
                  </span>
                </Link>
              )}
            </div>
          </aside>
        )}

        <div className="flex-1 min-w-0 min-h-[calc(100dvh-4rem)] flex flex-col">
          <main className={`flex-1 flex flex-col min-w-0 ${isPracticeOrArena ? 'pb-4 md:pb-8' : 'app-main-offset'}`}>
            {children}
          </main>

          <footer className="hidden md:flex mt-auto flex-wrap gap-y-2 gap-x-4 py-4 border-t-2 border-[var(--ink-border)] bg-[var(--bg-primary)] text-xs font-mono text-[var(--text-muted)] items-center justify-between px-4 md:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <span className="font-bold text-[var(--text-primary)]">AlawiGAT</span>
              <span>//</span>
              <span>Built by <strong className="text-[var(--text-primary)]">Ali Abu Harrah</strong></span>
              <span>&middot;</span>
              <a href="https://github.com/vexcorez" target="_blank" rel="noopener noreferrer" className="underline hover:text-[var(--text-primary)]">
                GitHub
              </a>
            </div>
            <div className="flex items-center gap-4">
              <a
                href="https://discord.gg/ghSpugGnY9"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-bold text-[var(--text-primary)] hover:underline"
              >
                <img src="/icons/discord.png" alt="Discord" className="w-5 h-5 object-contain" />
                <span>Discord</span>
              </a>
              <Link href="/privacy" className="hover:text-[var(--text-primary)]">Privacy</Link>
              <Link href="/terms" className="hover:text-[var(--text-primary)]">Terms</Link>
            </div>
          </footer>
        </div>
      </div>

      {/* Tablet Slide-Over Navigation Drawer (for Focus Views /practice & /arena) */}
      <AnimatePresence>
        {tabletNavOpen && (
          <div
            onClick={() => setTabletNavOpen(false)}
            className="hidden md:flex xl:hidden fixed inset-0 z-50 bg-black/60"
          >
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={BOUNCY_SPRING}
              onClick={(e) => e.stopPropagation()}
              className="w-72 h-full bg-[var(--bg-primary)] border-r-2 border-[var(--ink-border)] p-5 flex flex-col justify-between gap-4 shadow-[6px_0px_0px_var(--shadow-ink)]"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b-2 border-[var(--ink-border)]">
                  <div className="flex items-center gap-2.5">
                    <TurtleMascot variant="logo" className="w-10 h-10" animateHover={false} />
                    <span className="font-black uppercase text-base tracking-tight">AlawiGAT</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTabletNavOpen(false)}
                    className="w-9 h-9 rounded-lg border-2 border-[var(--ink-border)] bg-[var(--card-bg)] flex items-center justify-center cursor-pointer"
                    aria-label="Close navigation menu"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <nav className="flex flex-col gap-2">
                  {BASE_NAV_ITEMS.map((item) => {
                    const isActive =
                      pathname === item.href ||
                      (item.href !== '/dashboard' && pathname?.startsWith(`${item.href}/`));
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setTabletNavOpen(false)}
                        className={`h-[52px] px-4 rounded-xl border-2 flex items-center gap-3 text-sm font-black uppercase tracking-wide tactile-press ${
                          isActive
                            ? 'bg-[var(--accent)] border-[#0D120F] text-[#0D120F] shadow-[3px_3px_0px_#0D120F]'
                            : 'bg-[var(--card-bg)] border-[var(--ink-border)] text-[var(--text-primary)] hover:bg-[var(--panel-subtle)]'
                        }`}
                      >
                        <item.icon className="w-6 h-6 shrink-0" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </nav>
              </div>

              <div className="space-y-2 pt-3 border-t-2 border-[var(--ink-border)]">
                <button
                  type="button"
                  onClick={() => {
                    setTabletNavOpen(false);
                    setIsWhiteboardOpen((prev) => !prev);
                  }}
                  className="w-full h-12 px-4 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--warm)] text-[#0D120F] font-mono text-xs font-black uppercase flex items-center gap-2.5 cursor-pointer"
                >
                  <SketchPenIcon className="w-5 h-5" />
                  <span>{isWhiteboardOpen ? 'Hide Scratchpad' : 'Open Scratchpad'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTabletNavOpen(false);
                    setIsSettingsOpen(true);
                  }}
                  className="w-full h-12 px-4 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--card-bg)] text-[var(--text-primary)] font-mono text-xs font-black uppercase flex items-center gap-2.5 cursor-pointer"
                >
                  <Settings className="w-4 h-4" />
                  <span>Settings</span>
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile Solid Neo-Brutalist Bottom Nav */}
      {!isPracticeOrArena && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t-2 border-[var(--ink-border)] bg-[var(--bg-primary)] px-1.5 pt-1.5 pb-safe"
        >
          <div className="grid grid-cols-6 items-center max-w-lg mx-auto gap-1">
            {BASE_NAV_ITEMS.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== '/dashboard' && pathname?.startsWith(`${item.href}/`));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex flex-col items-center justify-center py-1.5 rounded-lg border-2 tactile-press ${
                    isActive
                      ? 'bg-[var(--accent)] border-[#0D120F] text-[#0D120F] font-extrabold shadow-[2px_2px_0px_#0D120F]'
                      : 'border-transparent text-[var(--text-muted)] font-bold'
                  }`}
                >
                  <item.icon className="w-6 h-6" />
                  <span className="text-[10px] mt-0.5 font-mono uppercase tracking-tight">
                    {item.mobileLabel}
                  </span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}

      {!isPracticeOrArena && <PWAInstallBanner />}
      <CommandPalette isOpen={isCommandPaletteOpen} onClose={() => setIsCommandPaletteOpen(false)} />
      <PortableWhiteboard isOpen={isWhiteboardOpen} onClose={() => setIsWhiteboardOpen(false)} />
      <OnboardingWalkthrough isOpen={isOnboardingOpen} onClose={() => setIsOnboardingOpen(false)} />
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onOpenWalkthrough={() => setIsOnboardingOpen(true)}
      />
    </div>
  );
}
