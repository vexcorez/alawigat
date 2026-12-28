'use client';

import React, { useState, useEffect } from 'react';
import { Download, X, Smartphone, Share } from 'lucide-react';

export default function PWAInstallBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [showBanner, setShowBanner] = useState(false);
  const [showIOSInstructions, setShowIOSInstructions] = useState(false);

  useEffect(() => {
    // Check if running as installed PWA standalone app
    const isAppStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true ||
      document.referrer.includes('android-app://') ||
      window.matchMedia('(display-mode: fullscreen)').matches ||
      window.matchMedia('(display-mode: minimal-ui)').matches;

    if (isAppStandalone) {
      setIsStandalone(true);
      return;
    }

    // Check if user previously dismissed prompt
    const isDismissed = localStorage.getItem('alawigat_pwa_dismissed') === 'true';
    if (isDismissed) {
      return;
    }

    // Detect iOS
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIosDevice);

    // Listen for beforeinstallprompt event (Android / Chrome)
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      if (!isDismissed) {
        setShowBanner(true);
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // If iOS and not standalone, show banner automatically only if not dismissed
    if (isIosDevice && !isAppStandalone && !isDismissed) {
      setShowBanner(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleDismiss = () => {
    setShowBanner(false);
    try {
      localStorage.setItem('alawigat_pwa_dismissed', 'true');
    } catch {
      // ignore
    }
  };

  const handleInstallClick = async () => {
    if (isIOS) {
      setShowIOSInstructions(true);
      return;
    }

    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setShowBanner(false);
      try {
        localStorage.setItem('alawigat_pwa_dismissed', 'true');
      } catch {
        // ignore
      }
    }
    setDeferredPrompt(null);
  };

  if (isStandalone || !showBanner) return null;

  return (
    <>
      <div className="fixed bottom-20 md:bottom-6 right-4 left-4 md:left-auto md:max-w-sm z-50 bg-zinc-950/95 border border-white/10 text-white rounded-2xl p-5 shadow-2xl  animate-in slide-in-from-bottom-5 duration-300">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[var(--card-bg)]/10 border border-white/10 flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-xs font-bold text-white leading-tight">Install GAT Prep App</div>
              <div className="text-[11px] text-zinc-400 mt-0.5">
                {isIOS ? 'Optimized for iOS Safari' : 'Instant offline access & fast drills'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDismiss}
            className="text-zinc-400 hover:text-white p-1"
            aria-label="Close installation banner"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            onClick={handleInstallClick}
            className="flex-1 py-2.5 rounded-2xl bg-[var(--card-bg)] hover:bg-[var(--panel-subtle)] text-[var(--text-primary)] font-bold text-xs transition-all active:scale-[0.98] flex items-center justify-center gap-1.5 shadow-sm"
          >
            <Download className="w-3.5 h-3.5 text-[var(--text-primary)]" />
            <span>{isIOS ? 'Install Instructions' : 'Install App'}</span>
          </button>
        </div>
      </div>

      {/* iOS Modal Instructions */}
      {showIOSInstructions && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 ">
          <div className="w-full max-w-sm bg-zinc-950 border border-white/10 rounded-2xl p-6 text-white space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Install on iOS (iPhone / iPad)</h3>
              <button
                type="button"
                onClick={() => setShowIOSInstructions(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-zinc-300">
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[var(--card-bg)]/5 border border-white/5">
                <span className="w-6 h-6 rounded-full bg-[var(--card-bg)] text-[var(--text-primary)] font-bold text-xs flex items-center justify-center shrink-0">1</span>
                <div>
                  Tap the <strong className="text-white">Share button</strong> <Share className="w-3.5 h-3.5 inline text-white" /> at the bottom of Safari.
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[var(--card-bg)]/5 border border-white/5">
                <span className="w-6 h-6 rounded-full bg-[var(--card-bg)] text-[var(--text-primary)] font-bold text-xs flex items-center justify-center shrink-0">2</span>
                <div>
                  Scroll down and tap <strong className="text-white">"Add to Home Screen"</strong>.
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowIOSInstructions(false)}
              className="w-full py-2.5 rounded-2xl bg-[var(--card-bg)] text-[var(--text-primary)] font-bold text-xs"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
