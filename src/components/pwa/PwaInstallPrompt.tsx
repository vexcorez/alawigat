'use client';

import React, { useState, useEffect } from 'react';
import { Smartphone, Share, PlusSquare, MoreVertical, Download, X, Check, ArrowUpRight } from 'lucide-react';
import OwlLogo from '@/components/ui/OwlLogo';

export default function PwaInstallPrompt() {
  const [showPrompt, setShowPrompt] = useState(false);
  const [platform, setPlatform] = useState<'ios' | 'android' | 'desktop'>('desktop');
  const [browserName, setBrowserName] = useState('browser');
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    // 1. Check if already running in standalone PWA mode
    const isAppStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true ||
      document.referrer.includes('android-app://') ||
      window.matchMedia('(display-mode: fullscreen)').matches ||
      window.matchMedia('(display-mode: minimal-ui)').matches;

    if (isAppStandalone) {
      return; // Do not display banner if already installed and running as PWA
    }

    // Check if user previously dismissed prompt
    const isDismissed =
      localStorage.getItem('alawigat_pwa_dismissed') === 'true' ||
      sessionStorage.getItem('pwa_prompt_dismissed') === 'true';

    if (isDismissed) {
      return;
    }

    // 2. Detect User Agent & OS Platform
    const ua = navigator.userAgent;
    const isIOS = /iPhone|iPad|iPod/i.test(ua);
    const isAndroid = /Android/i.test(ua);
    const isMobile = isIOS || isAndroid || window.innerWidth < 768;

    if (isIOS) {
      setPlatform('ios');
      setBrowserName(ua.includes('CriOS') ? 'Chrome for iOS' : 'Safari');
    } else if (isAndroid) {
      setPlatform('android');
      setBrowserName(ua.includes('Chrome') ? 'Chrome' : 'Browser');
    } else {
      setPlatform('desktop');
      setBrowserName('Chrome');
    }

    // Handle Chrome/Android beforeinstallprompt event
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    // Always show prompt on mobile unless dismissed
    if (isMobile && !isDismissed) {
      // Short delay for visual polish
      const timer = setTimeout(() => {
        setShowPrompt(true);
      }, 800);
      return () => clearTimeout(timer);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setShowPrompt(false);
        try {
          localStorage.setItem('alawigat_pwa_dismissed', 'true');
        } catch {}
      }
      setDeferredPrompt(null);
    }
  };

  const dismissPrompt = () => {
    setShowPrompt(false);
    try {
      localStorage.setItem('alawigat_pwa_dismissed', 'true');
      sessionStorage.setItem('pwa_prompt_dismissed', 'true');
    } catch {}
  };

  if (!showPrompt) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/65  animate-in fade-in duration-300">
      <div className="w-full max-w-md bg-[var(--card-bg)] rounded-2xl border-2 border-[var(--ink-border)] shadow-2xl p-6 relative overflow-hidden space-y-5 animate-in slide-in-from-bottom-6 duration-300 text-[var(--text-primary)]">

        {/* Close Button */}
        <button
          onClick={dismissPrompt}
          className="absolute top-4 right-4 p-1.5 rounded-full text-zinc-400 hover:text-[var(--text-primary)] hover:bg-[var(--panel-subtle)] transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Branding */}
        <div className="flex items-center gap-3.5">
          <OwlLogo className="w-10 h-12 shrink-0" />
          <div>
            <h3 className="font-bold text-base text-[var(--text-primary)] tracking-tight">Add to Home Screen</h3>
            <p className="text-xs text-[var(--text-muted)] font-medium">Daily practice reminders & offline-ready CBT</p>
          </div>
        </div>

        {/* Platform Specific Instructions */}
        {platform === 'ios' ? (
          <div className="space-y-3 bg-[var(--panel-subtle)] p-4 rounded-xl border border-[var(--ink-border)] text-xs">
            <div className="font-medium text-[var(--text-primary)] flex items-center gap-1.5">
              <span>Instructions for {browserName}:</span>
            </div>
            <ol className="space-y-2.5 text-[var(--text-muted)]">
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-zinc-200 text-[var(--text-primary)] font-bold flex items-center justify-center text-[10px] shrink-0">1</span>
                <span>
                  Tap the <strong className="text-[var(--text-primary)] inline-flex items-center gap-1"><Share className="w-3.5 h-3.5 text-[var(--text-primary)] inline" /> Share</strong> button in your Safari bottom toolbar.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-zinc-200 text-[var(--text-primary)] font-bold flex items-center justify-center text-[10px] shrink-0">2</span>
                <span>
                  Scroll down and select <strong className="text-[var(--text-primary)] inline-flex items-center gap-1"><PlusSquare className="w-3.5 h-3.5 inline" /> Add to Home Screen</strong>.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-zinc-200 text-[var(--text-primary)] font-bold flex items-center justify-center text-[10px] shrink-0">3</span>
                <span>
                  Tap <strong className="text-[var(--text-primary)]">Add</strong> in the top-right corner to launch directly anytime.
                </span>
              </li>
            </ol>
          </div>
        ) : (
          <div className="space-y-3 bg-[var(--panel-subtle)] p-4 rounded-xl border border-[var(--ink-border)] text-xs">
            <div className="font-medium text-[var(--text-primary)]">
              Instructions for {browserName}:
            </div>
            {deferredPrompt ? (
              <p className="text-[var(--text-muted)]">
                Click the button below to add GAT Prep directly to your home screen for quick access.
              </p>
            ) : (
              <ol className="space-y-2.5 text-[var(--text-muted)]">
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-zinc-200 text-[var(--text-primary)] font-bold flex items-center justify-center text-[10px] shrink-0">1</span>
                  <span>
                    Tap the <strong className="text-[var(--text-primary)] inline-flex items-center gap-1"><MoreVertical className="w-3.5 h-3.5 inline" /> Menu</strong> button in your browser.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-zinc-200 text-[var(--text-primary)] font-bold flex items-center justify-center text-[10px] shrink-0">2</span>
                  <span>
                    Select <strong className="text-[var(--text-primary)] inline-flex items-center gap-1"><Download className="w-3.5 h-3.5 inline" /> Install App</strong> or <strong>Add to Home Screen</strong>.
                  </span>
                </li>
              </ol>
            )}
          </div>
        )}

        {/* Daily Reminder Toggle */}
        <div className="bg-[var(--panel-subtle)] border-2 border-[var(--ink-border)] rounded-xl p-3 flex items-center justify-between gap-3 text-xs">
          <div className="space-y-0.5">
            <div className="font-bold text-[var(--text-primary)]">Question of the Day Reminder</div>
            <div className="text-[var(--text-muted)] text-[11px]">Daily alert to maintain your GAT practice streak</div>
          </div>
          <button
            type="button"
            onClick={async () => {
              if ('Notification' in window) {
                const perm = await Notification.requestPermission();
                if (perm === 'granted') {
                  new Notification('GAT Prep Practice', {
                    body: "🎯 Today's Question of the Day is ready! Solve it now.",
                    icon: '/turtle-logo.png',
                  });
                }
              }
            }}
            className="px-3 py-1.5 rounded-lg bg-[var(--accent)] text-[#0D120F] border-2 border-[#0D120F] font-black font-bold text-[11px] hover:bg-zinc-800 transition-colors shrink-0"
          >
            Enable Alert
          </button>
        </div>

        {/* Action Button */}
        <div className="flex items-center gap-3 pt-1">
          {deferredPrompt ? (
            <button
              onClick={handleInstallClick}
              className="flex-1 py-3 px-4 nb-btn bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[#0D120F] font-black rounded-xl font-medium text-xs flex items-center justify-center gap-2 shadow-sm transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Install App Now</span>
            </button>
          ) : (
            <button
              onClick={dismissPrompt}
              className="flex-1 py-3 px-4 nb-btn bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[#0D120F] font-black rounded-xl font-medium text-xs flex items-center justify-center gap-2 shadow-sm transition-colors"
            >
              <Check className="w-4 h-4" />
              <span>Got It</span>
            </button>
          )}
          <button
            onClick={dismissPrompt}
            className="py-3 px-4 border-2 border-[var(--ink-border)] hover:bg-[var(--panel-subtle)] text-[var(--text-muted)] rounded-xl font-medium text-xs transition-colors"
          >
            Remind Me Later
          </button>
        </div>

      </div>
    </div>
  );
}
