'use client';

import React, { useState } from 'react';
import { X, Flag, CheckCircle2 } from 'lucide-react';

interface ReportQuestionModalProps {
  isOpen: boolean;
  questionId: string;
  onClose: () => void;
}

export default function ReportQuestionModal({
  isOpen,
  questionId,
  onClose,
}: ReportQuestionModalProps) {
  const [selectedIssue, setSelectedIssue] = useState<string>('Incorrect answer or explanation');
  const [details, setDetails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);

    let userEmail: string | undefined;
    try {
      const stored = localStorage.getItem('alawigat_user_onboarding');
      if (stored) {
        const parsed = JSON.parse(stored);
        userEmail = parsed.email;
      }
    } catch {}

    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionId,
          issue: selectedIssue,
          details,
          userEmail,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to submit report');
      }

      setIsSubmitted(true);
      setTimeout(() => {
        setIsSubmitted(false);
        setDetails('');
        onClose();
      }, 1600);
    } catch (err: any) {
      setSubmitError(err?.message || 'Failed to send report. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65">
      <div className="absolute inset-0" onClick={onClose} />
      <div className="relative w-full max-w-md nb-card-accent rounded-2xl p-6 text-[var(--text-primary)] space-y-5">
        <div className="flex items-center justify-between pb-3 border-b-2 border-[var(--ink-border)]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[var(--danger-soft)] border-2 border-[#0D120F] text-[var(--danger)] flex items-center justify-center">
              <Flag className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-black uppercase text-sm tracking-tight">Report Question</h3>
              <p className="font-mono text-[11px] text-[var(--text-muted)]">ID: {questionId}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg border-2 border-transparent hover:border-[var(--ink-border)] hover:bg-[var(--panel-subtle)] cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submitError && (
          <div className="p-3 rounded-xl bg-[var(--danger-soft)] border-2 border-[var(--danger)] text-[var(--danger)] text-xs font-bold">
            {submitError}
          </div>
        )}

        {isSubmitted ? (
          <div className="py-8 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-[var(--accent-strong)] mx-auto" />
            <h4 className="font-black uppercase text-sm">Report Submitted</h4>
            <p className="text-xs text-[var(--text-muted)] font-medium">
              Thanks for helping keep AlawiGAT accurate.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                What issue did you encounter?
              </label>
              <div className="space-y-2">
                {[
                  'Incorrect answer or explanation',
                  'Typo or confusing wording',
                  'Diagram or figure error',
                  'Formatting or KaTeX formula issue',
                ].map((reason) => {
                  const active = selectedIssue === reason;
                  return (
                    <label
                      key={reason}
                      className={`flex items-center gap-2.5 p-3 rounded-xl border-2 text-xs font-bold cursor-pointer transition-all ${
                        active
                          ? 'bg-[var(--accent)] border-[#0D120F] text-[#0D120F] shadow-[3px_3px_0px_#0D120F]'
                          : 'border-[var(--ink-border)] bg-[var(--card-bg)] hover:bg-[var(--panel-subtle)]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="reportIssue"
                        checked={active}
                        onChange={() => setSelectedIssue(reason)}
                        className="accent-[#0D120F]"
                      />
                      <span>{reason}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                Additional Details (Optional)
              </label>
              <textarea
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Explain what is wrong with the question or step..."
                className="w-full p-3 rounded-xl border-2 border-[var(--ink-border)] bg-[var(--bg-primary)] text-xs font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] resize-none h-20"
              />
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="nb-btn flex-1 py-2.5 rounded-xl bg-[var(--card-bg)] text-[var(--text-primary)] text-xs font-black uppercase cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="nb-btn flex-1 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[#0D120F] text-xs font-black uppercase cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Report'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
